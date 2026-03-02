import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getMaintenanceLogs, addMaintenanceLog } from "@/api/equipmentApi";

export default function MaintenanceModal({
  equipment,
  open,
  onClose,
  onUpdated,
}) {
  const [logs, setLogs] = useState([]);
  const [form, setForm] = useState({
    maintenanceDate: "",
    notes: "",
    performedBy: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && equipment?.id) {
      fetchLogs();
    }
  }, [open, equipment]);

  const fetchLogs = async () => {
    try {
      const res = await getMaintenanceLogs(equipment.id);
      setLogs(res.data);
    } catch {
      setLogs([]);
    }
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleAdd = async () => {
    if (!form.maintenanceDate || !form.performedBy.trim()) {
      setError("Maintenance Date aur Performed By required hain.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await addMaintenanceLog({
        equipmentId: equipment.id,
        maintenanceDate: form.maintenanceDate,
        notes: form.notes,
        performedBy: form.performedBy,
      });
      setForm({ maintenanceDate: "", notes: "", performedBy: "" });
      await fetchLogs();
      onUpdated();
    } catch (e) {
      setError(e?.response?.data?.error || "Failed to add log.");
    } finally {
      setLoading(false);
    }
  };

  if (!equipment) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-screen overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Maintenance — {equipment?.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3 border rounded-md p-4 bg-slate-50">
          <p className="text-sm font-semibold text-slate-700">
            Naya Maintenance Log
          </p>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1">
            <Label>Maintenance Date</Label>
            <Input
              type="date"
              value={form.maintenanceDate}
              onChange={(e) => handleChange("maintenanceDate", e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label>Performed By</Label>
            <Input
              value={form.performedBy}
              onChange={(e) => handleChange("performedBy", e.target.value)}
              placeholder="Technician ka naam"
            />
          </div>

          <div className="space-y-1">
            <Label>Notes</Label>
            <Input
              value={form.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              placeholder="Optional notes..."
            />
          </div>

          <Button onClick={handleAdd} disabled={loading}>
            {loading ? "Saving..." : "Add Log"}
          </Button>
        </div>

        <div className="mt-4">
          <p className="text-sm font-semibold text-slate-700 mb-2">
            Maintenance History
          </p>
          {logs.length === 0 ? (
            <p className="text-sm text-slate-500">Koi record nahi mila.</p>
          ) : (
            <div className="space-y-2">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="border rounded-md p-3 text-sm bg-white"
                >
                  <div className="flex justify-between">
                    <span className="font-medium">{log.maintenanceDate}</span>
                    <span className="text-slate-500">
                      By: {log.performedBy}
                    </span>
                  </div>
                  {log.notes && (
                    <p className="text-slate-600 mt-1">{log.notes}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
