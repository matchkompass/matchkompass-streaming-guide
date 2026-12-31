import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import './index.css'
import { createQueryClient, load, QUERIES } from './lib/queries'

const root = document.getElementById("root")!;
const client = createQueryClient();
const needed = (root.dataset.queries ?? "").split(" ");

// Die Seite steht schon fertig im HTML, mit den Preisen vom letzten Build. Sie bleibt stehen, bis die aktuellen
// Daten da sind, dann tauscht React sie in einem Schritt aus. Schlägt das Laden fehl, meldet es die Seite selbst.
Promise.allSettled(QUERIES.filter(({ queryKey }) => needed.includes(queryKey[0])).map(query => load(client, query)))
  .then(() => createRoot(root).render(<BrowserRouter><App client={client} /></BrowserRouter>));
