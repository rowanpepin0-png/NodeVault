
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ReactFlow, Background, BackgroundVariant, Controls, MiniMap, addEdge,
  useEdgesState, useNodesState,
  type Connection, type Edge, type Node
} from '@xyflow/react';
import {
  Plus, Download, Upload, Settings2, Search, LockKeyhole,
  Network, X, FileJson
} from 'lucide-react';
import { loadGraph, saveGraph, type VaultNode } from './db';
import { decryptBackup, encryptBackup } from './crypto';

type Theme = 'glass' | 'minimal-light' | 'minimal-dark' | 'pro-light' | 'pro-dark';

const starterNodes: VaultNode[] = [
  {
    id: 'mail',
    type: 'default',
    position: { x: 90, y: 120 },
    data: { title: 'Mon adresse e-mail', content: 'exemple@mail.com', kind: 'E-mail' }
  },
  {
    id: 'service',
    type: 'default',
    position: { x: 410, y: 240 },
    data: { title: 'Service', content: 'Compte associé', kind: 'Service' }
  },
  {
    id: 'folder',
    type: 'default',
    position: { x: 720, y: 100 },
    data: { title: 'Documents', content: 'Dossier personnel', kind: 'Dossier' }
  }
];

const starterEdges: Edge[] = [
  {
    id: 'e-mail-service',
    source: 'mail',
    target: 'service',
    animated: true,
    label: 'utilisé pour'
  }
];

export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(starterNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(starterEdges);
  const [theme, setTheme] = useState<Theme>('glass');
  const [accent, setAccent] = useState('#ffd400');
  const [css, setCss] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('Toutes les données restent sur cet appareil.');
  const [vaultOpen, setVaultOpen] = useState(false);

  useEffect(() => {
    loadGraph().then(({ nodes: savedNodes, edges: savedEdges }) => {
      if (savedNodes.length) setNodes(savedNodes);
      if (savedEdges.length || savedNodes.length) setEdges(savedEdges);
    }).catch(() => setStatus('Impossible de lire la base locale.'));
  }, [setNodes, setEdges]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      saveGraph(nodes as VaultNode[], edges).catch(() =>
        setStatus('Erreur lors de la sauvegarde locale.')
      );
    }, 250);

    return () => window.clearTimeout(timer);
  }, [nodes, edges]);

  const onConnect = useCallback((connection: Connection) => {
    setEdges(current =>
      addEdge({ ...connection, id: crypto.randomUUID(), animated: true }, current)
    );
  }, [setEdges]);

  const addNode = () => {
    const id = crypto.randomUUID();

    const node: VaultNode = {
      id,
      type: 'default',
      position: {
        x: 180 + Math.random() * 260,
        y: 120 + Math.random() * 240
      },
      data: {
        title: 'Nouveau nœud',
        content: 'Modifiez ce nœud depuis le panneau de propriétés.',
        kind: 'Note'
      }
    };

    setNodes(current => [...current, node]);
    setSelected(id);
  };

  const current = nodes.find(n => n.id === selected) as VaultNode | undefined;

  const updateSelected = (field: 'title' | 'content' | 'kind', value: string) => {
    setNodes(list =>
      list.map(n =>
        n.id === selected
          ? { ...n, data: { ...n.data, [field]: value } }
          : n
      )
    );
  };

  const exportFile = async () => {
    const backup = {
      app: 'NodeVault',
      version: 1,
      exportedAt: new Date().toISOString(),
      nodes,
      edges
    };

    const protect = window.confirm('Protéger cet export avec un mot de passe ?');
    let payload: unknown = backup;

    if (protect) {
      const password = window.prompt('Choisissez un mot de passe pour le fichier :');
      if (!password) return;

      if (password.length < 10) {
        alert('Utilisez au moins 10 caractères.');
        return;
      }

      payload = await encryptBackup(backup, password);
    }

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json'
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = `nodevault-${new Date().toISOString().slice(0, 10)}.nvault`;
    a.click();

    URL.revokeObjectURL(url);
    setStatus('Export créé.');
  };

  const importFile = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.nvault,.json,application/json';

    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;

      try {
        let payload = JSON.parse(await file.text());

        if (payload?.format === 'nodevault-encrypted') {
          const password = window.prompt('Mot de passe du coffre-fort :');
          if (!password) return;

          payload = await decryptBackup(payload, password);
        }

        if (
          payload?.app !== 'NodeVault' ||
          payload?.version !== 1 ||
          !Array.isArray(payload.nodes) ||
          !Array.isArray(payload.edges)
        ) {
          throw new Error('Ce fichier ne semble pas être une sauvegarde NodeVault valide.');
        }

        if (!window.confirm('Importer cette sauvegarde et remplacer le contenu actuel ?')) {
          return;
        }

        setNodes(payload.nodes);
        setEdges(payload.edges);
        setSelected(null);

        await saveGraph(payload.nodes, payload.edges);
        setStatus('Importation terminée.');
      } catch (error) {
        alert(error instanceof Error ? error.message : 'Importation impossible.');
      }
    };

    input.click();
  };

  const filteredNodes = useMemo(() =>
    nodes.filter(n => {
      const d = n.data as any;
      return `${d.title} ${d.content} ${d.kind}`
        .toLowerCase()
        .includes(search.toLowerCase());
    }),
    [nodes, search]
  );

  return (
    <main className={`app theme-${theme}`} style={{ '--accent': accent } as React.CSSProperties}>
      <style>{css}</style>

      <header className="topbar">
        <div className="brand">
          <div className="brand-icon"><Network size={20} /></div>
          <div>
            <strong>NodeVault</strong>
            <small>Votre espace de connexions</small>
          </div>
        </div>

        <div className="top-actions">
          <button className="button ghost" onClick={importFile}>
            <Upload size={16} /> Importer
          </button>
          <button className="button ghost" onClick={exportFile}>
            <Download size={16} /> Exporter
          </button>
          <button className="icon-button" title="Paramètres" onClick={() => setShowSettings(true)}>
            <Settings2 size={19} />
          </button>
        </div>
      </header>

      <section className="workspace">
        <aside className="sidebar">
          <button className="button primary full" onClick={addNode}>
            <Plus size={17} /> Créer un nœud
          </button>

          <label className="search">
            <Search size={16} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher un nœud"
            />
          </label>

          <div className="side-label">NŒUDS ({filteredNodes.length})</div>

          <div className="node-list">
            {filteredNodes.map(n => (
              <button
                key={n.id}
                className={`node-row ${selected === n.id ? 'active' : ''}`}
                onClick={() => setSelected(n.id)}
              >
                <span className="node-dot" />
                <span>
                  <b>{(n.data as any).title}</b>
                  <small>{(n.data as any).kind}</small>
                </span>
              </button>
            ))}
          </div>

          <div className="sidebar-bottom">
            <LockKeyhole size={15} />
            <span>Stockage local</span>
            <i />
          </div>
        </aside>

        <section className="canvas-wrap">
          <div className="canvas-heading">
            <div>
              <span className="eyebrow">ESPACE DE TRAVAIL</span>
              <h1>Mon réseau</h1>
            </div>
            <button className="button small ghost" onClick={() => setVaultOpen(true)}>
              <LockKeyhole size={15} /> Coffre-fort
            </button>
          </div>

          <div className="canvas">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeClick={(_, node) => setSelected(node.id)}
              onPaneClick={() => setSelected(null)}
              fitView
              proOptions={{ hideAttribution: true }}
            >
              <Background
                variant={BackgroundVariant.Lines}
                gap={28}
                size={1}
                color={theme === 'minimal-light' ? '#1b1b1b' : undefined}
              />
              <Controls />
              <MiniMap pannable zoomable />
            </ReactFlow>
          </div>

          <div className="statusbar">
            <span><i className="live-dot" /> {status}</span>
            <span>{nodes.length} nœuds · {edges.length} connexions</span>
          </div>
        </section>

        <aside className="inspector">
          {current ? (
            <>
              <div className="inspector-head">
                <div>
                  <span className="eyebrow">PROPRIÉTÉS</span>
                  <h2>Modifier le nœud</h2>
                </div>
                <button className="icon-button" onClick={() => setSelected(null)}>
                  <X size={17} />
                </button>
              </div>

              <label className="field">
                Titre
                <input
                  value={current.data.title}
                  onChange={e => updateSelected('title', e.target.value)}
                />
              </label>

              <label className="field">
                Type
                <input
                  value={current.data.kind}
                  onChange={e => updateSelected('kind', e.target.value)}
                />
              </label>

              <label className="field">
                Contenu
                <textarea
                  rows={7}
                  value={current.data.content}
                  onChange={e => updateSelected('content', e.target.value)}
                />
              </label>

              <button
                className="button danger full"
                onClick={() => {
                  setNodes(ns => ns.filter(n => n.id !== selected));
                  setEdges(es => es.filter(e => e.source !== selected && e.target !== selected));
                  setSelected(null);
                }}
              >
                Supprimer le nœud
              </button>

              <p className="hint">
                Pour connecter deux nœuds, faites glisser un point de connexion vers un autre nœud.
              </p>
            </>
          ) : (
            <div className="empty-inspector">
              <div className="empty-icon"><FileJson size={24} /></div>
              <h3>Votre réseau</h3>
              <p>
                Sélectionnez un nœud pour modifier ses propriétés, ou créez-en un nouveau.
              </p>
              <button className="button primary" onClick={addNode}>
                <Plus size={16} /> Nouveau nœud
              </button>
            </div>
          )}
        </aside>
      </section>

      {showSettings && (
        <div
          className="modal-backdrop"
          onMouseDown={e => e.target === e.currentTarget && setShowSettings(false)}
        >
          <section className="modal">
            <div className="modal-head">
              <div>
                <span className="eyebrow">PERSONNALISATION</span>
                <h2>Paramètres d'apparence</h2>
              </div>
              <button className="icon-button" onClick={() => setShowSettings(false)}>
                <X />
              </button>
            </div>

            <label className="field">
              Thème
              <select value={theme} onChange={e => setTheme(e.target.value as Theme)}>
                <option value="glass">Liquid Glass</option>
                <option value="minimal-light">Minimaliste blanc</option>
                <option value="minimal-dark">Minimaliste noir</option>
                <option value="pro-light">Professionnel blanc</option>
                <option value="pro-dark">Professionnel noir</option>
              </select>
            </label>

            <label className="field">
              Couleur d'accentuation
              <div className="color-row">
                <input type="color" value={accent} onChange={e => setAccent(e.target.value)} />
                <code>{accent}</code>
              </div>
            </label>

            <label className="field">
              Éditeur CSS personnalisé
              <textarea
                rows={8}
                spellCheck={false}
                value={css}
                onChange={e => setCss(e.target.value)}
                placeholder="/* Vos règles CSS */&#10;.topbar { ... }"
              />
            </label>

            <p className="hint">
              Le CSS personnalisé est appliqué à l'interface. Évitez les règles globales qui masquent les commandes.
            </p>

            <button className="button primary full" onClick={() => setShowSettings(false)}>
              Appliquer
            </button>
          </section>
        </div>
      )}

      {vaultOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={e => e.target === e.currentTarget && setVaultOpen(false)}
        >
          <section className="modal">
            <div className="modal-head">
              <div>
                <span className="eyebrow">SÉCURITÉ</span>
                <h2>Coffre-fort NodeVault</h2>
              </div>
              <button className="icon-button" onClick={() => setVaultOpen(false)}>
                <X />
              </button>
            </div>

            <div className="vault-info">
              <LockKeyhole size={25} />
              <div>
                <b>Stockage sur cet appareil</b>
                <p>
                  Vos nœuds sont enregistrés localement dans le navigateur ou l'application.
                  Aucun serveur NodeVault n'est utilisé.
                </p>
              </div>
            </div>

            <p className="hint">
              L'export chiffré par mot de passe est disponible via le bouton Exporter.
              Le chiffrement intégral de la base locale et le verrouillage à l'ouverture
              seront ajoutés dans une prochaine étape avant une utilisation comme gestionnaire
              de mots de passe.
            </p>

            <button className="button primary full" onClick={() => setVaultOpen(false)}>
              Compris
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
