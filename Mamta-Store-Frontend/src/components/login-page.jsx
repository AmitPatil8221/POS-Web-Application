import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Store,
    LogIn,
    Eye,
    EyeOff,
    ArrowLeft,
    Mail,
    Lock,
} from "lucide-react";
import { authAPI } from "@/lib/api";

export default function LoginPage({ onLogin }) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const [isForgotPassword, setIsForgotPassword] = useState(false);
    const [forgotEmail, setForgotEmail] = useState("");
    const [step, setStep] = useState("email");
    const [enteredOTP, setEnteredOTP] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleLogin = async () => {
        setError("");
        setIsLoading(true);

        try {
            const response = await authAPI.login(username, password);

            // Check for error status or error field
            if (response.data.status === 'error' || response.data.error) {
                const errorMessage = typeof response.data.error === 'string'
                    ? response.data.error
                    : 'Invalid credentials';
                setError(errorMessage);
                setIsLoading(false);
                return;
            }

            // Extract user data
            const userData = response.data.data;
            if (!userData) {
                setError('No user data returned');
                setIsLoading(false);
                return;
            }

            // Call onLogin with role and username to trigger navigation
            onLogin(userData.role, userData.username);
            setIsLoading(false);
        } catch (err) {
            const errorMsg = err.response?.data?.error || err.message || "Login failed. Please try again.";
            setError(typeof errorMsg === 'string' ? errorMsg : 'Login failed');
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === "Enter") {
            handleLogin();
        }
    };

    const extractApiError = (err, fallback) => {
        const errorMsg = err?.response?.data?.error || err?.message || fallback;
        return typeof errorMsg === 'string' ? errorMsg : fallback;
    };

    const handleForgotPasswordEmail = async () => {
        setError("");

        if (!forgotEmail) {
            setError("Please enter your email address");
            return;
        }

        setIsLoading(true);
        try {
            const response = await authAPI.requestPasswordResetOTP(forgotEmail);
            if (response.data.status === 'error' || response.data.error) {
                setError(response.data.error || 'Failed to send OTP');
                setIsLoading(false);
                return;
            }

            setEnteredOTP("");
            setStep("otp");
        } catch (err) {
            setError(extractApiError(err, 'Failed to send OTP'));
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOTP = async () => {
        setError("");

        if (!enteredOTP || enteredOTP.length !== 6) {
            setError("Please enter the 6-digit OTP");
            return;
        }

        setIsLoading(true);
        try {
            const response = await authAPI.verifyPasswordResetOTP(forgotEmail, enteredOTP);
            if (response.data.status === 'error' || response.data.error) {
                setError(response.data.error || 'OTP verification failed');
                setIsLoading(false);
                return;
            }

            setStep("newpassword");
        } catch (err) {
            setError(extractApiError(err, 'OTP verification failed'));
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetPassword = async () => {
        setError("");

        if (!newPassword || !confirmPassword) {
            setError("Please fill in all fields");
            return;
        }

        if (newPassword.length < 6) {
            setError("Password must be at least 6 characters");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        setIsLoading(true);
        try {
            const response = await authAPI.resetPassword(forgotEmail, enteredOTP, newPassword);
            if (response.data.status === 'error' || response.data.error) {
                setError(response.data.error || 'Password reset failed');
                setIsLoading(false);
                return;
            }

            setIsForgotPassword(false);
            setStep("email");
            setForgotEmail("");
            setEnteredOTP("");
            setNewPassword("");
            setConfirmPassword("");
            
            const successDiv = document.createElement("div");
            successDiv.innerHTML = `
                <div style="position: fixed; top: 20px; right: 20px; background: #10B981; color: white; padding: 12px 24px; border-radius: 8px; z-index: 1000; font-weight: 500;">
                    Password reset successful!
                </div>
            `;
            document.body.appendChild(successDiv);
            setTimeout(() => document.body.removeChild(successDiv), 2000);
        } catch (err) {
            setError(extractApiError(err, 'Password reset failed'));
        } finally {
            setIsLoading(false);
        }
    };

    const handleBack = () => {
        setIsForgotPassword(false);
        setStep("email");
        setForgotEmail("");
        setEnteredOTP("");
        setNewPassword("");
        setConfirmPassword("");
        setError("");
    };

    if (isForgotPassword) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center p-4">
                <Card className="w-full max-w-md border-2 border-black shadow-2xl">
                    <CardHeader className="text-center">
                        <div className="flex justify-center mb-4">
                            <div className="w-20 h-20 bg-gradient-to-br from-yellow-500 via-yellow-600 to-yellow-700 rounded-full flex items-center justify-center shadow-2xl border-4 border-yellow-300 relative">
                                <Lock className="text-white w-10 h-10 drop-shadow-lg" />
                                <div className="absolute inset-0 rounded-full bg-gradient-to-t from-transparent to-white opacity-20"></div>
                            </div>
                        </div>
                        <CardTitle className="text-2xl font-bold">Reset Password</CardTitle>
                        <p className="text-gray-600 text-sm mt-2">Secure your account</p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {step === "email" && (
                            <>
                                <div>
                                    <Label htmlFor="forgotEmail" className="text-base font-semibold">
                                        Enter Registered Email
                                    </Label>
                                    <Input
                                        id="forgotEmail"
                                        type="email"
                                        value={forgotEmail}
                                        onChange={(e) => setForgotEmail(e.target.value)}
                                        placeholder="your.email@gmail.com"
                                        className="rounded-lg border-2 border-gray-300 mt-2"
                                    />
                                </div>
                                {error && (
                                    <div className="text-red-600 text-sm text-center bg-red-50 p-2 rounded-lg border border-red-200">
                                        {error}
                                    </div>
                                )}
                                <Button
                                    onClick={handleForgotPasswordEmail}
                                    disabled={isLoading || !forgotEmail}
                                    className="w-full rounded-lg bg-yellow-600 hover:bg-yellow-700"
                                >
                                    <Mail className="h-4 w-4 mr-2" />
                                    {isLoading ? 'Sending OTP...' : 'Send OTP to Email'}
                                </Button>
                            </>
                        )}

                        {step === "otp" && (
                            <>
                                <div className="bg-blue-50 p-3 rounded-lg border border-blue-200 mb-4">
                                    <p className="text-sm text-blue-800">
                                        <strong>Note:</strong> A 6-digit OTP has been sent to {forgotEmail}.
                                    </p>
                                </div>
                                <div>
                                    <Label className="text-base font-semibold mb-4 block">Enter 6-Digit Verification Code</Label>
                                    <div className="flex gap-3 justify-center mb-4">
                                        {[0, 1, 2, 3, 4, 5].map((index) => (
                                            <Input
                                                key={index}
                                                type="text"
                                                inputMode="numeric"
                                                maxLength="1"
                                                value={enteredOTP[index] || ""}
                                                onChange={(e) => {
                                                    const value = e.target.value.replace(/\D/g, "")
                                                    const newOTP = enteredOTP.split("")

                                                    if (value) {
                                                        newOTP[index] = value
                                                    } else {
                                                        newOTP[index] = ""
                                                    }

                                                    const joined = newOTP.join("").slice(0, 6)
                                                    setEnteredOTP(joined)

                                                    if (index < 5 && value) {
                                                        const nextInput = document.querySelector(
                                                            `input[data-otp-index="${index + 1}"]`
                                                        )
                                                        nextInput?.focus()
                                                    }
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Backspace" && !enteredOTP[index] && index > 0) {
                                                        const prevInput = document.querySelector(
                                                            `input[data-otp-index="${index - 1}"]`
                                                        )
                                                        prevInput?.focus()
                                                    }
                                                }}
                                                data-otp-index={index}
                                                className="rounded-lg border-2 border-gray-300 text-center text-2xl font-bold w-12 h-12 p-0"
                                            />
                                        ))}
                                    </div>
                                </div>
                                {error && (
                                    <div className="text-red-600 text-sm text-center bg-red-50 p-2 rounded-lg border border-red-200">
                                        {error}
                                    </div>
                                )}
                                <Button
                                    onClick={handleVerifyOTP}
                                    disabled={isLoading}
                                    className="w-full rounded-lg bg-green-600 hover:bg-green-700 mb-2"
                                >
                                    {isLoading ? 'Verifying...' : 'Verify OTP'}
                                </Button>
                                <Button
                                    onClick={async () => {
                                        setError("")
                                        setIsLoading(true)
                                        try {
                                            const response = await authAPI.requestPasswordResetOTP(forgotEmail)
                                            if (response.data.status === 'error' || response.data.error) {
                                                setError(response.data.error || 'Failed to resend OTP')
                                                setIsLoading(false)
                                                return
                                            }
                                            setEnteredOTP("")
                                        } catch (err) {
                                            setError(extractApiError(err, 'Failed to resend OTP'))
                                        } finally {
                                            setIsLoading(false)
                                        }
                                    }}
                                    disabled={isLoading}
                                    variant="outline"
                                    className="w-full rounded-lg border-2 border-gray-300"
                                >
                                    Resend OTP
                                </Button>
                            </>
                        )}

                        {step === "newpassword" && (
                            <>
                                <div>
                                    <Label htmlFor="newPassword" className="text-base font-semibold">
                                        New Password
                                    </Label>
                                    <div className="relative mt-2">
                                        <Input
                                            id="newPassword"
                                            type={showNewPassword ? "text" : "password"}
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            placeholder="Enter new password"
                                            className="rounded-lg border-2 border-gray-300 pr-10"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                            onClick={() => setShowNewPassword(!showNewPassword)}
                                        >
                                            {showNewPassword ? (
                                                <EyeOff className="h-4 w-4 text-gray-400" />
                                            ) : (
                                                <Eye className="h-4 w-4 text-gray-400" />
                                            )}
                                        </Button>
                                    </div>
                                </div>
                                <div>
                                    <Label htmlFor="confirmPassword" className="text-base font-semibold">
                                        Confirm Password
                                    </Label>
                                    <div className="relative mt-2">
                                        <Input
                                            id="confirmPassword"
                                            type={showConfirmPassword ? "text" : "password"}
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="Confirm password"
                                            className="rounded-lg border-2 border-gray-300 pr-10"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        >
                                            {showConfirmPassword ? (
                                                <EyeOff className="h-4 w-4 text-gray-400" />
                                            ) : (
                                                <Eye className="h-4 w-4 text-gray-400" />
                                            )}
                                        </Button>
                                    </div>
                                </div>
                                {error && (
                                    <div className="text-red-600 text-sm text-center bg-red-50 p-2 rounded-lg border border-red-200">
                                        {error}
                                    </div>
                                )}
                                <Button
                                    onClick={handleResetPassword}
                                    disabled={isLoading}
                                    className="w-full rounded-lg bg-blue-600 hover:bg-blue-700"
                                >
                                    <Lock className="h-4 w-4 mr-2" />
                                    {isLoading ? 'Resetting...' : 'Reset Password'}
                                </Button>
                            </>
                        )}

                        <Button
                            onClick={handleBack}
                            variant="outline"
                            className="w-full rounded-lg border-2 border-gray-300"
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Login
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-md border-2 border-black shadow-2xl">
                <CardHeader className="text-center">
                    <div className="flex justify-center mb-4">
                        <div className="w-20 h-20 bg-gradient-to-br from-yellow-500 via-yellow-600 to-yellow-700 rounded-full flex items-center justify-center shadow-2xl border-4 border-yellow-300 relative">
                            <Store className="text-white w-10 h-10 drop-shadow-lg" />
                            <div className="absolute inset-0 rounded-full bg-gradient-to-t from-transparent to-white opacity-20"></div>
                        </div>
                    </div>
                    <CardTitle className="text-3xl font-bold bg-gradient-to-r from-yellow-600 via-yellow-500 to-yellow-400 bg-clip-text text-transparent">
                        MAMTA STORE
                    </CardTitle>
                    <p className="text-gray-600 text-sm tracking-wider font-medium">GROCERY SHOP</p>
                    <div className="w-full h-1 bg-gradient-to-r from-yellow-600 to-yellow-400 rounded-full mt-2"></div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <Label htmlFor="username">Username</Label>
                        <Input
                            id="username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Enter username"
                            className="rounded-lg border-2 border-gray-300"
                        />
                    </div>
                    <div>
                        <Label htmlFor="password">Password</Label>
                        <div className="relative">
                            <Input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onKeyPress={handleKeyPress}
                                placeholder="Enter password"
                                className="rounded-lg border-2 border-gray-300 pr-10"
                            />
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? (
                                    <EyeOff className="h-4 w-4 text-gray-400" />
                                ) : (
                                    <Eye className="h-4 w-4 text-gray-400" />
                                )}
                            </Button>
                        </div>
                    </div>
                    {error && (
                        <div className="text-red-600 text-sm text-center bg-red-50 p-2 rounded-lg border border-red-200">
                            {error}
                        </div>
                    )}
                    <Button onClick={handleLogin} className="w-full rounded-lg" disabled={isLoading || !username || !password}>
                        <LogIn className="h-4 w-4 mr-2" />
                        {isLoading ? "Logging in..." : "Login"}
                    </Button>
                    <Button
                        onClick={() => setIsForgotPassword(true)}
                        variant="ghost"
                        className="w-full rounded-lg text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50"
                    >
                        Forgot Password?
                    </Button>
                    <div className="text-center text-xs text-gray-500 mt-4">Secure username and password authentication</div>
                </CardContent>
            </Card>
        </div>
    )
}
