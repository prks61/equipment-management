import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";

const STATUS_OPTIONS = ["Active", "Inactive", "Under Maintenance"];

export default function EquipmentForm({ initial, types, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    name: "",
    typeId: "",
    status: "",
    lastCleanedDate: "",
    ...initial,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initial) {
      setForm({
        name: initial.name || "",
        typeId: initial.typeId || initial.type?.id?.toString() || "",
        status: initial.status || "",
        lastCleanedDate: initial.lastCleanedDate || "",
      });
    }
  }, [initial]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const validate = () => {
    if (!form.name.trim()) return "Name is required.";
    if (!form.typeId) return "Type is required.";
    if (!form.status) return "Status is required.";
    return null;
  };

  const handleSubmit = async () => {
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    setError("");
    setLoading(true);
    try {
      await onSubmit({
        name: form.name,
        typeId: parseInt(form.typeId),
        status: form.status,
        lastCleanedDate: form.lastCleanedDate || null,
      });
    } catch (e) {
      const msg = e?.response?.data?.error || "Something went wrong.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-1">
        <Label>Name</Label>
        <Input
          value={form.name}
          onChange={(e) => handleChange("name", e.target.value)}
          placeholder="Enter equipment name"
        />
      </div>

      <div className="space-y-1">
        <Label>Type</Label>
        <Select
          value={form.typeId?.toString()}
          onValueChange={(v) => handleChange("typeId", v)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            {types.map((t) => (
              <SelectItem key={t.id} value={t.id.toString()}>
                {t.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label>Status</Label>
        <Select
          value={form.status}
          onValueChange={(v) => handleChange("status", v)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1">
        <Label>Last Cleaned Date</Label>
        <Input
          type="date"
          value={form.lastCleanedDate || ""}
          onChange={(e) => handleChange("lastCleanedDate", e.target.value)}
        />
      </div>

      <div className="flex gap-2 pt-2">
        <Button onClick={handleSubmit} disabled={loading} className="flex-1">
          {loading
            ? "Saving..."
            : initial
            ? "Update Equipment"
            : "Add Equipment"}
        </Button>
        <Button variant="outline" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </div>
  );
}
