const DataError = () => (
  <div className="card mt-6 max-w-xl p-6">
    <p className="text-gray-900">Die Daten sind gerade nicht erreichbar.</p>
    <button type="button" onClick={() => window.location.reload()} className="btn mt-4">
      Seite neu laden
    </button>
  </div>
);

export default DataError;
