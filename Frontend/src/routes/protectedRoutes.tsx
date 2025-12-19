import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

interface Props {
  children: JSX.Element;
  role?: "warehouse" | "dealer" | "admin";
}

const ProtectedRoute = ({ children, role }: Props) => {
  const  user  = useSelector((store:any)=>store.auth.user);

  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  
  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
