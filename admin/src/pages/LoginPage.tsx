import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ShieldCheck, Eye, EyeOff, Loader2, ArrowRight } from 'lucide-react';
import { useAppDispatch } from '../store/hooks';
import { setCredentials } from '../store/slices/authSlice';
import { useLoginMutation } from '../store/api/adminApi';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';

const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

const LoginPage = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [login, { isLoading }] = useLoginMutation();

    const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit = async (data: LoginForm) => {
        setError('');
        try {
            const result = await login({
                email: data.email.trim(),
                password: data.password
            }).unwrap();

            console.log('Login result:', result);

            if (result.data?.user?.role !== 'admin') {
                console.error('Role mismatch:', result.data?.user?.role);
                throw new Error('Access denied. Administrator privileges required.');
            }

            dispatch(setCredentials({
                user: result.data.user,
                token: result.data.accessToken
            }));
            navigate('/dashboard');
        } catch (err: any) {
            setError(err?.data?.message || err.message || 'Login failed. Please check your credentials.');
        }
    };

    return (
        <div className="min-h-screen flex bg-white">
            {/* Left Side: Branding */}
            <div className="hidden lg:flex w-1/2 bg-blue-600 flex-col justify-between p-12 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl opacity-50"></div>
                <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-700 rounded-full translate-y-1/4 -translate-x-1/4 blur-3xl opacity-30"></div>

                <div className="relative z-10">
                    <div className="flex items-center gap-3 text-white mb-8">
                        <ShieldCheck size={40} className="text-white" />
                        <span className="text-3xl font-bold tracking-tight">NEXUS PHARMACY</span>
                    </div>
                    <h2 className="text-5xl font-extrabold text-white leading-tight mb-6">
                        Everything you need,<br />all in one place.
                    </h2>
                    <p className="text-blue-100 text-xl max-w-lg mb-12">
                        The full mission control for your pharmacy. Manage orders, products, and insights seamlessly.
                    </p>

                    <div className="space-y-6">
                        {[
                            { label: 'Real-time Order Management', icon: ShieldCheck },
                            { label: 'Smart Inventory Tracking', icon: ShieldCheck },
                            { label: 'Deep Business Analytics', icon: ShieldCheck }
                        ].map((f, i) => (
                            <div key={i} className="flex items-center gap-4 text-white/90">
                                <div className="p-1.5 bg-white/10 rounded-lg"><f.icon size={20} /></div>
                                <span className="font-medium">{f.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="relative z-10 text-blue-200 text-sm">
                    © 2024 Nexus Health Solutions. Powered by Advanced Agentic Coding.
                </div>
            </div>

            {/* Right Side: Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-50">
                <div className="w-full max-w-md">
                    <div className="text-center mb-10">
                        <h1 className="text-3xl font-bold text-slate-800 mb-2">Welcome back!</h1>
                        <p className="text-slate-500">Sign in to your administrator dashboard</p>
                    </div>

                    <Card className="border-none shadow-xl shadow-slate-200/50">
                        <CardContent className="pt-8">
                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                                {error && (
                                    <div className="p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl text-center">
                                        {error}
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 ml-1">Work Email</label>
                                    <Input
                                        {...register('email')}
                                        placeholder="admin@nexuspharmacy.com"
                                        type="email"
                                        className={errors.email ? 'border-red-300' : ''}
                                    />
                                    {errors.email && <p className="text-xs text-red-500 ml-1">{errors.email.message}</p>}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 ml-1">Password</label>
                                    <div className="relative">
                                        <Input
                                            {...register('password')}
                                            type={showPassword ? 'text' : 'password'}
                                            placeholder="••••••••"
                                            className={errors.password ? 'border-red-300' : ''}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-3 text-slate-400 hover:text-slate-600 transition-colors"
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                    {errors.password && <p className="text-xs text-red-500 ml-1">{errors.password.message}</p>}
                                </div>

                                <div className="flex items-center justify-between text-sm py-2">
                                    <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                                        <input type="checkbox" className="rounded-md border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4" />
                                        Remember me
                                    </label>
                                    <button type="button" className="text-blue-600 font-semibold hover:underline">Forgot Password?</button>
                                </div>

                                <Button type="submit" className="w-full h-12 text-md font-bold" disabled={isLoading}>
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Signing in...
                                        </>
                                    ) : (
                                        <>
                                            Sign In to Dashboard <ArrowRight className="ml-2 h-5 w-5" />
                                        </>
                                    )}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <div className="mt-8 text-center text-sm text-slate-500">
                        Don't have an admin account? Contact the system administrator.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
