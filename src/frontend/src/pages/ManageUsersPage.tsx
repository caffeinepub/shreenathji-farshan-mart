import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useIsCallerAdmin, useGetAllUsers, useGetUserDetails } from '../hooks/useQueries';
import AnimatedPage from '../components/AnimatedPage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import type { Principal } from '@dfinity/principal';

export default function ManageUsersPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: isAdmin = false, isLoading } = useIsCallerAdmin();
  const { data: users = [] } = useGetAllUsers();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!identity) {
      navigate({ to: '/login' });
    } else if (!isLoading && !isAdmin) {
      navigate({ to: '/' });
    }
  }, [identity, isAdmin, isLoading, navigate]);

  const filteredUsers = users.filter((user) =>
    user.toString().toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!identity || !isAdmin) return null;

  return (
    <AnimatedPage className="py-12 pattern-bg min-h-screen">
      <div className="container">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 text-gradient">Manage Users</h1>
          <p className="text-muted-foreground text-lg">View registered users</p>
        </div>

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by principal ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {filteredUsers.map((user) => (
            <UserCard key={user.toString()} user={user} />
          ))}
        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No users found</p>
          </div>
        )}
      </div>
    </AnimatedPage>
  );
}

function UserCard({ user }: { user: Principal }) {
  const { data: userDetails } = useGetUserDetails(user);

  return (
    <Card className="shadow-cultural">
      <CardHeader>
        <CardTitle className="text-lg">User Profile</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div>
            <p className="text-sm font-medium">Principal ID:</p>
            <p className="text-sm text-muted-foreground font-mono break-all">{user.toString()}</p>
          </div>
          {userDetails && (
            <>
              <div>
                <p className="text-sm font-medium">Name:</p>
                <p className="text-sm text-muted-foreground">{userDetails.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Email:</p>
                <p className="text-sm text-muted-foreground">{userDetails.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium">Phone:</p>
                <p className="text-sm text-muted-foreground">{userDetails.phoneNumber}</p>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
