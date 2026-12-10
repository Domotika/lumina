# Cobertura Lumina × Drivers Hubitat homologados (BR)

Fonte: planilha Google `1haVMgZNGjW8X5_Dq8t_cTuD0xk04DoXrxlNVa_GZb0Y` (gid=0).
Gerado: 2026-12-10. Critério: card dedicado + detecção correta (`mapHubitatTypeToAppType`).

## PLENO (card dedicado atende o produto)
| Produto | Tipo Lumina | Card |
|---|---|---|
| Dimmers (TR-D2C 2CH, MolSmart 6CH TRIAC / 8CH 0-10V, Z-Wave Dimmer, Quero 2CH) | DIMMER | DimmerRemote |
| Cortinas (TR-C01, MolSmart Z-Wave, Quero Micro, Ambiente G3, QA Módulo) | BLIND | CurtainCard |
| AC/Termostato (TR Piso Aquecido, Alamo, Daikin VRF) | AC | ACRemote |
| RGBCW (TR-RGBCW01) | RGB_CCT | DeviceControl (cor+brilho+CT) |
| Contato porta/janela (TR-DOO-01) | CONTACT | ContactSensorCard |
| Multiroom (SoundSmart SA20/SE10/SE50, 4Zonas) | SOUNDSMART | SoundSmartCard |
| TV LG (WebOS) | TV | LGRemote |
| TV Samsung (VH) | SAMSUNG_TV | SamsungRemote |
| Receiver Denon | AVR | DenonRemote |
| Controlador de piscina Tholz | POOL | PoolControllerCard |

## PARCIAL (detecta e controla, mas sem card polido — cai no genérico)
| Produto | Tipo | Observação |
|---|---|---|
| Relays/Switches (TR02/03, LU01/02/03, MolSmart Relay 4-32CH, Z-Wave Relay, Quero 4 Relays/Contato Seco, Nova Digital 1/2/4CH, ZemiSmart, Flex Z-Wave) | SWITCH | on/off genérico funciona; sem card dedicado de switch |
| Gateways IR/RF (MolSmart RF/IR/IRWeb, ControlArt 7Port) | IR_REMOTE | card genérico, sem botões de IR específicos |
| Sensores (Presença TR-HUM-01, Movimento TR-P1, Temperatura, Água SNZB-03) | PRESENCE/MOTION/TEMP/WATER | read-only (status), correto p/ sensor |
| Controles remoto/keypad (TR-BT01/PT01 12 cenas, Quero Switch 4x2/4x4, TRTron 3 botões, Nova Digital keypad) | BUTTON/SCENE | botões genéricos |
| Amplificador IP Loud 4ap100 | AVR | sem card específico |
| Multiroom RS232 AMCP 4.5 D-XT | AVR/MEDIA | sem card específico |
| FireTV | MEDIA | sem card específico |

## NÃO ATENDIDO (gap real — precisa desenvolvimento)
| Produto | Motivo |
|---|---|
| Moes Válvula de Gás/Água (TS0601_TZE284_VALVE) | Não existe DeviceType VALVE nem card |
| Converge Flex 35 (automação cabeada) | Protocolo proprietário, sem driver Hubitat listado |

## Prioridade de desenvolvimento (quando for mexer)
1. **Válvula (VALVE)** — único gap de categoria. Adicionar DeviceType + card (abrir/fechar + estado).
2. Card de switch/relay dedicado (multi-canal) — melhora UX, mas on/off já funciona.
3. Card IR remoto com botões — baixa prioridade.
4. Card keypad/cena — baixa prioridade.

## Nota
Relays multi-canal e dimmers multi-canal aparecem como child devices no Hubitat
(cada canal é um device), então o Lumina já os trata individualmente — não é gap,
é comportamento esperado.
