
import { useEffect, useMemo, useState, type FormEvent } from 'react'

import {
    Search,
    UserPlus,
    Users,
    Phone,
    Mail,
    CalendarDays,
    Loader2,
    AlertCircle,
    RefreshCw,
    X,
    Save,
    UserRound,
    Pencil,
    Trash2,
} from 'lucide-react'

import { supabase } from '../../lib/supabaseClient'

interface PatientsPageProps {
    clinicId: string
    canDelete: boolean
}

interface Patient {
    id: string
    full_name: string
    phone: string | null
    email: string | null
    birth_date: string | null
    created_at: string
}

interface PatientForm {
    full_name: string
    phone: string
    email: string
    birth_date: string
}

const initialForm: PatientForm = {
    full_name: '',
    phone: '',
    email: '',
    birth_date: '',
}

export function PatientsPage({
    clinicId,
    canDelete,
}: PatientsPageProps) {
    const [patients, setPatients] = useState<Patient[]>([])
    const [search, setSearch] = useState('')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [reload, setReload] = useState(0)

    const [modalOpen, setModalOpen] = useState(false)
    const [editingPatient, setEditingPatient] =
        useState<Patient | null>(null)

    const [form, setForm] = useState<PatientForm>(initialForm)

    // CARREGAR PACIENTES
    useEffect(() => {
        let active = true

        async function loadPatients() {
            setLoading(true)
            setError('')

            try {
                const { data, error } = await supabase
                    .from('patients')
                    .select(
                        'id, full_name, phone, email, birth_date, created_at'
                    )
                    .eq('clinic_id', clinicId)
                    .order('created_at', { ascending: false })

                if (error) throw error

                if (active) {
                    setPatients(data ?? [])
                }

            } catch (err) {
                if (active) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'Não foi possível carregar os pacientes.'
                    )
                }

            } finally {
                if (active) setLoading(false)
            }
        }

        loadPatients()

        return () => {
            active = false
        }
    }, [clinicId, reload])

    // PESQUISAR PACIENTES
    const filteredPatients = useMemo(() => {
        const term = search.trim().toLowerCase()

        if (!term) return patients

        return patients.filter((patient) =>
            [
                patient.full_name,
                patient.phone,
                patient.email,
            ].some((value) => value?.toLowerCase().includes(term))
        )
    }, [patients, search])

    // ALTERAR CAMPOS
    function handleChange(field: keyof PatientForm, value: string) {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }))
    }

    // ABRIR CADASTRO
    function openCreateModal() {
        setEditingPatient(null)
        setForm(initialForm)
        setError('')
        setModalOpen(true)
    }

    // ABRIR EDIÇÃO
    function openEditModal(patient: Patient) {
        setEditingPatient(patient)

        setForm({
            full_name: patient.full_name,
            phone: patient.phone || '',
            email: patient.email || '',
            birth_date: patient.birth_date || '',
        })

        setError('')
        setSuccess('')
        setModalOpen(true)
    }

    // FECHAR MODAL
    function closeModal() {
        if (saving) return

        setModalOpen(false)
        setEditingPatient(null)
        setForm(initialForm)
        setError('')
    }

    // VALIDAR FORMULÁRIO
    function validateForm() {
        const name = form.full_name.trim()
        const email = form.email.trim()

        if (!name) {
            return 'Informe o nome completo do paciente.'
        }

        if (name.length < 3) {
            return 'O nome precisa ter pelo menos 3 caracteres.'
        }

        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return 'Informe um endereço de e-mail válido.'
        }

        if (form.birth_date) {
            const birthDate = new Date(`${form.birth_date}T12:00:00`)

            if (
                Number.isNaN(birthDate.getTime()) ||
                birthDate > new Date()
            ) {
                return 'Informe uma data de nascimento válida.'
            }
        }

        return ''
    }

    // CADASTRAR OU ATUALIZAR
    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()

        setError('')
        setSuccess('')

        const validationError = validateForm()

        if (validationError) {
            setError(validationError)
            return
        }

        setSaving(true)

        const patientData = {
            full_name: form.full_name.trim(),
            phone: form.phone.trim() || null,
            email: form.email.trim().toLowerCase() || null,
            birth_date: form.birth_date || null,
        }

        try {
            if (editingPatient) {
                const { data, error } = await supabase
                    .from('patients')
                    .update(patientData)
                    .eq('id', editingPatient.id)
                    .eq('clinic_id', clinicId)
                    .select('id')

                if (error) throw error

                if (!data || data.length === 0) {
                    throw new Error(
                        'Paciente não atualizado. Verifique suas permissões.'
                    )
                }

                setSuccess('Paciente atualizado com sucesso!')

            } else {
                const { error } = await supabase
                    .from('patients')
                    .insert({
                        clinic_id: clinicId,
                        ...patientData,
                    })

                if (error) throw error

                setSuccess('Paciente cadastrado com sucesso!')
            }

            setModalOpen(false)
            setEditingPatient(null)
            setForm(initialForm)
            setSearch('')
            setReload((value) => value + 1)

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Não foi possível salvar o paciente.'
            )

        } finally {
            setSaving(false)
        }
    }

    // EXCLUIR PACIENTE
    async function handleDelete(patient: Patient) {
        if (!canDelete) {
            setError('Você não possui permissão para excluir pacientes.')
            return
        }

        const confirmed = window.confirm(
            `Tem certeza que deseja excluir o paciente ${patient.full_name}?\n\nEssa operação não poderá ser desfeita.`
        )

        if (!confirmed) return

        setError('')
        setSuccess('')

        try {
            const { data, error } = await supabase
                .from('patients')
                .delete()
                .eq('id', patient.id)
                .eq('clinic_id', clinicId)
                .select('id')

            if (error) throw error

            if (!data || data.length === 0) {
                throw new Error(
                    'Não foi possível excluir o paciente. Verifique suas permissões.'
                )
            }

            setPatients((previous) =>
                previous.filter((item) => item.id !== patient.id)
            )

            setSuccess('Paciente excluído com sucesso!')

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'Não foi possível excluir o paciente.'
            )
        }
    }

    // FORMATAR DATA
    function formatDate(date: string | null) {
        if (!date) return 'Não informado'

        return new Date(`${date}T12:00:00`).toLocaleDateString('pt-BR')
    }

    return (
        <div className="space-y-6">

            {/* CABEÇALHO */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">

                <div>
                    <h2 className="text-2xl font-bold text-slate-800">
                        Gestão de pacientes
                    </h2>

                    <p className="text-slate-500 mt-1">
                        Consulte e gerencie os pacientes da clínica.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreateModal}
                    className="flex items-center justify-center gap-2 bg-blue-700 text-white px-5 py-3 rounded-lg hover:bg-blue-800 transition"
                >
                    <UserPlus size={19} />
                    Novo paciente
                </button>

            </div>

            {/* MENSAGENS */}
            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 rounded-lg p-4 flex items-center justify-between">
                    <span>{success}</span>

                    <button onClick={() => setSuccess('')}>
                        <X size={18} />
                    </button>
                </div>
            )}

            {error && !modalOpen && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 flex items-center justify-between gap-3">
                    <span>{error}</span>

                    <button onClick={() => setError('')}>
                        <X size={18} />
                    </button>
                </div>
            )}

            {/* CONTADOR */}
            <div className="bg-white rounded-xl p-5 shadow-sm flex items-center gap-4">

                <div className="bg-blue-100 p-3 rounded-xl">
                    <Users className="text-blue-700" size={26} />
                </div>

                <div>
                    <p className="text-sm text-slate-500">
                        Total de pacientes
                    </p>

                    <h3 className="text-2xl font-bold text-slate-800">
                        {loading ? '...' : patients.length}
                    </h3>
                </div>

            </div>

            {/* PESQUISA */}
            <div className="bg-white rounded-xl p-4 shadow-sm">

                <div className="relative">

                    <Search
                        size={20}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                        type="text"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Pesquisar por nome, telefone ou e-mail..."
                        className="w-full border border-slate-200 rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    />

                </div>

            </div>

            {/* LISTAGEM */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">

                <div className="p-5 border-b border-slate-100 flex items-center justify-between">

                    <div>
                        <h3 className="font-semibold text-slate-800">
                            Lista de pacientes
                        </h3>

                        <p className="text-xs text-slate-400 mt-1">
                            {filteredPatients.length} registro(s) encontrado(s)
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setReload((value) => value + 1)}
                        disabled={loading}
                        title="Atualizar lista"
                        className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
                    >
                        <RefreshCw
                            size={18}
                            className={loading ? 'animate-spin' : ''}
                        />
                    </button>

                </div>

                {loading && (
                    <div className="flex justify-center items-center py-16 gap-3 text-slate-500">
                        <Loader2 className="animate-spin" />
                        Carregando pacientes...
                    </div>
                )}

                {!loading && error && patients.length === 0 && (
                    <div className="p-8 text-center">
                        <AlertCircle className="mx-auto text-red-500 mb-3" size={32} />

                        <p className="text-red-600 font-medium">
                            Não foi possível carregar os pacientes.
                        </p>

                        <button
                            onClick={() => setReload((value) => value + 1)}
                            className="mt-4 bg-blue-700 text-white px-5 py-2 rounded-lg"
                        >
                            Tentar novamente
                        </button>
                    </div>
                )}

                {!loading && !error && filteredPatients.length === 0 && (
                    <div className="text-center py-16 px-4">
                        <Users size={42} className="mx-auto text-slate-300" />

                        <p className="mt-4 font-medium text-slate-700">
                            {search
                                ? 'Nenhum paciente encontrado.'
                                : 'Nenhum paciente cadastrado.'}
                        </p>

                        <p className="text-sm text-slate-400 mt-2">
                            {search
                                ? 'Tente utilizar outros termos.'
                                : 'Clique em Novo paciente para começar.'}
                        </p>
                    </div>
                )}

                {!loading && filteredPatients.length > 0 && (
                    <div className="overflow-x-auto">

                        <table className="w-full text-left">

                            <thead className="bg-slate-50 text-slate-500 text-sm">
                                <tr>
                                    <th className="p-4 font-medium">Paciente</th>
                                    <th className="p-4 font-medium">Telefone</th>
                                    <th className="p-4 font-medium">E-mail</th>
                                    <th className="p-4 font-medium">Nascimento</th>
                                    <th className="p-4 font-medium text-center">Ações</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredPatients.map((patient) => (
                                    <tr
                                        key={patient.id}
                                        className="border-t border-slate-100 hover:bg-slate-50 transition"
                                    >
                                        <td className="p-4 font-medium text-slate-800">
                                            {patient.full_name}
                                        </td>

                                        <td className="p-4 text-sm text-slate-600">
                                            <span className="flex items-center gap-2">
                                                <Phone size={15} />
                                                {patient.phone || 'Não informado'}
                                            </span>
                                        </td>

                                        <td className="p-4 text-sm text-slate-600">
                                            <span className="flex items-center gap-2">
                                                <Mail size={15} />
                                                {patient.email || 'Não informado'}
                                            </span>
                                        </td>

                                        <td className="p-4 text-sm text-slate-600">
                                            <span className="flex items-center gap-2">
                                                <CalendarDays size={15} />
                                                {formatDate(patient.birth_date)}
                                            </span>
                                        </td>

                                        <td className="p-4">
                                            <div className="flex items-center justify-center gap-2">

                                                <button
                                                    type="button"
                                                    onClick={() => openEditModal(patient)}
                                                    title="Editar paciente"
                                                    className="p-2 text-blue-700 hover:bg-blue-50 rounded-lg"
                                                >
                                                    <Pencil size={18} />
                                                </button>

                                                {canDelete && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(patient)}
                                                        title="Excluir paciente"
                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                )}

                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>

                        </table>

                    </div>
                )}

            </div>

            {/* MODAL DE CADASTRO E EDIÇÃO */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">

                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">

                        <div className="flex items-center justify-between p-6 border-b border-slate-100">

                            <div className="flex items-center gap-3">

                                <div className="bg-blue-100 p-3 rounded-xl">
                                    <UserRound className="text-blue-700" size={24} />
                                </div>

                                <div>
                                    <h3 className="text-xl font-bold text-slate-800">
                                        {editingPatient
                                            ? 'Editar paciente'
                                            : 'Novo paciente'}
                                    </h3>

                                    <p className="text-sm text-slate-500">
                                        Preencha os dados abaixo.
                                    </p>
                                </div>

                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                                className="text-slate-400 hover:text-slate-700"
                            >
                                <X size={22} />
                            </button>

                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-5">

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Nome completo *
                                </label>

                                <input
                                    type="text"
                                    required
                                    minLength={3}
                                    maxLength={150}
                                    value={form.full_name}
                                    onChange={(event) =>
                                        handleChange('full_name', event.target.value)
                                    }
                                    placeholder="Digite o nome completo"
                                    className="w-full border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Telefone
                                </label>

                                <input
                                    type="tel"
                                    maxLength={20}
                                    value={form.phone}
                                    onChange={(event) =>
                                        handleChange('phone', event.target.value)
                                    }
                                    placeholder="(00) 00000-0000"
                                    className="w-full border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    E-mail
                                </label>

                                <input
                                    type="email"
                                    maxLength={254}
                                    value={form.email}
                                    onChange={(event) =>
                                        handleChange('email', event.target.value)
                                    }
                                    placeholder="paciente@email.com"
                                    className="w-full border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    Data de nascimento
                                </label>

                                <input
                                    type="date"
                                    max={new Date().toLocaleDateString('en-CA')}
                                    value={form.birth_date}
                                    onChange={(event) =>
                                        handleChange('birth_date', event.target.value)
                                    }
                                    className="w-full border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            {error && modalOpen && (
                                <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm flex items-start gap-2">
                                    <AlertCircle size={18} className="shrink-0 mt-0.5" />
                                    <span>{error}</span>
                                </div>
                            )}

                            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-3 border-t border-slate-100">

                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="px-5 py-3 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-blue-700 text-white hover:bg-blue-800 disabled:opacity-60"
                                >
                                    {saving ? (
                                        <>
                                            <Loader2 size={18} className="animate-spin" />
                                            Salvando...
                                        </>
                                    ) : (
                                        <>
                                            <Save size={18} />
                                            {editingPatient
                                                ? 'Salvar alterações'
                                                : 'Cadastrar paciente'}
                                        </>
                                    )}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

        </div>
    )
}
