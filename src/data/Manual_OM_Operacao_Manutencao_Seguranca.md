---
doc_id: O&M-001
versao: 1.0
area: Operacao
equipamento: "Acionamentos (VFD / Soft-starter)"
revisao: 2025-08-13
owner: manutencao@empresa.com
---

# Manual de Operação, Manutenção e Segurança (O&M)

> **Objetivo:** Uso diário, diagnósticos rápidos, procedimentos e segurança para acionamentos elétricos (VFD/Soft-starter).
> **Escopo:** Painéis de acionamento de motores de indução trifásicos até 690 V.

## O&M-000 Visão Geral e Escopo
- Modos: Local / Remoto; Manual / Automático.
- Intertravamentos típicos: porta aberta, termostato, pressostato, permissivo PLC.
- Faixas típicas: 0–60 Hz (padrão), 150% corrente por 60 s (ver placa), altitude até 1000 m s/n.

---

## O&M-010 Segurança (NR-10/NR-12) & LOTO
**Riscos principais:** choque elétrico, arco elétrico, partes móveis.
**EPIs mínimos:** capacete classe B, luvas isolantes (classe adequada), protetor facial, óculos, vestimenta anti-chama, calçado isolante.

### O&M-011 Checklist de Bloqueio e Etiquetagem (LOTO)
1. Comunicar parada à operação e registrar OS.
2. Desligar a fonte (disjuntor principal) e aplicar **cadeado** individual.
3. **Testar ausência de tensão** (CAT III/IV, verificar ponta-prova).
4. Bloquear energia potencial: mecânica, pneumática, hidráulica.
5. Aterrar e curto-circuitar quando aplicável.
6. Etiquetar com nome, horário, contato.
7. Liberar somente pelo responsável da OS após testes.

> **Alerta:** Trabalhos em partes vivas exigem **APR** e autorização formal (NR-10).

---

## O&M-020 Operação Diária
- **Partida/Parada:** preferir comando remoto do PLC; local somente em contingência.
- **Setpoint:** ajustar no HMI local **somente** em modo Local, registrar alteração.
- **By-pass:** usar apenas para manter operação quando falha do VFD **não** for de motor/carga.
- **Sentido de rotação:** confirmar em vazio na primeira energização ou após intervenção.

### Mini FAQ (O&M-020-FAQ)
- **P:** Posso operar em by-pass com o VFD em falha?  
  **R:** Somente se a falha não indicar risco ao motor/carga; registrar motivo e tempo em by-pass.
- **P:** Como ajustar setpoint local sem afetar o PLC?  
  **R:** Coloque o VFD em **Local**, ajuste e retorne ao modo **Remoto** após validação.

---

## O&M-030 Parametrização Rápida (VFD/Soft-starter)
| Parâmetro | Descrição | Faixa | Valor Padrão | Recomendações |
|---|---|---:|---:|---|
| P-001 | Tensão nominal do motor | 220–690 V | — | Igual placa do motor |
| P-002 | Corrente nominal (FLA) | 0.5–XXX A | — | Igual placa do motor |
| P-003 | Frequência nominal | 50/60 Hz | 60 Hz | Conforme sistema |
| P-010 | Autotune | Off/Static/Dynamic | Off | Fazer com máquina desacoplada |
| P-020 | Ramp-up (s) | 0–999 | 10 | Ajustar conforme carga |
| P-021 | Ramp-down (s) | 0–999 | 10 | Evitar desaceleração muito curta |
| P-030 | Limite de corrente (%) | 50–200 | 150 | Proteger motor em partidas difíceis |

### Mini FAQ (O&M-030-FAQ)
- **P:** Quais parâmetros revisar após trocar o motor?  
  **R:** Tensão, FLA, frequência, polos, autotune e limites de corrente.
- **P:** Posso fazer autotune com carga acoplada?  
  **R:** Preferencialmente **desacoplado**; se não, use autotune estático e monitore corrente.

---

## O&M-040 Alarmes e Falhas
| ID_FALHA | Mensagem HMI | Causas Prováveis | Passos de Teste | Ação Corretiva | SLA |
|---|---|---|---|---|---|
| O&M-ALARM-OC-01 | **Overcurrent** | rampa curta, travamento mecânico, FLA baixo | ver corrente, rampas, mecânica | aumentar rampa, revisar carga, corrigir FLA | 2h |
| O&M-ALARM-OV-02 | **Overvoltage** | regen na desaceleração | est. DC, rampa down | aumentar rampa, freio dinâmico | 2h |
| O&M-ALARM-OT-03 | **Overtemperature** | ventilação obstruída, ambiente quente | ventoinhas, filtros | limpar, melhorar ventilação | 4h |
| O&M-ALARM-COM-04 | **Falha de Comunicação** | cabo solto, endereço, baud/paridade | testar cabos, diagnóstico PLC | corrigir wiring/parametrização | 4h |

### Fluxo de Diagnóstico (O&M-040-FLOW)
```
Não liga → Verif. permissivos → Medir Vdc barramento → Checar falhas ativas → Testar motor isolado → Acionar engenharia se persistir
```

### Mini FAQ (O&M-040-FAQ)
- **P:** O VFD não habilita mesmo com permissivos ok.  
  **R:** Verifique intertravamentos, entradas digitais, falha pendente e estado “ready”.

---

## O&M-050 Manutenção Preventiva
| Item | Periodicidade | Procedimento | Registro |
|---|---|---|---|
| Limpeza de filtros | Mensal | Aspirar/air-blow com painel desenergizado | Ordem de Serviço |
| Reaperto de bornes | Trimestral | Torquímetro conforme fabricante | Plano de Manutenção |
| Verif. ventiladores | Trimestral | Giro livre, ruído, troca se necessário | OS |
| Inspeção visual PCB | Semestral | Trilha escurecida, estufamento | Relatório fotográfico |
| Teste funcional | Semestral | Start/stop, rampas, intertravamentos | Checklist |

### Mini FAQ (O&M-050-FAQ)
- **P:** Qual periodicidade de limpeza de filtros?  
  **R:** Mensal, ou menor se ambiente for muito empoeirado.

---

## O&M-060 Peças e Consumíveis
| Código | Descrição | Qtd Mín. | Lead Time | Fornecedor |
|---|---|---:|---:|---|
| SP-VENT-24V | Ventilador 24V | 2 | 7 dias | ACME |
| SP-FILT-01 | Filtro painel 200x200 | 4 | 5 dias | ACME |
| SP-RELE-CL | Relé de contato | 4 | 2 dias | ACME |

---

## O&M-070 Formulários & Registros
- Checklist de turno (temperatura, status, falhas).
- Relatório de falha (data/hora, ID_FALHA, causa raiz, ação, evidência).
- Aceite pós-intervenção (quem executou, testes, retorno ao serviço).

---

## O&M-080 Anexos
- Diagramas simplificados (single-line).
- Mapa de pontos de teste (bornes).
- Fluxogramas de decisão (A3).

---

## O&M-090 Glossário
- **Acionamento / VFD / Inversor:** conversor de frequência para motores AC.
- **Soft-starter:** partida suave por controle de tensão.
- **FLA:** corrente nominal de placa do motor.
- **LOTO:** Lockout/Tagout (bloqueio e etiquetagem).
