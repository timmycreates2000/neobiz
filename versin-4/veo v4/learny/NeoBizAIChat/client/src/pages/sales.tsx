import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Download, DollarSign, CheckCircle2, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Sale } from "@shared/schema";
import * as XLSX from "xlsx";

export default function Sales() {
  const { toast } = useToast();

  const { data: sales = [], isLoading } = useQuery<Sale[]>({
    queryKey: ["/api/sales"],
    refetchInterval: 5000,
  });

  const confirmMutation = useMutation({
    mutationFn: ({ id, confirmed }: { id: string; confirmed: boolean }) =>
      apiRequest("PATCH", `/api/sales/${id}`, { adminConfirmed: confirmed }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sales"] });
    },
    onError: () => {
      toast({
        title: "Update failed",
        description: "Unable to update sale confirmation",
        variant: "destructive",
      });
    },
  });

  const handleExport = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      sales.map((s) => ({
        Date: new Date(s.createdAt!).toLocaleDateString(),
        Customer: s.customerName || s.customerPhone,
        Phone: s.customerPhone,
        Item: s.itemName,
        Quantity: s.quantity,
        Price: s.price,
        Total: s.totalAmount,
        "Payment Confirmed": s.paymentConfirmed ? "Yes" : "No",
        "Admin Confirmed": s.adminConfirmed ? "Yes" : "No",
      }))
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sales");
    XLSX.writeFile(workbook, `sales-${new Date().toISOString().split("T")[0]}.xlsx`);
    toast({ title: "Export successful", description: "Sales data exported to Excel" });
  };

  const totalRevenue = sales
    .filter((s) => s.adminConfirmed)
    .reduce((sum, s) => sum + s.totalAmount, 0);

  const pendingSales = sales.filter((s) => !s.adminConfirmed).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Sales Tracking</h1>
          <p className="text-muted-foreground mt-2">
            Monitor and confirm customer purchases
          </p>
        </div>
        <Button variant="outline" onClick={handleExport} disabled={sales.length === 0} data-testid="button-export-sales">
          <Download className="mr-2 h-4 w-4" />
          Export to Excel
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-sales">
              {sales.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              All time transactions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Confirmed Revenue</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-revenue">
              ${totalRevenue.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              From {sales.filter((s) => s.adminConfirmed).length} confirmed sales
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-pending-sales">
              {pendingSales}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Awaiting confirmation
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sales Dashboard</CardTitle>
          <CardDescription className="mt-1.5">
            Review and confirm customer purchases
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : sales.length === 0 ? (
            <div className="text-center py-12">
              <div className="flex justify-center mb-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                  <DollarSign className="h-8 w-8 text-muted-foreground" />
                </div>
              </div>
              <h3 className="font-semibold text-foreground mb-2">No sales yet</h3>
              <p className="text-sm text-muted-foreground">
                Sales will appear here when customers make purchases through WhatsApp
              </p>
            </div>
          ) : (
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Item & Price</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-center">Payment</TableHead>
                    <TableHead className="text-center">Confirm</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sales.map((sale) => (
                    <TableRow key={sale.id} data-testid={`row-sale-${sale.id}`}>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(sale.createdAt!).toLocaleDateString()}
                        <br />
                        <span className="text-xs">
                          {new Date(sale.createdAt!).toLocaleTimeString()}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{sale.customerName || "Unknown"}</div>
                          <div className="text-sm text-muted-foreground font-mono">
                            {sale.customerPhone}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{sale.itemName}</div>
                          <div className="text-sm text-muted-foreground">
                            {sale.quantity} × ${sale.price.toFixed(2)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono font-semibold">
                        ${sale.totalAmount.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-center">
                        {sale.paymentConfirmed ? (
                          <Badge className="bg-chart-2 text-white">
                            <CheckCircle2 className="mr-1 h-3 w-3" />
                            Confirmed
                          </Badge>
                        ) : (
                          <Badge variant="secondary">
                            <Clock className="mr-1 h-3 w-3" />
                            Pending
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <Checkbox
                          checked={sale.adminConfirmed}
                          onCheckedChange={(checked) =>
                            confirmMutation.mutate({
                              id: sale.id,
                              confirmed: checked as boolean,
                            })
                          }
                          disabled={confirmMutation.isPending}
                          data-testid={`checkbox-confirm-${sale.id}`}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
