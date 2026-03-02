import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import EquipmentForm from "@/components/EquipmentForm";
import MaintenanceModal from "@/components/MaintenanceModal";
import {
  getEquipment,
  getEquipmentTypes,
  createEquipment,
  updateEquipment,
  deleteEquipment,
} from "@/api/equipmentApi";

const statusColor = {
  Active: "default",
  Inactive: "secondary",
  "Under Maintenance": "destructive",
};

export default function EquipmentPage() {
  const [equipment, setEquipment] = useState([]);
  const [types, setTypes] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [maintenanceTarget, setMaintenanceTarget] = useState(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    fetchAll();
  }, []);

  const fetchAll = async () => {
    const [eqRes, typRes] = await Promise.all([
      getEquipment(),
      getEquipmentTypes(),
    ]);
    setEquipment(eqRes.data);
    setTypes(typRes.data);
  };

  const handleAdd = async (data) => {
    await createEquipment(data);
    setFormOpen(false);
    fetchAll();
  };

  const handleEdit = async (data) => {
    await updateEquipment(editTarget.id, data);
    setEditTarget(null);
    fetchAll();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this equipment?")) return;
    await deleteEquipment(id);
    fetchAll();
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">
          Equipment Management
        </h1>
        <Button onClick={() => setFormOpen(true)}>+ Add Equipment</Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Cleaned</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {equipment.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-slate-500 py-8"
                >
                  No equipment found. Add one to get started.
                </TableCell>
              </TableRow>
            ) : (
              equipment.map((eq) => (
                <TableRow key={eq.id}>
                  <TableCell className="font-medium">{eq.name}</TableCell>
                  <TableCell>{eq.type?.name}</TableCell>
                  <TableCell>
                    <Badge variant={statusColor[eq.status] || "outline"}>
                      {eq.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{eq.lastCleanedDate || "—"}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setMaintenanceTarget(eq)}
                      >
                        Maintenance
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditTarget(eq)}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(eq.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Equipment</DialogTitle>
          </DialogHeader>
          <EquipmentForm
            types={types}
            onSubmit={handleAdd}
            onCancel={() => setFormOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editTarget} onOpenChange={() => setEditTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Equipment</DialogTitle>
          </DialogHeader>
          {editTarget && (
            <EquipmentForm
              initial={editTarget}
              types={types}
              onSubmit={handleEdit}
              onCancel={() => setEditTarget(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Maintenance Modal */}
      {maintenanceTarget && (
        <MaintenanceModal
          equipment={maintenanceTarget}
          open={!!maintenanceTarget}
          onClose={() => setMaintenanceTarget(null)}
          onUpdated={fetchAll}
        />
      )}
    </div>
  );
}
