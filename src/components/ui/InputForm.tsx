export interface InputFormProps {
    placeholder: string
    value?: string
    type?: string
    onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
}

export function InputForm({placeholder, value, type, onChange }: InputFormProps) {
    return (
        <div className="flex flex-col gap-1.5">
            <input 
                className={`py-2 px-3 rounded-lg`}
                type={type}
                placeholder={placeholder}
                value={value || ''}
                onChange={onChange}
            />
        </div>
    )
}