# Estação: camadas VENT e POWER

As abas POWER e VENT do terminal alternam a camada (STRUCTURE volta à planta); `?layer=vent` ou `?layer=power` abre direto. Clicar numa camada escurece tudo, inclusive os nomes. A rede só aparece onde a sala ou o corredor já foi revelado.

## VENT: o que os jogadores fazem

- **Duto grosso** é onde uma pessoa passa rastejando. Ramal fino é só ar.
- **Clicar** numa escotilha, damper, ventilador, sensor, ponta tampada, prumada ou trecho de duto abre a ficha no cartão da mesa (em tela cheia, na faixa embaixo do mapa).
- **Duas saídas** (escotilha ou prumada) traçam a rota: metros, escadas, minutos, trechos barulhentos. Sem passagem, a ficha diz o que está no caminho.
- **Prumadas** têm botão UP / DOWN pro deck vizinho.
- **Etiquetas de manutenção** em inglês, só linguagem de registro de plataforma.
- **Sensores de pressão** avisam na faixa da sala (`ΔP EVENT · id · hora`) e guardam as últimas leituras.

Regras da rota: damper fechado e ventilador ligado barram a passagem; escotilha selada não abre de lado nenhum; rastejo a 8 m/min; escada 1 min por nível; escotilha com dobradiça 30 s, aparafusada 2 min (precisa de ferramenta). Os tempos são referência pra mesa, a ferramenta não rola nada.

Estados padrão que travam caminho: damper do firewall (D-M1) fechado, ventiladores F-M1, F-M2, F-K1, F-K2 e F-A1 ligados, H-B2 selada, D-B1 e D-K2 fechados.

## VENT: o que o Guardião faz

Aba MAPA → botão **DUTOS** (exclusivo com o modo PROPS).

- Clique em damper, ventilador ou escotilha muda o estado na hora, pros jogadores também.
- Clique num sensor dispara um evento.
- **MARCADOR OCULTO**: posição que só o painel mostra, presa ao duto mais próximo. Com "sensores reagem" marcado, os sensores a até 14 m disparam quando ele é posto ou movido.
- **ZERAR DUTOS** volta tudo ao padrão.

## POWER

Alimentador de alta grosso, bandeja de cabos nos corredores, quadro ao lado de cada porta e um cabo fino do quadro até o ponto dentro da sala. Cabines têm um cabo por porta. Circuito de sala lacrada ou desativada aparece tracejado (ISOLATED). Sem cabo fino: a sala dos geradores (é a fonte) e o heliponto desativado.

## Arquivos

- `station-vent.js`: rede de dutos desenhada à mão, estados, rota, textos da ficha.
- `station-systems.js`: ramais finos de VENT e a rede de POWER, gerados da planta.
- `station-render.js` (`sysLayer`): desenho das duas camadas.
- `station-app.js` / `guardiao-map.js`: interação.
- Banco: `station/vent/state/<id>`, `station/vent/pulse/<chave>`, `gm/vent/marker`.
- Conferir ao mexer: `node tools/_verify/validate_vent.js` (dutos ortogonais, dentro da planta, nada sobre o moonpool, nenhuma escotilha ilhada).
