import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Error 404
          </p>
          <CardTitle>Page not found</CardTitle>
          <CardDescription>
            The page you requested does not exist or has been moved.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Button asChild variant="outline" className="gap-2">
            <Link href={ROUTES.home}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to home
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
