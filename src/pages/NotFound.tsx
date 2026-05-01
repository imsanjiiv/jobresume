import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="text-center space-y-4">
      <h1 className="font-display text-7xl font-extrabold text-gradient">404</h1>
      <p className="text-muted-foreground">This page doesn't exist.</p>
      <Button asChild className="gradient-hero text-primary-foreground"><Link to="/">Go Home</Link></Button>
    </div>
  </div>
);

export default NotFound;
