import RegisteredUserController from '@/actions/App/Http/Controllers/Auth/RegisteredUserController';
import { login } from '@/routes';
import { Form, Head } from '@inertiajs/react';
import { LoaderCircle, User, Mail, Lock, Eye, EyeOff, Shield } from 'lucide-react';
import { useState } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);

    const [isFocused, setIsFocused] = useState({
        name: false,
        email: false,
        password: false,
        password_confirmation: false,
    });

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#003366] via-[#004080] to-[#002244] flex items-center justify-center p-4 relative overflow-hidden">

            {/* Animated background */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-[#FFD700] rounded-full opacity-10 blur-3xl animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-[#FFD700] rounded-full opacity-10 blur-3xl animate-pulse delay-1000"></div>
                <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-[#004080] rounded-full opacity-20 blur-3xl animate-pulse delay-2000 transform -translate-x-1/2 -translate-y-1/2"></div>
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

            <style>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0) rotate(0deg); }
                    50% { transform: translateY(-30px) rotate(180deg); }
                }
                @keyframes slideIn {
                    from { opacity: 0; transform: translateY(30px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes shimmer {
                    0% { background-position: -1000px 0; }
                    100% { background-position: 1000px 0; }
                }
                .animate-slide-in {
                    animation: slideIn 0.6s ease-out forwards;
                }
                .shimmer {
                    background: linear-gradient(90deg, transparent, rgba(255, 215, 0, 0.3), transparent);
                    background-size: 1000px 100%;
                    animation: shimmer 3s infinite;
                }
            `}</style>

            {/* Main card */}
            <div className="relative z-10 w-full max-w-lg animate-slide-in">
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
                        <h2 className="text-2xl font-bold text-[#003366] mb-2">Créer un compte</h2>
                        <p className="text-gray-600 text-sm">Veuillez remplir vos informations</p>
                    </div>

                    <Form
                        {...RegisteredUserController.store.form()}
                        resetOnSuccess={["password", "password_confirmation"]}
                        disableWhileProcessing
                        className="space-y-6"
                    >
                        {({ processing, errors }) => (
                            <>
                                {/* Name */}
                                <div className="space-y-2">
                                    <Label className="text-sm font-semibold text-[#003366]">Nom complet</Label>
                                    <div className={`relative group transition-transform duration-200 ${isFocused.name ? 'scale-[1.02]' : ''}`}>                                        
                                        <div className={`absolute inset-0 bg-gradient-to-r from-[#003366] to-[#FFD700] rounded-xl opacity-0 group-hover:opacity-100 blur transition-opacity duration-300 ${isFocused.name ? 'opacity-100' : ''}`}></div>
                                        <div className="relative bg-white rounded-xl border-2 border-gray-200 focus-within:border-[#003366]">
                                            <User className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${isFocused.name ? 'text-[#FFD700]' : 'text-gray-400'}`}/>
                                            <Input
                                                name="name"
                                                placeholder="Votre nom complet"
                                                onFocus={() => setIsFocused({ ...isFocused, name: true })}
                                                onBlur={() => setIsFocused({ ...isFocused, name: false })}
                                                className="pl-12 py-4 rounded-xl bg-transparent"
                                            />
                                        </div>
                                    </div>
                                    <InputError message={errors.name} />
                                </div>

                                {/* Email */}
                                <div className="space-y-2">
                                    <Label className="text-sm font-semibold text-[#003366]">Adresse email</Label>
                                    <div className={`relative group transition-transform duration-200 ${isFocused.email ? 'scale-[1.02]' : ''}`}>                                        
                                        <div className={`absolute inset-0 bg-gradient-to-r from-[#003366] to-[#FFD700] rounded-xl opacity-0 group-hover:opacity-100 blur transition-opacity duration-300 ${isFocused.email ? 'opacity-100' : ''}`}></div>
                                        <div className="relative bg-white rounded-xl border-2 border-gray-200 focus-within:border-[#003366]">
                                            <Mail className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${isFocused.email ? 'text-[#FFD700]' : 'text-gray-400'}`}/>
                                            <Input
                                                name="email"
                                                placeholder="email@exemple.com"
                                                onFocus={() => setIsFocused({ ...isFocused, email: true })}
                                                onBlur={() => setIsFocused({ ...isFocused, email: false })}
                                                className="pl-12 py-4 rounded-xl bg-transparent"
                                            />
                                        </div>
                                    </div>
                                    <InputError message={errors.email} />
                                </div>

                                {/* Password */}
                                <div className="space-y-2">
                                    <Label className="text-sm font-semibold text-[#003366]">Mot de passe</Label>
                                    <div className={`relative group transition-transform duration-200 ${isFocused.password ? 'scale-[1.02]' : ''}`}>                                        
                                        <div className={`absolute inset-0 bg-gradient-to-r from-[#003366] to-[#FFD700] rounded-xl opacity-0 group-hover:opacity-100 blur transition-opacity duration-300 ${isFocused.password ? 'opacity-100' : ''}`}></div>
                                        <div className="relative bg-white rounded-xl border-2 border-gray-200 focus-within:border-[#003366]">
                                            <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${isFocused.password ? 'text-[#FFD700]' : 'text-gray-400'}`}/>
                                            <Input
                                                name="password"
                                                type={showPassword ? 'text' : 'password'}
                                                placeholder="••••••••"
                                                onFocus={() => setIsFocused({ ...isFocused, password: true })}
                                                onBlur={() => setIsFocused({ ...isFocused, password: false })}
                                                className="pl-12 pr-12 py-4 rounded-xl bg-transparent"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#FFD700]"
                                            >
                                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                            </button>
                                        </div>
                                    </div>
                                    <InputError message={errors.password} />
                                </div>

                                {/* Password confirmation */}
                                <div className="space-y-2">
                                    <Label className="text-sm font-semibold text-[#003366]">Confirmer le mot de passe</Label>
                                    <div className={`relative group transition-transform duration-200 ${isFocused.password_confirmation ? 'scale-[1.02]' : ''}`}>                                        
                                        <div className={`absolute inset-0 bg-gradient-to-r from-[#003366] to[#FFD700] rounded-xl opacity-0 group-hover:opacity-100 blur transition-opacity duration-300 ${isFocused.password_confirmation ? 'opacity-100' : ''}`}></div>
                                        <div className="relative bg-white rounded-xl border-2 border-gray-200 focus-within:border-[#003366]">
                                            <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${isFocused.password_confirmation ? 'text-[#FFD700]' : 'text-gray-400'}`}/>
                                            <Input
                                                name="password_confirmation"
                                                type={showPasswordConfirm ? 'text' : 'password'}
                                                placeholder="••••••••"
                                                onFocus={() => setIsFocused({ ...isFocused, password_confirmation: true })}
                                                onBlur={() => setIsFocused({ ...isFocused, password_confirmation: false })}
                                                className="pl-12 pr-12 py-4 rounded-xl bg-transparent"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#FFD700]"
                                            >
                                                {showPasswordConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                            </button>
                                        </div>
                                    </div>
                                    <InputError message={errors.password_confirmation} />
                                </div>

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full bg-gradient-to-r from-[#003366] to-[#004080] hover:from-[#004080] hover:to-[#003366] text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 relative overflow-hidden group disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    <span className="relative z-10 flex items-center justify-center gap-2">
                                        {processing ? (
                                            <>
                                                <LoaderCircle className="w-5 h-5 animate-spin" />
                                                Création...
                                            </>
                                        ) : (
                                            <>Créer mon compte</>
                                        )}
                                    </span>
                                    {!processing && <div className="absolute inset-0 shimmer"></div>}
                                </button>

                                {/* Log in link */}
                                <div className="text-center pt-4 border-t border-gray-200">
                                    <p className="text-sm text-gray-600">
                                        Vous avez déjà un compte ?{' '}
                                        <TextLink href={login()} className="font-semibold text-[#FFD700] hover:text-[#003366]">Se connecter</TextLink>
                                    </p>
                                </div>
                            </>
                        )}
                    </Form>
                </div>

                <div className="mt-8 text-center text-white/70 text-xs">
                    © 2025 Direction Générale des Impôts - Madagascar
                </div>
            </div>
        </div>
    );
}
