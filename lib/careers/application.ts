export interface CareerPosition {
    id: string;
    title: string;
    status: 'open' | 'closed';
    department: string;
    employmentType: string;
    experience: string;
    location: string;
    description: string;
    responsibilities: readonly string[];
    requirements: readonly string[];
    isTest?: boolean;
}

export function getOpenPositions(positions: readonly CareerPosition[]) {
    return positions.filter(position => position.status === 'open');
}

export const applicationSteps = ['Personal Information', 'Career Information', 'Application Documents', 'Review & Submit'] as const;
// Client-side selection limit only; Netlify and SMTP delivery remain blocked pending verification.
export const MAX_RESUME_BYTES = 10_000_000;
export const resumeTypes: Record<string, string> = {
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};
export const initialApplication = { fullName: '', email: '', phone: '', location: '', qualification: '', currentDesignation: '', linkedInProfile: '', portfolioLink: '', currentSalary: '', expectedSalary: '' };
export type ApplicationValues = typeof initialApplication;
export type ApplicationErrors = Partial<Record<keyof ApplicationValues | 'position' | 'resume' | 'consent', string>>;

export function resumeTypeError(file: Pick<File, 'name' | 'type' | 'size'>): string {
    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
    const expected = Object.hasOwn(resumeTypes, extension) ? resumeTypes[extension] : undefined;
    if (!expected || (file.type && file.type !== expected && file.type !== 'application/octet-stream')) return 'Choose a PDF, DOC, or DOCX resume.';
    if (file.size === 0) return 'Choose a file that is not empty.';
    return file.size > MAX_RESUME_BYTES ? 'Choose a resume no larger than 10 MB.' : '';
}

export function validateApplicationStep(step: number, values: ApplicationValues, position: string, resume: File | null, consent: boolean): ApplicationErrors {
    const errors: ApplicationErrors = {};
    if (step === 0 || step === 3) {
        for (const key of ['fullName', 'email', 'phone', 'location'] as const) {
            if (!values[key].trim()) errors[key] = 'Complete this required field.';
        }
        if (values.email && !/^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/.test(values.email.trim())) errors.email = 'Enter a valid email address.';
    }
    if (step === 1 || step === 3) {
        if (!position.trim()) errors.position = 'Enter the position you are applying for.';
        for (const key of ['linkedInProfile', 'portfolioLink'] as const) {
            const value = values[key].trim();
            if (!value) continue;
            try {
                const url = new URL(value);
                if (url.protocol !== 'http:' && url.protocol !== 'https:') errors[key] = 'Enter a valid HTTP or HTTPS URL.';
            } catch {
                errors[key] = 'Enter a valid HTTP or HTTPS URL.';
            }
        }
    }
    if (step === 2 || step === 3) errors.resume = resume ? resumeTypeError(resume) : 'Choose a PDF, DOC, or DOCX resume.';
    if (step === 3 && !consent) errors.consent = 'Confirm your consent before submitting.';
    if (!errors.resume) delete errors.resume;
    return errors;
}
