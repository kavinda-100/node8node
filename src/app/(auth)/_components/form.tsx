"use client";

import {zodResolver} from "@hookform/resolvers/zod";
import {useRouter} from "next/navigation";
import Link from "next/link";
import {useForm} from "react-hook-form";
import {z} from "zod";
import {Alert, AlertDescription} from "@/components/ui/alert";
import {Button} from "@/components/ui/button";
import {Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle} from "@/components/ui/card";
import {Field, FieldError, FieldGroup, FieldLabel, FieldSeparator} from "@/components/ui/field";
import {Input} from "@/components/ui/input";
import {Spinner} from "@/components/ui/spinner";
import {authClient} from "@/lib/auth-client";

const signInSchema = z.object({
    email: z.email("Enter a valid email address."),
    password: z.string().min(1, "Enter your password."),
});

const signUpSchema = signInSchema.extend({
    name: z.string().trim().min(1, "Enter your name."),
    password: z.string().min(8, "Password must be at least 8 characters.").max(128, "Password must be at most 128 characters."),
});

type FormValues = z.infer<typeof signUpSchema>;

export function AuthForm({mode}: { mode: "sign-in" | "sign-up" }) {
    const isSignUp = mode === "sign-up";
    const router = useRouter();
    const form = useForm<FormValues>({
        resolver: zodResolver(isSignUp ? signUpSchema : signInSchema.extend({name: z.string()})),
        defaultValues: {name: "", email: "", password: ""},
    });
    const {errors, isSubmitting} = form.formState;

    async function onSubmit(values: FormValues) {
        form.clearErrors("root");
        try {
            const result = isSignUp
                ? await authClient.signUp.email({name: values.name, email: values.email, password: values.password})
                : await authClient.signIn.email({email: values.email, password: values.password});
            if (result.error) {
                form.setError("root", {message: result.error.message || "Something went wrong. Please try again."});
                return;
            }
            router.push("/");
            router.refresh();
        } catch {
            form.setError("root", {message: "Unable to connect. Please try again."});
        }
    }

    return (
        <Card
            className="rounded-sm [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(8)] [&_[data-slot=button]]:rounded-sm [&_[data-slot=input]]:h-10 [&_[data-slot=input]]:rounded-sm">
            <CardHeader>
                <CardTitle>{isSignUp ? "Create an account" : "Welcome back"}</CardTitle>
                <CardDescription>{isSignUp ? "Enter your details to get started." : "Sign in to your account to continue."}</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                    <FieldGroup>
                        {isSignUp && (
                            <Field data-invalid={!!errors.name}>
                                <FieldLabel htmlFor="name">Name</FieldLabel>
                                <Input id="name" autoComplete="name" placeholder="Your name"
                                       aria-invalid={!!errors.name}
                                       aria-describedby={errors.name ? "name-error" : undefined} {...form.register("name")} />
                                <FieldError id="name-error" errors={[errors.name]}/>
                            </Field>
                        )}
                        <Field data-invalid={!!errors.email}>
                            <FieldLabel htmlFor="email">Email</FieldLabel>
                            <Input id="email" type="email" autoComplete="email" placeholder="you@example.com"
                                   aria-invalid={!!errors.email}
                                   aria-describedby={errors.email ? "email-error" : undefined} {...form.register("email")} />
                            <FieldError id="email-error" errors={[errors.email]}/>
                        </Field>
                        <Field data-invalid={!!errors.password}>
                            <FieldLabel htmlFor="password">Password</FieldLabel>
                            <Input id="password" type="password"
                                   autoComplete={isSignUp ? "new-password" : "current-password"}
                                   aria-invalid={!!errors.password}
                                   aria-describedby={errors.password ? "password-error" : undefined} {...form.register("password")} />
                            <FieldError id="password-error" errors={[errors.password]}/>
                        </Field>
                        {errors.root && <Alert variant="destructive"
                                               role="alert"><AlertDescription>{errors.root.message}</AlertDescription></Alert>}
                        <Button type="submit" size="lg" disabled={isSubmitting}>
                            {isSubmitting && <Spinner data-icon="inline-start"/>}
                            {isSubmitting ? "Please wait..." : isSignUp ? "Create account" : "Sign in"}
                        </Button>
                        <FieldSeparator>Or continue with</FieldSeparator>
                        <div className="grid grid-cols-2 gap-3">
                            <Button type="button" variant="outline" size="lg" disabled>Google</Button>
                            <Button type="button" variant="outline" size="lg" disabled>GitHub</Button>
                        </div>
                        <p className="text-center text-xs text-muted-foreground">Social sign-in is coming soon.</p>
                    </FieldGroup>
                </form>
            </CardContent>
            <CardFooter className="justify-center text-sm text-muted-foreground">
                {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
                <Link className="ml-1 font-medium text-foreground underline underline-offset-4"
                      href={isSignUp ? "/sign-in" : "/sign-up"}>
                    {isSignUp ? "Sign in" : "Sign up"}
                </Link>
            </CardFooter>
        </Card>
    );
}
