
import { useEffect, useState } from 'react'

import {
    CalendarDays,
    Users,
    Stethoscope,
    LayoutDashboard,
    Settings,
    LogOut,
    Building2,
    Clock,
    UserRound,
} from 'lucide-react'

import { supabase } from '../../lib/supabaseClient'
import { PatientsPage } from '../patients/PatientsPage'

interface DashboardProps {
    userId: string
}

interface ClinicData {
    id: string
    name: string
    slug: string
}

interface UserProfile {
    full_name: string
}

type ActiveSection = 'dashboard' | 'patients'

export function DashboardPage({ userId }: DashboardProps) {
    const [clinic, setClinic] = useState<ClinicData | null>(null)
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [role, setRole] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [activeSection, setActiveSection] =
        useState<ActiveSection>('dashboard')

    useEffect(() => {
        async function loadDashboard() {
            setLoading(true)
            setError('')

            try {
                // Buscar perfil do usuário
                const { data: profileData, error: profileError } =
                    await supabase
                        .from('profiles')
                        .select('full_name')
                        .eq('id', userId)
                        .maybeSingle()

                if (profileError) throw profileError

                // Buscar vínculo do usuário com a clínica
                const { data: membership, error: membershipError } =
                    await supabase
                        .from('clinic_memberships')
                        .select('clinic_id, role')
                        .eq('user_id', userId)
                        .maybeSingle()

                if (membershipError) throw membershipError

                if (!membership) {
                    throw new Error(
                        'Seu usuário ainda não está vinculado a uma clínica.'
                    )
                }

                // Buscar dados da clínica
                const { data: clinicData, error: clinicError } =
                    await supabase
                        .from('clinics')
                        .select('id, name, slug')
                        .eq('id', membership.clinic_id)
                        .maybeSingle()

                if (clinicError) throw clinicError

                if (!clinicData) {
                    throw new Error(
                        'Não foi possível localizar sua clínica.'
                    )
                }

                setProfile(profileData)
                setClinic(clinicData)
                setRole(membership.role)

            } catch (err) {
                const message =
                    err instanceof Error
                        ? err.message
                        : 'Erro ao carregar o painel.'

                setError(message)

            } finally {
                setLoading(false)
            }
        }

        loadDashboard()
    }, [userId])

    // Sair do sistema
    async function handleLogout() {
        const { error } = await supabase.auth.signOut()

        if (error) {
            setError('Não foi possível sair do sistema.')
        }
    }

    // Carregamento inicial
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-100">
                <p className="text-slate-600">
                    Carregando informações da clínica...
                </p>
            </div>
        )
    }

    // Tratamento de erros
    if (error || !clinic) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
                <div className="bg-white p-8 rounded-xl shadow max-w-md w-full">

                    <h2 className="text-xl font-bold text-red-600">
                        Não foi possível abrir o painel
                    </h2>

                    <p className="mt-3 text-slate-600">
                        {error || 'Clínica não encontrada.'}
                    </p>

                    <button
                        onClick={handleLogout}
                        className="mt-6 bg-blue-700 text-white px-5 py-3 rounded-lg hover:bg-blue-800"
                    >
                        Sair do sistema
                    </button>

                </div>
            </div>
        )
    }

    const userName = profile?.full_name || 'Usuário'

    const roleName =
        role === 'clinic_admin'
            ? 'Administrador'
            : role === 'receptionist'
                ? 'Recepcionista'
                : 'Profissional'

    return (
        <div className="min-h-screen bg-slate-100 flex">

            {/* MENU LATERAL */}
            <aside className="w-64 shrink-0 bg-slate-950 text-white flex flex-col">

                {/* IDENTIDADE DO PRODUTO */}
                <div className="p-6 border-b border-slate-800">

                    <h1 className="text-2xl font-bold">
                        HAP Clinic
                    </h1>

                    <p className="text-slate-400 text-sm mt-1">
                        Gestão inteligente
                    </p>

                </div>

                {/* NAVEGAÇÃO */}
                <nav className="flex-1 p-4 space-y-2">

                    <button
                        onClick={() => setActiveSection('dashboard')}
                        className={`flex items-center gap-3 w-full p-3 rounded-lg transition ${activeSection === 'dashboard'
                                ? 'bg-blue-700 text-white'
                                : 'text-slate-300 hover:bg-slate-800'
                            }`}
                    >
                        <LayoutDashboard size={20} />
                        Dashboard
                    </button>

                    <div className="flex items-center gap-3 p-3 text-slate-300 rounded-lg">
                        <CalendarDays size={20} />
                        Agendamentos
                    </div>

                    <button
                        onClick={() => setActiveSection('patients')}
                        className={`flex items-center gap-3 w-full p-3 rounded-lg transition ${activeSection === 'patients'
                                ? 'bg-blue-700 text-white'
                                : 'text-slate-300 hover:bg-slate-800'
                            }`}
                    >
                        <Users size={20} />
                        Pacientes
                    </button>

                    <div className="flex items-center gap-3 p-3 text-slate-300 rounded-lg">
                        <Stethoscope size={20} />
                        Profissionais
                    </div>

                    <div className="flex items-center gap-3 p-3 text-slate-300 rounded-lg">
                        <Settings size={20} />
                        Configurações
                    </div>

                </nav>

                {/* ASSINATURA HAP MAIS SOLUÇÕES */}
                <div className="px-4 py-4 border-t border-slate-800">

                    <p className="text-xs text-slate-400 text-center">
                        Desenvolvido por
                    </p>

                    <p className="text-sm font-semibold text-white text-center mt-1">
                        HAP Mais Soluções
                    </p>

                </div>

                {/* SAIR DO SISTEMA */}
                <div className="p-4 border-t border-slate-800">

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 text-slate-300 hover:text-white w-full p-3"
                    >
                        <LogOut size={20} />
                        Sair do sistema
                    </button>

                </div>

            </aside>

            {/* CONTEÚDO PRINCIPAL */}
            <main className="flex-1 min-w-0 p-6 md:p-8">

                {/* CABEÇALHO */}
                <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">

                    <div>

                        <h2 className="text-2xl font-bold text-slate-800">
                            {activeSection === 'dashboard'
                                ? 'Dashboard'
                                : 'Pacientes'}
                        </h2>

                        <p className="text-slate-500 mt-1">
                            {activeSection === 'dashboard'
                                ? 'Bem-vindo ao painel administrativo.'
                                : 'Gerencie os pacientes cadastrados na clínica.'}
                        </p>

                    </div>

                    {/* USUÁRIO LOGADO */}
                    <div className="flex items-center gap-3 bg-white rounded-xl p-3 shadow-sm">

                        <UserRound className="text-blue-700" />

                        <div>

                            <p className="font-semibold text-slate-800 text-sm">
                                {userName}
                            </p>

                            <p className="text-xs text-slate-500">
                                {roleName}
                            </p>

                        </div>

                    </div>

                </header>

                {/* DASHBOARD */}
                {activeSection === 'dashboard' && (
                    <>

                        {/* IDENTIFICAÇÃO DA CLÍNICA */}
                        <section className="bg-white rounded-xl p-6 shadow-sm mb-8 flex items-center gap-4">

                            <div className="bg-blue-100 p-4 rounded-xl">
                                <Building2
                                    className="text-blue-700"
                                    size={28}
                                />
                            </div>

                            <div>

                                <p className="text-sm text-slate-500">
                                    Clínica selecionada
                                </p>

                                <h3 className="text-xl font-bold text-slate-800">
                                    {clinic.name}
                                </h3>

                                <p className="text-xs text-slate-400">
                                    Identificador: {clinic.slug}
                                </p>

                            </div>

                        </section>

                        {/* INDICADORES */}
                        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

                            {[
                                {
                                    title: 'Agendamentos hoje',
                                    value: '—',
                                    icon: CalendarDays,
                                },
                                {
                                    title: 'Total de pacientes',
                                    value: '—',
                                    icon: Users,
                                },
                                {
                                    title: 'Profissionais',
                                    value: '—',
                                    icon: Stethoscope,
                                },
                                {
                                    title: 'Próximos atendimentos',
                                    value: '—',
                                    icon: Clock,
                                },
                            ].map((item) => {

                                const Icon = item.icon

                                return (
                                    <div
                                        key={item.title}
                                        className="bg-white p-6 rounded-xl shadow-sm"
                                    >

                                        <div className="flex justify-between items-center">

                                            <p className="text-slate-500 text-sm">
                                                {item.title}
                                            </p>

                                            <Icon
                                                className="text-blue-700"
                                                size={24}
                                            />

                                        </div>

                                        <h3 className="text-3xl font-bold text-slate-800 mt-4">
                                            {item.value}
                                        </h3>

                                    </div>
                                )
                            })}

                        </section>

                        {/* AGENDA */}
                        <section className="bg-white rounded-xl shadow-sm mt-8 p-6">

                            <h3 className="text-lg font-bold text-slate-800">
                                Agenda de atendimentos
                            </h3>

                            <div className="text-center py-12">

                                <CalendarDays
                                    size={42}
                                    className="mx-auto text-slate-300"
                                />

                                <p className="mt-4 text-slate-600 font-medium">
                                    Sua agenda aparecerá aqui.
                                </p>

                                <p className="text-sm text-slate-400 mt-1">
                                    Estamos preparando o módulo de agendamentos.
                                </p>

                            </div>

                        </section>

                    </>
                )}

                {/* MÓDULO DE PACIENTES */}
                {activeSection === 'patients' && (
                    <PatientsPage clinicId={clinic.id} 
                        canDelete={role === 'clinic_admin'}
                    />
                )}

                {/* RODAPÉ */}
                <footer className="text-center text-xs text-slate-400 mt-10">
                    HAP Clinic © 2026 · Desenvolvido por HAP Mais Soluções
                </footer>

            </main>

        </div>
    )
}
