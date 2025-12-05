import React, { useState, useEffect } from 'react';
import { Link } from '@inertiajs/react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Menu, X, ChevronRight, FileText, CreditCard, Users, Search, Shield, Zap, TrendingUp, Clock, Sun, Moon } from 'lucide-react';

export default function WelcomeDGIPremium() {
    const [theme, setTheme] = useState<'light' | 'dark'>(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
        }
        return 'light';
    });

    // Appliquer le thème au chargement et lors des changements
    useEffect(() => {
        const root = window.document.documentElement;
        
        // Supprimer les classes existantes
        root.classList.remove('light', 'dark');
        
        // Ajouter la classe appropriée
        if (theme === 'dark') {
            root.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            root.classList.add('light');
            localStorage.setItem('theme', 'light');
        }
        
        // Forcer le rafraîchissement des styles
        const style = document.createElement('style');
        style.innerHTML = '';
        document.head.appendChild(style);
        setTimeout(() => style.remove());
    }, [theme]);

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [activeService, setActiveService] = useState(0);
    const { scrollYProgress } = useScroll();
    const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
    const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);

    // Rotation automatique des services
    useEffect(() => {
        const interval = setInterval(() => {
            setActiveService((prev) => (prev + 1) % 3);
        }, 4000);
        return () => clearInterval(interval);
    }, []);

    const fadeInUp = {
        hidden: { opacity: 0, y: 60 },
        visible: { opacity: 1, y: 0 }
    };

    const staggerContainer = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
    };

    const toggleTheme = () => {
        setTheme(theme === 'light' ? 'dark' : 'light');
    };

    return (
        <div className="relative min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-orange-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 overflow-x-hidden transition-colors duration-300">

            {/* Navigation */}
            <motion.nav
                className="fixed top-0 left-0 right-0 z-50 bg-white/90 dark:bg-gray-800/90 backdrop-blur-lg shadow-sm transition-colors duration-300"
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.6 }}
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-20">
                        <motion.div className="flex items-center space-x-3" whileHover={{ scale: 1.05 }}>
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-900 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
                                <span className="text-white font-bold text-xl">DGI</span>
                            </div>
                            <div className="hidden sm:block">
                                <h1 className="text-xl font-bold text-blue-900">Direction Générale</h1>
                                <p className="text-xs text-gray-600 dark:text-gray-400">des Impôts</p>
                            </div>
                        </motion.div>

                        {/* Menu desktop */}
                        <div className="hidden lg:flex items-center space-x-8">
                            {['Services', 'Déclarations', 'Paiements', 'Contact'].map((item) => (
                                <motion.a
                                    key={item}
                                    href={`#${item.toLowerCase()}`}
                                    className="text-gray-700 hover:text-blue-900 dark:text-gray-300 dark:hover:text-white font-medium transition-colors"
                                    whileHover={{ y: -2 }}
                                >
                                    {item}
                                </motion.a>
                            ))}
                            <motion.button 
                                onClick={toggleTheme}
                                whileHover={{ scale: 1.05 }} 
                                whileTap={{ scale: 0.95 }}
                                className="p-2 rounded-full bg-white/10 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                aria-label="Basculer le thème"
                            >
                                {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                            </motion.button>
                            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="relative group">
                                <Link
                                    href="/login"
                                    className="px-6 py-2.5 bg-blue-900 text-white rounded-lg font-medium shadow-lg hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 transition flex items-center gap-1"
                                >
                                    Connexion
                                    <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute -bottom-6 left-1/2 transform -translate-x-1/2 whitespace-nowrap bg-gray-800 text-white text-xs px-2 py-1 rounded-md">
                                        Accès à l'espace adminisatrateur
                                    </span>
                                </Link>
                            </motion.div>
                        </div>

                        {/* Menu mobile */}
                        <button
                            className="lg:hidden p-2 text-gray-700 dark:text-gray-200"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        >
                            {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
                        </button>
                    </div>
                </div>

                {/* Mobile menu dropdown */}
                {mobileMenuOpen && (
                    <motion.div
                        className="lg:hidden bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                    >
                        <div className="px-4 py-6 space-y-4">
                            {['Services', 'Déclarations', 'Paiements', 'Contact'].map((item) => (
                                <a
                                    key={item}
                                    href={`#${item.toLowerCase()}`}
                                    className="block text-gray-700 dark:text-gray-200 font-medium py-2"
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    {item}
                                </a>
                            ))}
                            <Link
                                href="/login"
                                className="block w-full text-center px-6 py-3 bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
                            >
                                Connexion
                            </Link>
                        </div>
                    </motion.div>
                )}
            </motion.nav>

            {/* Hero Section */}
            <motion.section
                className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 text-gray-900 dark:text-gray-100"
                style={{ opacity, scale }}
            >
                {/* Particules animées */}
                <div className="absolute inset-0 overflow-hidden">
                    {[...Array(8)].map((_, i) => (
                        <motion.div
                            key={i}
                            className="absolute rounded-full"
                            style={{
                                width: `${60 + i * 40}px`,
                                height: `${60 + i * 40}px`,
                                background: i % 2 === 0
                                    ? 'linear-gradient(135deg, rgba(30, 58, 138, 0.1), rgba(59, 130, 246, 0.05))'
                                    : 'linear-gradient(135deg, rgba(249, 115, 22, 0.1), rgba(251, 146, 60, 0.05))',
                                top: `${10 + (i * 12)}%`,
                                left: `${5 + (i * 11)}%`,
                            }}
                            animate={{
                                y: [0, -30, 0],
                                x: [0, 20, 0],
                                scale: [1, 1.1, 1],
                            }}
                            transition={{
                                repeat: Infinity,
                                duration: 8 + i,
                                ease: 'easeInOut',
                            }}
                        />
                    ))}
                </div>

                <div className="relative max-w-7xl mx-auto">
                    <div className="grid lg:grid-cols-2 gap-12 items-center text-gray-900 dark:text-gray-100">
                        {/* Contenu gauche */}
                        <motion.div
                            initial={{ opacity: 0, x: -60 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                            className="space-y-8"
                        >
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="inline-block px-4 py-2 bg-blue-100 text-blue-900 rounded-full text-sm font-medium"
                            >
                                ✨ Plateforme fiscale moderne
                            </motion.div>

                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-blue-900 dark:text-white leading-tight">
                                Simplifiez vos
                                <motion.span
                                    className="block bg-gradient-to-r from-blue-600 to-orange-500 bg-clip-text text-transparent"
                                    animate={{ backgroundPosition: ['0%', '100%', '0%'] }}
                                    transition={{ repeat: Infinity, duration: 5 }}
                                >
                                    démarches fiscales
                                </motion.span>
                            </h1>

                            <p className="text-lg text-gray-600 dark:text-gray-300 leading-relaxed">
                                La Direction Générale des Impôts vous accompagne avec des services numériques performants, 
                                sécurisés et accessibles 24h/24. Gérez vos déclarations, paiements et documents en toute simplicité.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-4">
                                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex flex-col items-center">
                                    <Link
                                        href="/app/login"
                                        className="group flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-900 to-blue-700 hover:from-blue-800 hover:to-blue-600 text-white rounded-xl font-semibold shadow-xl hover:shadow-2xl transition-all"
                                    >
                                        Commencer maintenant
                                        <ChevronRight className="group-hover:translate-x-1 transition-transform" size={20} />
                                    </Link>
                                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 text-center max-w-xs">
                                        Accédez à votre espace contribuable pour gérer vos déclarations et paiements
                                    </p>
                                </motion.div>
                                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                    <a
                                        href="#services"
                                        className="flex items-center justify-center gap-2 px-8 py-4 bg-white dark:bg-gray-800 text-blue-900 dark:text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all border-2 border-blue-100 dark:border-gray-700"
                                    >
                                        Découvrir nos services
                                    </a>
                                </motion.div>
                            </div>
                        </motion.div>

                        {/* Illustration droite */}
                        <motion.div
                            initial={{ opacity: 0, x: 60 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                            className="hidden lg:block relative"
                        >
                            <motion.div
                                className="relative bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 overflow-hidden"
                                whileHover={{ y: -10 }}
                                transition={{ duration: 0.3 }}
                            >
                                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-500/20 to-orange-500/20 rounded-full blur-3xl" />
                                
                                <div className="relative space-y-6">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-xl font-bold text-gray-800 dark:text-white">Tableau de bord</h3>
                                        <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-sm font-medium">
                                            En ligne
                                        </span>
                                    </div>

                                    <div className="space-y-4">
                                        {[{ icon: FileText, title: 'Déclaration fiscale', color: 'blue' },
                                          { icon: CreditCard, title: 'Paiements', color: 'green' },
                                          { icon: Shield, title: 'Sécurité', color: 'orange' }
                                        ].map((item, i) => {
                                            const Icon = item.icon;
                                            return (
                                                <motion.div
                                                    key={i}
                                                    className={`flex items-center gap-4 p-4 rounded-xl border-2 ${
                                                        activeService === i 
                                                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                                                            : 'border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50'
                                                    }`}
                                                    animate={{ scale: activeService === i ? 1.02 : 1 }}
                                                    transition={{ duration: 0.3 }}
                                                >
                                                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br from-${item.color}-500 to-${item.color}-600 flex items-center justify-center shadow-lg`}>
                                                        <Icon className="text-white" size={24} />
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="font-semibold text-gray-800 dark:text-white">{item.title}</div>
                                                    </div>
                                                    <ChevronRight className="text-gray-400 dark:text-gray-500" size={20} />
                                                </motion.div>
                                            );
                                        })}
                                    </div>

                                    <div className="pt-4">
                                        <div className="flex justify-between text-sm mb-2">
                                            <span className="text-gray-600 dark:text-gray-300">Conformité fiscale</span>
                                            <span className="font-semibold text-blue-900 dark:text-blue-400">95%</span>
                                        </div>
                                        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                            <motion.div
                                                className="h-full bg-gradient-to-r from-blue-500 to-orange-500"
                                                initial={{ width: 0 }}
                                                animate={{ width: '95%' }}
                                                transition={{ duration: 1.5, delay: 0.5 }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </motion.div>
                    </div>
                </div>
            </motion.section>

            {/* Services Section */}
            <section id="services" className="py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-blue-900 dark:text-white mb-4">
                            Nos services numériques
                        </h2>
                        <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                            Des solutions complètes pour gérer toutes vos obligations fiscales en ligne
                        </p>
                    </motion.div>

                    <motion.div
                        variants={staggerContainer}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8"
                    >
                        {[{ icon: FileText, title: 'Déclarations en ligne', description: 'Remplissez et soumettez vos déclarations fiscales directement depuis votre espace personnel.', color: 'from-blue-500 to-blue-600', features: ['Interface intuitive', 'Sauvegarde auto', 'Assistance en temps réel'] },
                          { icon: CreditCard, title: 'Paiements sécurisés', description: 'Réglez vos impôts en toute sécurité avec plusieurs moyens de paiement disponibles.', color: 'from-green-500 to-green-600', features: ['Multi-devises', 'Paiement fractionné', 'Reçus instantanés'] },
                          { icon: Users, title: 'Espace contribuable', description: 'Accédez à tous vos documents, historiques et notifications en un seul endroit.', color: 'from-purple-500 to-purple-600', features: ['Tableau de bord', 'Alertes personnalisées', 'Documents archivés'] },
                          { icon: Search, title: 'Consultation de dossier', description: 'Consultez l\'état de vos déclarations et suivez vos remboursements en temps réel.', color: 'from-orange-500 to-orange-600', features: ['Suivi en direct', 'Historique complet', 'Notifications'] },
                          { icon: Shield, title: 'Sécurité renforcée', description: 'Vos données sont protégées par des technologies de cryptage avancées.', color: 'from-red-500 to-red-600', features: ['Cryptage 256-bit', 'Double authentification', 'Conformité RGPD'] },
                          { icon: Zap, title: 'Support 24/7', description: 'Notre équipe est disponible pour répondre à toutes vos questions à tout moment.', color: 'from-yellow-500 to-yellow-600', features: ['Chat en direct', 'Base de connaissances', 'Assistance téléphonique'] }
                        ].map((service, i) => {
                            const Icon = service.icon;
                            return (
                                <motion.div
                                    key={i}
                                    variants={fadeInUp}
                                    whileHover={{ y: -10, scale: 1.02 }}
                                    className="group relative bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 dark:border-gray-700"
                                >
                                    <motion.div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${service.color} flex items-center justify-center shadow-lg mb-6 group-hover:scale-110 transition-transform`}>
                                        <Icon className="text-white" size={32} />
                                    </motion.div>
                                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-3">{service.title}</h3>
                                    <p className="text-gray-600 dark:text-gray-300 mb-4 leading-relaxed">{service.description}</p>
                                    <ul className="space-y-2">
                                        {service.features.map((feature, idx) => (
                                            <li key={idx} className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                                                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 dark:bg-blue-400" />
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>
                                    <motion.div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity" initial={{ x: -10 }} whileHover={{ x: 0 }}>
                                        <ChevronRight className="text-blue-600 dark:text-blue-400" size={24} />
                                    </motion.div>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                </div>
            </section>

            {/* Statistiques DGI en chiffres */}
            <motion.div className="max-w-6xl mx-auto px-6 py-16 dark:bg-gray-900" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ duration: 1 }}>
                <div className="bg-gradient-to-r from-blue-900 to-blue-700 rounded-3xl p-8 md:p-12 shadow-2xl">
                    <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-12">La DGI en chiffres</h2>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                        {[{ number: "500K+", label: "Contribuables", icon: "👥" },
                          { number: "98%", label: "Satisfaction", icon: "⭐" },
                          { number: "24/7", label: "Service disponible", icon: "🕐" },
                          { number: "15min", label: "Temps moyen", icon: "⚡" }
                        ].map((stat, i) => (
                            <motion.div key={i} className="text-center" initial={{ scale: 0 }} whileInView={{ scale: 1 }} transition={{ delay: i * 0.1, type: "spring" }}>
                                <div className="text-4xl mb-2">{stat.icon}</div>
                                <div className="text-3xl md:text-4xl font-bold text-orange-400 mb-2">{stat.number}</div>
                                <div className="text-white/90 text-sm md:text-base">{stat.label}</div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </motion.div>

            {/* Présentation DGI */}
            <motion.div className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-3 gap-8" initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}>
                {[
                    { title: "Qui sommes-nous ?", text: "La DGI est l'institution fiscale nationale, responsable de la collecte des impôts et de l'accompagnement des contribuables.", color: "text-blue-900 dark:text-blue-400", icon: "🏛️" },
                    { title: "Nos missions", text: "Assurer la fiscalité nationale, promouvoir la conformité, faciliter les déclarations et offrir des services numériques sécurisés.", color: "text-blue-900 dark:text-blue-400", icon: "🎯" },
                    { title: "Services accessibles", text: "Déclarations en ligne, consultations de documents fiscaux, assistance et support interactif pour toutes vos démarches.", color: "text-blue-900 dark:text-blue-400", icon: "💼" }
                ].map((section, i) => (
                    <motion.div key={i} className="relative p-8 bg-white dark:bg-gray-800 rounded-3xl shadow-xl hover:shadow-2xl transition transform hover:scale-105 cursor-pointer overflow-hidden group" initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.3, duration: 0.8 }}>
                        <div className="absolute top-0 right-0 w-24 h-24 bg-blue-100 dark:bg-blue-900/30 rounded-full -mr-12 -mt-12 group-hover:scale-150 transition-transform duration-500"></div>
                        <div className="relative z-10">
                            <div className="text-5xl mb-4">{section.icon}</div>
                            <h3 className={`text-2xl font-bold mb-4 ${section.color}`}>{section.title}</h3>
                            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{section.text}</p>
                        </div>
                    </motion.div>
                ))}
            </motion.div>

        </div>
    );
}
