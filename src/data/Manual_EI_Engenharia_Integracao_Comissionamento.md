---
doc_id: EI-001
versao: 1.0
area: Engenharia
topicos: "dimensionamento, comunicacao, EMC, comissionamento"
revisao: 2025-08-13
owner: engenharia@empresa.com
---

# Manual de Engenharia, Integração e Comissionamento (E&I)

> **Objetivo:** Diretrizes de dimensionamento, integração ao PLC/SCADA, EMC e comissionamento de acionamentos elétricos.

## EI-100 Requisitos e Dimensionamento
- **Dados de carga:** torque/carga, regime (S1–S6), inércia, ciclo.
- **Ambiente:** altitude, temperatura, IP requerido, ventilação do painel.
- **Seleção do VFD:** potência, margem de corrente (≥ 1.1× FLA), sobrecarga (normal/heavy-duty).
- **Motor:** número de polos, tensão, FLA, fator de serviço.
- **dV/dt / cabo longo:** avaliar > 30–50 m, uso de filtro de saída.

### EI-101 Tabela de Seleção Rápida
| Potência Motor | FLA (típico) | VFD recomendado | Duty | Observações |
|---|---:|---|---|---|
| 7.5 kW | 15 A | Frame B 18 A | Heavy | margem de 20% |
| 15 kW | 30 A | Frame C 35 A | Heavy | partida com carga |

---

## EI-200 Cabos, Proteção e Coordenação
- **Proteção:** disjuntor/fusível gG/aR dimensionado pela corrente do VFD e Icc disponível.
- **Coordenação tipo 1/2:** considerar curto-circuito presumido do quadro.
- **Queda de tensão:** bitola por comprimento e corrente; atentar para aquecimento.

### EI-210 Tabela de Cabos (exemplo)
| Trecho | Comprimento | Corrente | Bitola sugerida | Observações |
|---|---:|---:|---|---|
| Rede → VFD | 15 m | 35 A | 10 mm² | cabo tripolar com PE |
| VFD → Motor | 60 m | 32 A | 10 mm² | avaliar reator/filtro dV/dt |

---

## EI-300 Aterramento, EMC e Harmônicos
- **Layout:** segregar potência/controle, evitar laços, usar calhas metálicas aterradas.
- **EMC:** filtro RFI na entrada, reatores CA/DC quando necessário.
- **Harmônicos:** avaliar THDi e, se preciso, usar reator de linha ou 12P/AFE.

---

## EI-400 Arquitetura de Controle
- **Estados & Modos:** Local/Remoto; Manual/Auto.
- **Intertravamentos:** bot. emergência, porta painel, pressostatos, termostatos.
- **Mapeamento de I/Os:** DI1 habilita, DI2 reset, AI1 referência, DO1 falha, RO status.

### EI-410 Tabela de I/O
| Sinal | Tipo | Descrição | PLC Tag |
|---|---|---|---|
| DI1 | DI | Habilita VFD | `VFD01_DI_Enable` |
| DI2 | DI | Reset de falha | `VFD01_DI_Reset` |
| AI1 | AI | Setpoint velocidade (0–10V) | `VFD01_AI_SpdRef` |
| DO1 | DO | Falha ativa | `VFD01_DO_Fault` |
| RO | RO | Contato pronto (Ready) | `VFD01_RO_Ready` |

---

## EI-500 Comunicação Industrial
### EI-501 Parâmetros de Comunicação
| Protocolo | Interface | Endereço | Baud/Parity | Timeout (ms) | Observações |
|---|---|---:|---|---:|---|
| Modbus RTU | RS-485 | 1 | 9600 N81 | 500 | cabos par trançado, terminação |
| Modbus TCP | Ethernet | 192.168.1.10 | — | 300 | latência baixa |
| Profibus | DP | 3 | 1.5 Mbps | 500 | diagnóstico via mestre |

### EI-502 Mapeamento de Registradores (exemplo Modbus)
| Função | Endereço | Tipo | Unidade | Descrição |
|---|---:|---|---|---|
| Leitura velocidade | 40001 | Holding | 0.1 Hz | velocidade atual |
| Leitura corrente | 40002 | Holding | 0.1 A | corrente do motor |
| Comando start | 00001 | Coil | — | 0=stop,1=start |
| Reset falha | 00002 | Coil | — | pulso 1 s |

---

## EI-600 Comissionamento Passo-a-Passo
1. **Pré-energização:** inspeção visual, torque de bornes, IP/limpeza, etiquetagem.
2. **Parametrização base:** tensão/FLA/polos, rampas, limites.
3. **Autotune:** estático, depois dinâmico se possível.
4. **Testes funcionais:** sentido de rotação, permissivos, intertravamentos.
5. **Comunicação:** leitura de velocidade/corrente, comandos via PLC.
6. **Critérios de aceite:** sem falhas por 1 h, rampas conformes, logs armazenados.

### EI-610 Formulários de Aceite
- Lista de verificação de I/O, logs de falhas, capturas de tela de parâmetros finais.

---

## EI-700 Gestão de Mudanças & Versionamento
- **Solicitação:** template com justificativa, risco, plano de testes.
- **Aprovação:** engenharia + operação.
- **Versionamento:** repositório central de parâmetros/arquivos; nomenclatura `EI-VFD01-YYYYMMDD`.
- **Evidências:** resultados de testes e aceite.

---

## EI-800 Entrega e Documentação Final
- Dossiê **as-built**, parâmetros finais, backups de projetos (PLC/SCADA/VFD).
- Contatos de suporte e fornecedores homologados.

---

## EI-900 Glossário
- **VFD (inversor):** conversor de frequência.
- **Soft-starter:** partida em rampa por tensão.
- **EMC:** compatibilidade eletromagnética.
- **THDi:** distorção harmônica de corrente.
