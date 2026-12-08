import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AuthErrorPage() {
  return (
    <Card className="rounded-sm [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(8)]">
      <CardHeader>
        <CardTitle>Unable to sign in</CardTitle>
        <CardDescription>
          Social sign-in could not be completed. Please try again.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Link
          href="/sign-in"
          className="text-sm font-medium underline underline-offset-4"
        >
          Return to sign in
        </Link>
      </CardContent>
    </Card>
  );
}
