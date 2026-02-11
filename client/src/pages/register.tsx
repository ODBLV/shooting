import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { ThemeToggle } from "@/components/theme-toggle";
import { useToast } from "@/hooks/use-toast";
import { Crosshair, Loader2, Eye, EyeOff, UserPlus, ChevronDown, Check } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

function FlagLV({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 14" fill="none">
      <rect width="20" height="14" rx="1" fill="#9E3039" />
      <rect y="5" width="20" height="4" fill="#FFFFFF" />
    </svg>
  );
}

function FlagEE({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 14" fill="none">
      <rect width="20" height="4.67" fill="#0072CE" />
      <rect y="4.67" width="20" height="4.67" fill="#000000" />
      <rect y="9.33" width="20" height="4.67" fill="#FFFFFF" />
    </svg>
  );
}

function FlagLT({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 14" fill="none">
      <rect width="20" height="4.67" fill="#FFB81C" />
      <rect y="4.67" width="20" height="4.67" fill="#046A38" />
      <rect y="9.33" width="20" height="4.67" fill="#BE3A34" />
    </svg>
  );
}

const flagComponents: Record<string, ({ className }: { className?: string }) => JSX.Element> = {
  LV: FlagLV,
  EE: FlagEE,
  LT: FlagLT,
};

const countries = [
  { code: "LV", name: "Latvia" },
  { code: "EE", name: "Estonia" },
  { code: "LT", name: "Lithuania" },
];

const registerSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  username: z.string().min(3, "Username must be at least 3 characters").regex(/^[a-zA-Z0-9_]+$/, "Only letters, numbers, and underscores"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  country: z.string().min(1, "Please select a country"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function Register() {
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countryOpen, setCountryOpen] = useState(false);

  const form = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: "", username: "", email: "", phone: "", country: "", password: "", confirmPassword: "" },
  });

  async function onSubmit(_data: RegisterForm) {
    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 600));
    setIsSubmitting(false);
    toast({
      title: "Registration Submitted",
      description: "Your account request has been received. An administrator will review and activate your account shortly.",
    });
    form.reset();
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="flex items-center justify-between gap-4 px-4 py-3 border-b">
        <Link to="/">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <Crosshair className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold">RangeScore</span>
          </div>
        </Link>
        <ThemeToggle />
      </header>

      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-sm">
          <CardHeader className="text-center pb-4">
            <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <UserPlus className="w-6 h-6 text-primary" />
            </div>
            <h1 className="text-xl font-bold" data-testid="text-register-title">Create Account</h1>
            <p className="text-sm text-muted-foreground">Register for a new shooter account</p>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" data-testid="input-fullname" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Username</FormLabel>
                      <FormControl>
                        <Input placeholder="johndoe" data-testid="input-reg-username" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="john@example.com" data-testid="input-email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                      <FormControl>
                        <Input type="tel" placeholder="+1 (555) 000-0000" data-testid="input-phone" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => {
                    const selected = countries.find((c) => c.code === field.value);
                    const SelectedFlag = selected ? flagComponents[selected.code] : null;
                    return (
                      <FormItem>
                        <FormLabel>Country</FormLabel>
                        <Popover open={countryOpen} onOpenChange={setCountryOpen}>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                type="button"
                                variant="outline"
                                role="combobox"
                                className="w-full justify-between font-normal"
                                data-testid="select-country"
                              >
                                {selected ? (
                                  <span className="flex items-center gap-2">
                                    {SelectedFlag && <SelectedFlag className="w-5 h-3.5 shrink-0" />}
                                    {selected.name}
                                  </span>
                                ) : (
                                  <span className="text-muted-foreground">Select country</span>
                                )}
                                <ChevronDown className="w-4 h-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-[--radix-popover-trigger-width] p-1" align="start">
                            {countries.map((c) => {
                              const Flag = flagComponents[c.code];
                              return (
                                <button
                                  key={c.code}
                                  type="button"
                                  className="flex items-center gap-2 w-full rounded-md px-2 py-2 text-sm hover-elevate cursor-pointer"
                                  data-testid={`option-country-${c.code}`}
                                  onClick={() => {
                                    field.onChange(c.code);
                                    setCountryOpen(false);
                                  }}
                                >
                                  <Flag className="w-5 h-3.5 shrink-0" />
                                  <span className="flex-1 text-left">{c.name}</span>
                                  {field.value === c.code && <Check className="w-4 h-4 text-primary shrink-0" />}
                                </button>
                              );
                            })}
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="Min. 6 characters"
                            data-testid="input-reg-password"
                            {...field}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-0 top-0"
                            onClick={() => setShowPassword(!showPassword)}
                            data-testid="button-toggle-reg-password"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showConfirm ? "text" : "password"}
                            placeholder="Repeat your password"
                            data-testid="input-confirm-password"
                            {...field}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute right-0 top-0"
                            onClick={() => setShowConfirm(!showConfirm)}
                            data-testid="button-toggle-confirm-password"
                          >
                            {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="pt-1">
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                    data-testid="button-register-submit"
                  >
                    {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Create Account
                  </Button>
                </div>
              </form>
            </Form>
            <p className="mt-4 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link to="/login" className="text-primary font-medium hover:underline" data-testid="link-login">
                Sign In
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
