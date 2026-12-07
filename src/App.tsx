function App() {
  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
      <section className="bg-white rounded-2xl shadow-lg p-10 max-w-lg w-full text-center">
        <h1 className="text-3xl font-bold text-blue-900">
          HAP Clinic
        </h1>

        <p className="mt-3 text-slate-600">
          Plataforma de gestão para clínicas.
        </p>

        <div className="mt-6 rounded-lg bg-green-50 p-4">
          <p className="font-semibold text-green-700">
            Ambiente configurado com sucesso!
          </p>
        </div>

        <button className="mt-6 bg-blue-700 hover:bg-blue-800 text-white px-6 py-3 rounded-lg">
          Iniciar projeto
        </button>
      </section>
    </main>
  )
}

export default App