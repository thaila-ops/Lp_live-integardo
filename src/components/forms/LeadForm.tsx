
import { useRef, useState } from 'react';
import { API_URL } from '../../config/api';

type FormData = {
    nome: string;
    email: string;
    whatsapp: string;
    graduacao: string;
    consentimento: boolean;
};

type FieldErrors = Partial<Record<keyof FormData, string>>;

const initialForm: FormData = {
    nome: '',
    email: '',
    whatsapp: '',
    graduacao: '',
    consentimento: false
};

function normalizePhone(value: string): string {
    let digits = value.replace(/\D/g, '');

    if (
        digits.startsWith('55') &&
        (digits.length === 12 || digits.length === 13)
    ) {
        digits = digits.slice(2);
    }

    return digits;
}

function formatPhone(value: string): string {
    const digits = normalizePhone(value);

    if (!digits) return '';
    if (digits.length <= 2) return `(${digits}`;

    if (digits.length <= 6) {
        return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    }

    const separator = digits.length === 11 ? 7 : 6;

    return `(${digits.slice(0, 2)}) ${digits.slice(2, separator)}-${digits.slice(separator)}`;
}

function validateEmail(value: string): boolean {
    const email = value.trim();

    return email.length <= 254 &&
        /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,63}$/.test(email);
}

function validatePhone(value: string): boolean {
    return /^[1-9][0-9](9[0-9]{8}|[2-5][0-9]{7})$/
        .test(normalizePhone(value));
}

function validateField(
    name: keyof FormData,
    data: FormData
): string {

    switch (name) {
        case 'nome':
            return data.nome.trim().length >= 3 &&
                data.nome.trim().length <= 150
                ? ''
                : 'Informe seu nome completo.';

        case 'email':
            return validateEmail(data.email)
                ? ''
                : 'Informe um e-mail válido.';

        case 'whatsapp':
            return validatePhone(data.whatsapp)
                ? ''
                : 'Informe um telefone válido com DDD.';

        case 'graduacao':
            return ['Sim', 'Não', 'Graduando'].includes(data.graduacao)
                ? ''
                : 'Selecione sua situação acadêmica.';

        case 'consentimento':
            return data.consentimento
                ? ''
                : 'É necessário autorizar o contato.';
    }
}

function LeadForm({ id = 'inscricao' }: { id?: string }) {

    const [form, setForm] = useState<FormData>(initialForm);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [enviando, setEnviando] = useState(false);

    const submitLock = useRef(false);

    const [feedback, setFeedback] = useState<{
        type: 'success' | 'error' | 'warning';
        text: string;
    } | null>(null);

    function handleChange(
        event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) {
        const { name, value, type } = event.target;

        const field = name as keyof FormData;

        let nextValue: string | boolean = value;

        if (type === 'checkbox') {
            nextValue = (event.target as HTMLInputElement).checked;
        }

        if (field === 'whatsapp') {
            const digits = normalizePhone(value);

            if (digits.length > 11) return;

            nextValue = formatPhone(digits);
        }

        setForm((current) => ({
            ...current,
            [field]: nextValue
        }));

        setErrors((current) => ({
            ...current,
            [field]: ''
        }));

        setFeedback(null);
    }

    function handleBlur(field: keyof FormData) {
        setErrors((current) => ({
            ...current,
            [field]: validateField(field, form)
        }));
    }

    async function handleSubmit(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (submitLock.current) return;

        setFeedback(null);

        const newErrors: FieldErrors = {};

        (Object.keys(form) as Array<keyof FormData>)
            .forEach((field) => {
                const error = validateField(field, form);

                if (error) {
                    newErrors[field] = error;
                }
            });

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) {
            return;
        }

        submitLock.current = true;
        setEnviando(true);

        try {
            const query = new URLSearchParams(
                window.location.search
            );

            const utm = Object.fromEntries(
                [
                    'utm_source',
                    'utm_medium',
                    'utm_campaign',
                    'utm_content',
                    'utm_term'
                ].map((key) => [key, query.get(key) || ''])
            );

            const response = await fetch(
    `${API_URL}/contatos`,
                {
                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json'
                    },

                    credentials: 'omit',
                    cache: 'no-store',

                    body: JSON.stringify({
                        ...form,
                        nome: form.nome.trim(),
                        email: form.email.trim().toLowerCase(),
                        whatsapp: normalizePhone(form.whatsapp),
                        cursoSlug: 'live-enfermagem-urgencia-2027',
                        pagina: window.location.origin +
                            window.location.pathname,
                        ...utm
                    })
                }
            );

            const result = await response.json();

            if (
                response.status === 409 &&
                result.code === 'DUPLICATE_LEAD'
            ) {
                setFeedback({
                    type: 'warning',
                    text: 'Já existe uma inscrição para esta live com os dados informados. Caso precise de ajuda, entre em contato com nossa equipe.'
                });

                return;
            }

            if (!response.ok || result.success !== true) {
                throw new Error(
                    result.error ||
                    'Não foi possível concluir sua inscrição.'
                );
            }

            setForm(initialForm);
            setErrors({});

            setFeedback({
                type: 'success',
                text: 'Inscrição realizada com sucesso! Esperamos você na live.'
            });

        } catch (error) {
            setFeedback({
                type: 'error',

                text: error instanceof Error
                    ? error.message
                    : 'Não foi possível enviar seus dados. Tente novamente.'
            });

        } finally {
            submitLock.current = false;
            setEnviando(false);
        }
    }

    function fieldClass(field: keyof FormData) {
        return `mt-1.5 w-full rounded-lg border px-4 py-3
            text-sm font-normal outline-none transition
            focus:ring-2 ${
                errors[field]
                    ? 'border-red-400 focus:ring-red-100'
                    : 'border-gray-300 focus:border-integrado-vibrant focus:ring-integrado-vibrant/20'
            }`;
    }

    function fieldError(field: keyof FormData) {
        if (!errors[field]) return null;

        return (
            <span
                id={`${id}-${field}-error`}
                className="mt-1.5 block text-xs font-medium text-red-600"
            >
                {errors[field]}
            </span>
        );
    }

    return (
        <div
            id={id}
            className="scroll-mt-24 rounded-2xl border border-integrado-lilac-light/70 bg-white p-6 text-integrado-dark shadow-2xl sm:p-8"
        >

            <span className="text-xs font-extrabold uppercase tracking-[.16em] text-integrado-vibrant">
                Inscrição gratuita
            </span>

            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                Quero participar da live
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-gray-600">
                Deixe seus dados para registrar seu interesse na pós-graduação e na oferta especial de 2027.
            </p>

            <form
                onSubmit={handleSubmit}
                noValidate
                className="mt-6 space-y-4"
            >

                <label className="block text-sm font-semibold">

                    Nome completo *

                    <input
                        name="nome"
                        autoComplete="name"
                        required
                        maxLength={150}
                        value={form.nome}
                        onChange={handleChange}
                        onBlur={() => handleBlur('nome')}
                        placeholder="Seu nome e sobrenome"
                        aria-invalid={Boolean(errors.nome)}
                        aria-describedby={errors.nome ? `${id}-nome-error` : undefined}
                        className={fieldClass('nome')}
                    />

                    {fieldError('nome')}

                </label>

                <label className="block text-sm font-semibold">

                    E-mail *

                    <input
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        autoCapitalize="none"
                        spellCheck={false}
                        required
                        maxLength={254}
                        value={form.email}
                        onChange={handleChange}
                        onBlur={() => handleBlur('email')}
                        placeholder="seuemail@exemplo.com"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? `${id}-email-error` : undefined}
                        className={fieldClass('email')}
                    />

                    {fieldError('email')}

                </label>

                <label className="block text-sm font-semibold">

                    WhatsApp *

                    <div className="relative">

                        <span className="absolute left-3 top-[22px] text-sm font-normal text-gray-500">
                            +55
                        </span>

                        <input
                            name="whatsapp"
                            type="tel"
                            inputMode="numeric"
                            autoComplete="tel-national"
                            required
                            value={form.whatsapp}
                            onChange={handleChange}
                            onBlur={() => handleBlur('whatsapp')}
                            placeholder="(44) 99999-9999"
                            aria-invalid={Boolean(errors.whatsapp)}
                            aria-describedby={errors.whatsapp ? `${id}-whatsapp-error` : `${id}-whatsapp-help`}
                            className={`${fieldClass('whatsapp')} pl-12`}
                        />

                    </div>

                    <span
                        id={`${id}-whatsapp-help`}
                        className="mt-1 block text-xs font-normal text-gray-500"
                    >
                        Informe seu número com DDD.
                    </span>

                    {fieldError('whatsapp')}

                </label>

                <label className="block text-sm font-semibold">

                    Qual sua situação em relação à graduação em Enfermagem? *

                    <select
                        name="graduacao"
                        required
                        value={form.graduacao}
                        onChange={handleChange}
                        onBlur={() => handleBlur('graduacao')}
                        aria-invalid={Boolean(errors.graduacao)}
                        aria-describedby={errors.graduacao ? `${id}-graduacao-error` : undefined}
                        className={`${fieldClass('graduacao')} bg-white`}
                    >

                        <option value="">
                            Selecione uma opção
                        </option>

                        <option value="Sim">
                            Já sou graduado(a) em Enfermagem
                        </option>

                        <option value="Graduando">
                            Estou cursando Enfermagem
                        </option>

                        <option value="Não">
                            Ainda não sou graduado(a) em Enfermagem
                        </option>

                    </select>

                    {fieldError('graduacao')}

                </label>

                <div>

                    <label className="flex items-start gap-3 text-xs leading-relaxed text-gray-600">

                        <input
                            type="checkbox"
                            name="consentimento"
                            required
                            checked={form.consentimento}
                            onChange={handleChange}
                            aria-invalid={Boolean(errors.consentimento)}
                            aria-describedby={errors.consentimento ? `${id}-consentimento-error` : undefined}
                            className="mt-1 accent-integrado-primary"
                        />

                        <span>
                            Autorizo o Centro Universitário Integrado a entrar em contato por e-mail e WhatsApp sobre a live e a pós-graduação. Posso cancelar a qualquer momento.
                        </span>

                    </label>

                    {fieldError('consentimento')}

                </div>

                <button
                    type="submit"
                    disabled={enviando}
                    className="shimmer-button button-interactive w-full rounded-lg bg-integrado-primary px-5 py-4 font-bold text-white transition hover:bg-integrado-vibrant disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {enviando
                        ? 'Enviando inscrição…'
                        : 'Reservar minha participação'}
                </button>

                <p className="text-center text-xs leading-relaxed text-gray-500">

                    Seus dados serão tratados conforme a{' '}

                    <a
                        href="https://www.grupointegrado.br/politicas-de-privacidade"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold underline hover:text-integrado-primary"
                    >
                        Política de Privacidade
                    </a>.

                </p>

                {feedback && (

                    <div
                        role={feedback.type === 'error' ? 'alert' : 'status'}
                        aria-live="polite"
                        className={`rounded-lg border p-4 text-sm leading-relaxed ${
                            feedback.type === 'success'
                                ? 'border-green-200 bg-green-50 text-green-800'
                                : feedback.type === 'warning'
                                    ? 'border-amber-200 bg-amber-50 text-amber-800'
                                    : 'border-red-200 bg-red-50 text-red-800'
                        }`}
                    >

                        <strong className="mb-1 block">

                            {feedback.type === 'success'
                                ? 'Tudo pronto!'
                                : feedback.type === 'warning'
                                    ? 'Inscrição existente'
                                    : 'Atenção'}

                        </strong>

                        {feedback.text}

                    </div>

                )}

            </form>

        </div>
    );
}

export default LeadForm;
