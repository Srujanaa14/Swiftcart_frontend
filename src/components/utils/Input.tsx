type InputProps = {
  label: string;
  placeholder?: string;
  value?: string | number;
  name?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function Input({ label, placeholder, value, name, onChange }: InputProps) {
  return (
    <div className="flex flex-col gap-1 w-full">
      <label className="text-xs font-medium text-gray-500 uppercase">
        {label}
      </label>
      <input
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black"
      />
    </div>
  );
}