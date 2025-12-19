import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useEffect, useState } from "react";
import { ArrowLeft, Users as UsersIcon, Building, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../lib/api";
import { toast } from "sonner";

type TabType = "dealers" | "warehouses";

interface User {
  _id: string;
  name: string;
  email: string;
  role: "dealer" | "warehouse";
  isActive: boolean;
  createdAt: string;
}

export default function Users() {
  console.log("Users page rendered");

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>("dealers");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userDetails, setUserDetails] = useState<User | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    let mounted = true;

    const fetchUsers = async () => {
      try {
        const response = await api.get("/user");
        if (mounted) setUsers(response.data);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load users");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchUsers();

    return () => {
      mounted = false;
    };
  }, []);

  const handleViewDetails = async (userId: string) => {
    try {
      const response = await api.get(`/user/${userId}`);
      setUserDetails(response.data);
      setModalOpen(true);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load user details");
    }
  };

  const filteredUsers = users.filter((user) =>
    activeTab === "dealers" ? user.role === "dealer" : user.role === "warehouse"
  );

  const tabs = [
    {
      id: "dealers" as TabType,
      label: "Dealers",
      icon: Truck,
      count: users.filter((u) => u.role === "dealer").length,
    },
    {
      id: "warehouses" as TabType,
      label: "Warehouses",
      icon: Building,
      count: users.filter((u) => u.role === "warehouse").length,
    },
  ];

  return (
    <DashboardLayout userRole="admin">
      {loading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading users...</p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-2">
                <UsersIcon className="h-8 w-8" />
                User Management
              </h1>
              <p className="text-muted-foreground">
                Manage dealers and warehouses
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b">
            <div className="flex space-x-8">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                      activeTab === tab.id
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label} ({tab.count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Users Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredUsers.map((user) => (
              <Card key={user._id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{user.name}</CardTitle>
                    <Badge variant={user.isActive ? "default" : "secondary"}>
                      {user.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                  <div className="flex justify-between">
                    <Badge variant="outline" className="capitalize">
                      {user.role}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Joined {new Date(user.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewDetails(user._id)}
                    className="w-full"
                  >
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-12">
              <UsersIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium">No {activeTab} found</h3>
            </div>
          )}
        </div>
      )}

      {/* User Details Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>
          {userDetails && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Name</label>
                <p className="text-sm text-muted-foreground">
                  {userDetails.name}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium">Email</label>
                <p className="text-sm text-muted-foreground">
                  {userDetails.email}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium">Role</label>
                <p className="text-sm text-muted-foreground capitalize">
                  {userDetails.role}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium">Status</label>
                <Badge variant={userDetails.isActive ? "default" : "secondary"}>
                  {userDetails.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
              <div>
                <label className="text-sm font-medium">Joined</label>
                <p className="text-sm text-muted-foreground">
                  {new Date(userDetails.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
