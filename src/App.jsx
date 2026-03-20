import { useState, useRef } from 'react'
import Map from './components/Map.jsx'
import Loader from './components/Loader.jsx'
import tiposOSM from './tipoOSM.json'

function App() {
  let attempt = 0
  const inputRef = useRef(null)
  const [nodes, setNodes] = useState([])
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const fetchData = async () =>{

    const search = inputRef.current.value
    if(!search) return

    const tipo = tiposOSM[search.toLowerCase()];
    if (!tipo) {
      console.warn("No hay tag OSM para esa búsqueda");
      setNodes([]);
      return;
    }
    
      const query = `
        [out:json];
        area["name"="Madrid"]->.searchArea;
        (
          node["${tipo.key}"="${tipo.value}"](area.searchArea);
          way["${tipo.key}"="${tipo.value}"](area.searchArea);
          relation["${tipo.key}"="${tipo.value}"](area.searchArea);
        );
        out center;
      `;

      setLoading(true);
      setProgress(0);
      const maxAttempts = 10
      let data = null

      // Simulación de progreso mientras carga
      let value = 0;
      const progressInterval = setInterval(() => {
        value += Math.random() * 15;
        if (value >= 90) value = 90; // se queda en 90% hasta recibir datos reales
        setProgress(value);
      }, 300);

      while(attempt < maxAttempts){
        attempt++;
        const controller = new AbortController();
        const timeoutId = setTimeout(()=> controller.abort(), 1000)

        try {
    const response = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      body: query,
      headers: { "Content-Type": "text/plain" },
    });

    const contentType = response.headers.get("content-type");

    // ❌ Si NO es JSON → reintentar
    if (!contentType || !contentType.includes("application/json")) {
      const text = await response.text();
      console.warn("Intento", attempt, "- No es JSON:", text);

      await new Promise(res => setTimeout(res, 1000));
      continue; // 🔁 vuelve al siguiente intento
    }

    // ✅ Si es JSON, lo parseamos
    data = await response.json();

    // ❌ Si está vacío → reintentar
    if (!data.elements || data.elements.length === 0) {
      console.warn("Intento", attempt, "- Sin resultados");

      await new Promise(res => setTimeout(res, 1000));
      continue; // 🔁 reintento
    }

    // ✅ Si todo OK → salimos del bucle
    setNodes(data.elements)
    break;

  } catch (err) {
    console.error("Error en intento", attempt, err);

    await new Promise(res => setTimeout(res, 1000));
  } finally{
          clearTimeout(timeoutId);
        }
      }

      // Completa el progreso al 100% y cierra el loader
      clearInterval(progressInterval);
      setProgress(100);
      setTimeout(() => setLoading(false), 500);
    }
  return (
    <div>
      <h1>Buscador de lugares</h1>

      <input
        type="text"
        placeholder="cafe, restaurant..."
        ref={inputRef}
        className="border border-gray-300 rounded px-4 py-2"
      />

      <button onClick={fetchData} className="bg-green-500 text-white px-5 py-2 rounded shadow-lg hover:bg-green-600 active:scale-95 transition transform">
        Buscar
      </button>

      <Map nodes={nodes} />

    {loading && (
      <Loader
        progress={progress}
      />
    )}
    </div>
  )
}

export default App

