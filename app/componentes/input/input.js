const InputField = ({ label, name, type = "text", value, onChange, placeholder }) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {/* Label com tom de cinza azulado escuro para leitura clara */}
        <label className="text-sm font-semibold text-slate-700 ml-1">
          {label}
        </label>
        
        <input
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="
            px-4 py-2.5 
            bg-white 
            border border-slate-300 
            rounded-lg 
            text-slate-800 
            placeholder:text-slate-400
            transition-all duration-200
            outline-none
            /* Efeito de foco com o azul que escolhemos */
            focus:border-blue-400 
            focus:ring-4 
            focus:ring-blue-100
            hover:border-slate-400
          "
        />
      </div>
    );
  };