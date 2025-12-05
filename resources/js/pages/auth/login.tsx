import AuthenticatedSessionController from '@/actions/App/Http/Controllers/Auth/AuthenticatedSessionController';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';
import { register } from '@/routes';
import { request } from '@/routes/password';
import { Form, Head } from '@inertiajs/react';
import { LoaderCircle, Mail, Lock, Eye, EyeOff, Shield } from 'lucide-react';
import { useState } from 'react';

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const [showPassword, setShowPassword] = useState(false);
    const [isFocused, setIsFocused] = useState({ email: false, password: false });

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#003366] via-[#004080] to-[#002244] flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background animations */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-[#FFD700] rounded-full opacity-10 blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-[#FFD700] rounded-full opacity-10 blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#004080] rounded-full opacity-20 blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
            </div>

            {/* Floating shapes */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {[...Array(6)].map((_, i) => (
                    <div
                        key={i}
                        className="absolute bg-[#FFD700] opacity-5"
                        style={{
                            width: `${Math.random() * 100 + 50}px`,
                            height: `${Math.random() * 100 + 50}px`,
                            top: `${Math.random() * 100}%`,
                            left: `${Math.random() * 100}%`,
                            borderRadius: Math.random() > 0.5 ? '50%' : '10px',
                            animation: `float ${Math.random() * 10 + 10}s ease-in-out infinite`,
                            animationDelay: `${Math.random() * 5}s`
                        }}
                    />
                ))}
            </div>

            <style>
                {`
                @keyframes float {
                    0%, 100% { transform: translateY(0) rotate(0deg); }
                    50% { transform: translateY(-30px) rotate(180deg); }
                }
                @keyframes slideIn {
                    from { opacity: 0; transform: translateY(30px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-slide-in {
                    animation: slideIn 0.6s ease-out forwards;
                }
                `}
            </style>

            {/* Main card */}
            <div className="relative z-10 w-full max-w-md animate-slide-in">

                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#FFD700] to-[#FFA500] rounded-2xl shadow-2xl mb-6 transform hover:scale-110 transition-transform duration-300">
                        <Shield className="w-10 h-10 text-[#003366]" />
                    </div>
                    <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">DGI Madagascar</h1>
                    <p className="text-[#FFD700] text-sm font-medium">Direction Générale des Impôts</p>
                </div>

                <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20 relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#003366] via-[#FFD700] to-[#003366]"></div>

                    <div className="mb-8 text-center">
                        <h2 className="text-2xl font-bold text-[#003366]">Connexion</h2>
                        <p className="text-gray-600 text-sm">Accédez à votre espace administrateur</p>
                    </div>

                    <Form
                        {...AuthenticatedSessionController.store.form()}
                        resetOnSuccess={['password']}
                        className="space-y-6"
                    >
                        {({ processing, errors }) => (
                            <>
                                {/* Email */}
                                <div className="space-y-2">
                                    <Label className="text-sm font-semibold text-[#003366]">Adresse email</Label>

                                    <div className={`relative group ${isFocused.email ? 'scale-[1.02]' : ''} transition-transform`}>
                                        <Mail className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${isFocused.email ? 'text-[#FFD700]' : 'text-gray-400'}`} />
                                        <Input
                                            id="email"
                                            type="email"
                                            name="email"
                                            required
                                            autoFocus
                                            tabIndex={1}
                                            autoComplete="email"
                                            placeholder="email@example.com"
                                            onFocus={() => setIsFocused({ ...isFocused, email: true })}
                                            onBlur={() => setIsFocused({ ...isFocused, email: false })}
                                            className="pl-12 py-4 rounded-xl bg-white border-2 border-gray-200 focus:border-[#003366] text-[#003366]"
                                        />
                                    </div>
                                    <InputError message={errors.email} />
                                </div>

                                {/* Password */}
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <Label className="text-sm font-semibold text-[#003366]">Mot de passe</Label>

                                        {canResetPassword && (
                                            <TextLink href={request()} className="text-xs font-medium text-[#FFD700] hover:text-[#003366]">
                                                Mot de passe oublié ?
                                            </TextLink>
                                        )}
                                    </div>

                                    <div className={`relative group ${isFocused.password ? 'scale-[1.02]' : ''} transition-transform`}>
                                        <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${isFocused.password ? 'text-[#FFD700]' : 'text-gray-400'}`} />
                                        <Input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            name="password"
                                            required
                                            tabIndex={2}
                                            autoComplete="current-password"
                                            placeholder="••••••••"
                                            onFocus={() => setIsFocused({ ...isFocused, password: true })}
                                            onBlur={() => setIsFocused({ ...isFocused, password: false })}
                                            className="pl-12 pr-12 py-4 rounded-xl bg-white border-2 border-gray-200 focus:border-[#003366] text-[#003366]"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#FFD700]"
                                        >
                                            {showPassword ? <EyeOff /> : <Eye />}
                                        </button>
                                    </div>

                                    <InputError message={errors.password} />
                                </div>

                                {/* Remember me */}
                                <div className="flex items-center space-x-2">
                                    <Checkbox id="remember" name="remember" className="border-[#003366] text-[#FFD700]" />
                                    <Label htmlFor="remember" className="text-sm text-gray-700">Se souvenir de moi</Label>
                                </div>

                                {/* Submit button */}
                                <Button
                                    type="submit"
                                    className="w-full bg-gradient-to-r from-[#003366] to-[#004080] hover:from-[#004080] hover:to-[#003366] text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
                                    disabled={processing}
                                >
                                    {processing ? (
                                        <span className="flex gap-2 items-center">
                                            <LoaderCircle className="w-5 h-5 animate-spin" />
                                            Connexion...
                                        </span>
                                    ) : (
                                        'Se connecter'
                                    )}
                                </Button>

                                {/* Sign up */}
                                <div className="text-center text-sm text-gray-600">
                                    Vous n'avez pas de compte ?{' '}
                                    <TextLink href={register()} className="font-semibold text-[#FFD700] hover:text-[#003366]">
                                        Inscrivez-vous
                                    </TextLink>
                                </div>
                            </>
                        )}
                    </Form>

                    {status && (
                        <div className="mt-4 text-center text-sm font-medium text-green-600">
                            {status}
                        </div>
                    )}
                </div>

                <div className="mt-8 text-center text-white/70 text-xs">
                    © 2025 Direction Générale des Impôts - Madagascar
                </div>
            </div>
        </div>
    );
}
