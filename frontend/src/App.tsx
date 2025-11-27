import React, { useMemo, useState } from "react";
import "./styles/typecreator.css";

type FlowType = "linear" | "faq" | "onboarding";

type StepType = "message" | "question" | "choice" | "end";
type QuestionStyle = "text" | "email" | "phone";

interface UiBaseStep {
  id: string;
  type: StepType;
}

interface UiMessageStep extends UiBaseStep {
  type: "message";
  text: string;
}

interface UiQuestionStep extends UiBaseStep {
  type: "question";
  text: string;
  variable: string;
  style: QuestionStyle;
}

interface UiChoiceOption {
  id: string;
  label: string;
  value: string;
}

interface UiChoiceStep extends UiBaseStep {
  type: "choice";
  text: string;
  variable: string;
  options: UiChoiceOption[];
}

interface UiEndStep extends UiBaseStep {
  type: "end";
  text: string;
}

type UiStep = UiMessageStep | UiQuestionStep | UiChoiceStep | UiEndStep;

interface GeneratedState {
  requestPayload: unknown;
  responseJson: unknown;
}

const INITIAL_FLOW_NAME = "Fluxo Typecreator";

function createId() {
  return Math.random().toString(36).slice(2, 9);
}

function createInitialSteps(): UiStep[] {
  return [
    {
      id: createId(),
      type: "message",
      text: "Olá! Vou te fazer algumas perguntas rápidas.",
    } as UiMessageStep,
    {
      id: createId(),
      type: "question",
      text: "Qual é o seu nome?",
      variable: "nome",
      style: "text",
    } as UiQuestionStep,
  ];
}

export const App: React.FC = () => {
  const [flowType, setFlowType] = useState<FlowType>("linear");
  const [flowName, setFlowName] = useState<string>(INITIAL_FLOW_NAME);
  const [steps, setSteps] = useState<UiStep[]>(createInitialSteps);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generated, setGenerated] = useState<GeneratedState | null>(null);

  const hasSteps = steps.length > 0;

  const requestPayload = useMemo(() => {
    return {
      flowName: flowName.trim() || INITIAL_FLOW_NAME,
      steps: steps.map((step) => {
        switch (step.type) {
          case "message":
            return { type: "message", text: step.text };
          case "question":
            return {
              type: "question",
              text: step.text,
              variable: step.variable,
              style: step.style,
            };
          case "choice":
            return {
              type: "choice",
              text: step.text,
              variable: step.variable,
              choices: (step as UiChoiceStep).options.map((opt) => ({
                label: opt.label,
                value: opt.value,
              })),
            };
          case "end":
            return { type: "end", text: step.text };
          default:
            return step;
        }
      }),
      meta: {
        flowType,
      },
    };
  }, [flowName, steps, flowType]);

  async function handleGenerate() {
    setIsGenerating(true);
    setError(null);
    try {
      const res = await fetch("/generate-from-form", {
        // TODO: ajuste a URL se a API estiver em outra origem
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestPayload),
      });

      if (!res.ok) {
        let body: any = null;
        try {
          body = await res.json();
        } catch {
          body = null;
        }
        throw new Error(
          body?.error ||
            `Erro ao gerar fluxo (HTTP ${res.status} ${res.statusText})`
        );
      }

      const json = await res.json();
      setGenerated({
        requestPayload,
        responseJson: json,
      });
    } catch (err: any) {
      console.error(err);
      setError(err.message ?? "Erro inesperado ao gerar JSON");
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleCopyJson() {
    if (!generated?.responseJson) return;
    const text = JSON.stringify(generated.responseJson, null, 2);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // noop
    }
  }

  function handleAddStep(type: StepType) {
    const base: UiBaseStep = { id: createId(), type };
    let newStep: UiStep;

    switch (type) {
      case "message":
        newStep = {
          ...base,
          type: "message",
          text: "Nova mensagem...",
        };
        break;
      case "question":
        newStep = {
          ...base,
          type: "question",
          text: "Nova pergunta...",
          variable: "campo",
          style: "text",
        };
        break;
      case "choice":
        newStep = {
          ...base,
          type: "choice",
          text: "Faça uma escolha...",
          variable: "opcao",
          options: [
            { id: createId(), label: "Opção A", value: "A" },
            { id: createId(), label: "Opção B", value: "B" },
          ],
        };
        break;
      case "end":
        newStep = {
          ...base,
          type: "end",
          text: "Obrigado! Finalizamos por aqui. 🙌",
        };
        break;
      default:
        newStep = { ...base, type: "message", text: "" } as UiMessageStep;
    }

    setSteps((prev) => [...prev, newStep]);
  }

  function handleUpdateStep(id: string, patch: Partial<UiStep>) {
    setSteps((prev) =>
      prev.map((s) => (s.id === id ? ({ ...s, ...patch } as UiStep) : s))
    );
  }

  function handleRemoveStep(id: string) {
    setSteps((prev) => prev.filter((s) => s.id !== id));
  }

  function handleMoveStep(id: string, direction: "up" | "down") {
    setSteps((prev) => {
      const index = prev.findIndex((s) => s.id === id);
      if (index === -1) return prev;
      const newSteps = [...prev];
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= newSteps.length) return prev;
      const [step] = newSteps.splice(index, 1);
      newSteps.splice(targetIndex, 0, step);
      return newSteps;
    });
  }

  const canGenerate = hasSteps && !isGenerating;

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-title">
          <h1>Typecreator</h1>
          <span>
            Crie fluxos lineares em minutos e gere JSON compatível com Typebot
            v6.
          </span>
        </div>
        <div className="app-header-badge">MVP • Antrop-IA / Goat</div>
      </header>

      <main className="app-main">
        <div className="app-main-grid">
          <div className="left-column">
            <section className="card" style={{ marginBottom: 16 }}>
              <div className="stepper">
                <div className="step-dot step-dot--active">1</div>
                <div className="step-pill">Configuração inicial</div>
              </div>

              <h2 className="section-title">
                Tipo de fluxo
                <span className="section-title-pill">MVP Linear</span>
              </h2>
              <p className="section-subtitle">
                Escolha um rótulo conceitual para o fluxo. Isso não muda o JSON,
                mas ajuda na organização interna.
              </p>

              <div className="field">
                <label className="label">Nome do fluxo</label>
                <input
                  className="input"
                  value={flowName}
                  onChange={(e) => setFlowName(e.target.value)}
                  placeholder="Ex: Onboarding de leads, Captura simples, etc."
                />
              </div>

              <div className="flow-type-grid">
                <FlowTypeCard
                  label="Fluxo linear"
                  description="Mensagem, pergunta, escolha, fim. Simples e direto."
                  icon="🔗"
                  active={flowType === "linear"}
                  onClick={() => setFlowType("linear")}
                />
                <FlowTypeCard
                  label="FAQ guiada"
                  description="Perguntas/respostas em sequência, estilo assistente."
                  icon="❓"
                  active={flowType === "faq"}
                  onClick={() => setFlowType("faq")}
                />
                <FlowTypeCard
                  label="Onboarding"
                  description="Sequência de passos para receber novos clientes."
                  icon="🚀"
                  active={flowType === "onboarding"}
                  onClick={() => setFlowType("onboarding")}
                />
              </div>
            </section>

            <section className="card">
              <div className="stepper">
                <div className="step-dot step-dot--active">2</div>
                <div className="step-pill">Editor do fluxo</div>
              </div>

              <h2 className="section-title">Passos do fluxo</h2>
              <p className="section-subtitle">
                Monte uma sequência linear. Cada card representa um bloco no
                Typebot (mensagem, pergunta, escolha ou encerramento).
              </p>

              <div className="step-list">
                {steps.map((step, index) => (
                  <StepCard
                    key={step.id}
                    index={index}
                    total={steps.length}
                    step={step}
                    onChange={handleUpdateStep}
                    onRemove={handleRemoveStep}
                    onMove={handleMoveStep}
                  />
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  gap: 8,
                  marginTop: 16,
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleAddStep("message")}
                  >
                    + Mensagem
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleAddStep("question")}
                  >
                    + Pergunta
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleAddStep("choice")}
                  >
                    + Escolha
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleAddStep("end")}
                  >
                    + Encerrar
                  </button>
                </div>

                <div>
                  <button
                    type="button"
                    disabled={!canGenerate}
                    onClick={handleGenerate}
                    className="btn btn-primary"
                  >
                    {isGenerating ? "Gerando JSON..." : "Gerar JSON Typebot v6"}
                  </button>
                </div>
              </div>

              {error && (
                <p className="helper-text helper-text--danger" style={{ marginTop: 8 }}>
                  {error}
                </p>
              )}

              {!error && (
                <p className="helper-text" style={{ marginTop: 8 }}>
                  Dica: pense sempre em quem está respondendo no WhatsApp. Use
                  mensagens curtas e perguntas objetivas.
                </p>
              )}
            </section>
          </div>

          <aside className="json-panel">
            <div className="json-panel-header">
              <div className="json-panel-title">
                <span>🧩 JSON gerado</span>
                <span className="json-panel-chip">Passo 3</span>
              </div>

              <div className="json-panel-toolbar">
                <button
                  type="button"
                  className="btn-json"
                  onClick={handleCopyJson}
                  disabled={!generated?.responseJson}
                >
                  <span>📋</span>
                  <span>Copiar JSON</span>
                </button>
              </div>
            </div>

            <p className="helper-text" style={{ marginBottom: 10 }}>
              Aqui você visualiza o JSON retornado pela API. Ele já vem no
              formato Typebot v6 (MVP linear). Use este objeto para importar no
              Typebot.
            </p>

            <div className="json-scroll">
              <pre>
                {generated?.responseJson
                  ? JSON.stringify(generated.responseJson, null, 2)
                  : "// Gere o fluxo para visualizar o JSON aqui."}
              </pre>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

interface FlowTypeCardProps {
  label: string;
  description: string;
  icon: string;
  active: boolean;
  onClick: () => void;
}

const FlowTypeCard: React.FC<FlowTypeCardProps> = ({
  label,
  description,
  icon,
  active,
  onClick,
}) => {
  const className = [
    "flow-type-card",
    active ? "flow-type-card--active" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type="button" className={className} onClick={onClick}>
      <div className="flow-type-card-icon">{icon}</div>
      <div>
        <div className="flow-type-card-title">{label}</div>
        <div className="flow-type-card-desc">{description}</div>
      </div>
    </button>
  );
};

interface StepCardProps {
  step: UiStep;
  index: number;
  total: number;
  onChange: (id: string, patch: Partial<UiStep>) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, dir: "up" | "down") => void;
}

const StepCard: React.FC<StepCardProps> = ({
  step,
  index,
  total,
  onChange,
  onRemove,
  onMove,
}) => {
  const isFirst = index === 0;
  const isLast = index === total - 1;

  const labelByType: Record<StepType, string> = {
    message: "Mensagem",
    question: "Pergunta",
    choice: "Escolha",
    end: "Encerrar",
  };

  return (
    <div className="step-card">
      <div className="step-card-meta">
        <div className="step-card-type">{labelByType[step.type]}</div>
        <div style={{ fontSize: 11 }}>#{index + 1}</div>
      </div>

      <div className="step-card-body">
        {step.type === "message" && (
          <>
            <div className="field">
              <label className="label">
                Texto da mensagem <span>*</span>
              </label>
              <textarea
                className="textarea"
                value={step.text}
                onChange={(e) => onChange(step.id, { text: e.target.value })}
              />
            </div>
          </>
        )}

        {step.type === "question" && (
          <>
            <div className="field">
              <label className="label">
                Pergunta <span>*</span>
              </label>
              <textarea
                className="textarea"
                value={step.text}
                onChange={(e) => onChange(step.id, { text: e.target.value })}
              />
            </div>

            <div className="grid-2">
              <div className="field">
                <label className="label">
                  Variável <span>*</span>
                </label>
                <input
                  className="input"
                  value={(step as UiQuestionStep).variable}
                  onChange={(e) =>
                    onChange(step.id, {
                      ...(step as UiQuestionStep),
                      variable: e.target.value,
                    } as Partial<UiStep>)
                  }
                  placeholder="ex: nome, email, telefone"
                />
              </div>
              <div className="field">
                <label className="label">Tipo de resposta</label>
                <select
                  className="select"
                  value={(step as UiQuestionStep).style}
                  onChange={(e) =>
                    onChange(step.id, {
                      ...(step as UiQuestionStep),
                      style: e.target.value as QuestionStyle,
                    } as Partial<UiStep>)
                  }
                >
                  <option value="text">Texto livre</option>
                  <option value="email">E-mail</option>
                  <option value="phone">Telefone</option>
                </select>
              </div>
            </div>
          </>
        )}

        {step.type === "choice" && (
          <>
            <div className="field">
              <label className="label">
                Pergunta de escolha <span>*</span>
              </label>
              <textarea
                className="textarea"
                value={step.text}
                onChange={(e) => onChange(step.id, { text: e.target.value })}
              />
            </div>

            <div className="field">
              <label className="label">
                Variável <span>*</span>
              </label>
              <input
                className="input"
                value={(step as UiChoiceStep).variable}
                onChange={(e) =>
                  onChange(step.id, {
                    ...(step as UiChoiceStep),
                    variable: e.target.value,
                  } as Partial<UiStep>)
                }
                placeholder="ex: plano_escolhido"
              />
            </div>

            <div className="field">
              <label className="label">
                Opções <span className="choice-badge">Choice</span>
              </label>
              {(step as UiChoiceStep).options.map((opt, optIndex) => (
                <div key={opt.id} className="choice-row">
                  <input
                    className="input"
                    value={opt.label}
                    onChange={(e) => {
                      const options = [...(step as UiChoiceStep).options];
                      options[optIndex] = {
                        ...options[optIndex],
                        label: e.target.value,
                      };
                      onChange(step.id, {
                        ...(step as UiChoiceStep),
                        options,
                      } as Partial<UiStep>);
                    }}
                    placeholder="Rótulo exibido (ex: Plano Ouro)"
                  />
                  <input
                    className="input"
                    value={opt.value}
                    onChange={(e) => {
                      const options = [...(step as UiChoiceStep).options];
                      options[optIndex] = {
                        ...options[optIndex],
                        value: e.target.value,
                      };
                      onChange(step.id, {
                        ...(step as UiChoiceStep),
                        options,
                      } as Partial<UiStep>);
                    }}
                    placeholder="Valor salvo (ex: ouro)"
                  />
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => {
                      const options = (step as UiChoiceStep).options.filter(
                        (o) => o.id !== opt.id
                      );
                      onChange(step.id, {
                        ...(step as UiChoiceStep),
                        options,
                      } as Partial<UiStep>);
                    }}
                  >
                    ✕
                  </button>
                </div>
              ))}

              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  const options = [
                    ...(step as UiChoiceStep).options,
                    {
                      id: createId(),
                      label: "Nova opção",
                      value: "nova_opcao",
                    },
                  ];
                  onChange(step.id, {
                    ...(step as UiChoiceStep),
                    options,
                  } as Partial<UiStep>);
                }}
              >
                + Adicionar opção
              </button>
            </div>
          </>
        )}

        {step.type === "end" && (
          <div className="field">
            <label className="label">Mensagem de encerramento</label>
            <textarea
              className="textarea"
              value={step.text}
              onChange={(e) => onChange(step.id, { text: e.target.value })}
            />
          </div>
        )}
      </div>

      <div className="step-card-actions">
        <button
          type="button"
          className="btn-ghost"
          disabled={isFirst}
          onClick={() => onMove(step.id, "up")}
        >
          ↑
        </button>
        <button
          type="button"
          className="btn-ghost"
          disabled={isLast}
          onClick={() => onMove(step.id, "down")}
        >
          ↓
        </button>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => onRemove(step.id)}
        >
          🗑
        </button>
      </div>
    </div>
  );
};
