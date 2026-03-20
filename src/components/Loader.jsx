import { motion } from "framer-motion";
const Loader = ({progress})=>{
 return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-9999">
      
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-8 rounded-2xl shadow-2xl flex flex-col items-center gap-5 w-80"
      >
        {/* Spinner */}
        <div className="w-14 h-14 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>

        {/* Texto dinámico */}
        <p className="text-gray-700 font-medium">
          {progress < 30 && "Inicializando..."}
          {progress >= 30 && progress < 70 && "Cargando datos..."}
          {progress >= 70 && progress < 100 && "Procesando..."}
          {progress === 100 && "Completado"}
        </p>

        {/* Barra progreso */}
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <motion.div
            className="bg-blue-500 h-3"
            animate={{ width: `${progress}%` }}
            transition={{ ease: "easeOut", duration: 0.3 }}
          />
        </div>

        {/* % */}
        <span className="text-sm text-gray-500">
          {Math.floor(progress)}%
        </span>
      </motion.div>
    </div>
  );
}

export default Loader