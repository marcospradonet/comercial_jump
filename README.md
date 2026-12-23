# Jump Tecnologia — Comercial GO & DF (2027–2028)

Aplicação web com **Node.js 22.13+**, **SQLite persistente** e frontend responsivo inspirado na identidade visual da Jump Tecnologia. Repositório: https://github.com/marcospradonet/comercial_jump

## Como executar

```bash
npm start
# Abrir http://127.0.0.1:3000
```

Sem instalação de dependências externas. O SQLite é criado automaticamente em `data/comercial_jump.sqlite`. Para outra localização, configure `DB_PATH`. Use `PORT` e `HOST` quando necessário. Por segurança, `HOST` é `127.0.0.1` por padrão.

## Funcionalidades

- Dashboard com 40 contas (24 Goiás e 16 Distrito Federal), R$ 60 milhões de pipeline inicial.
- Fichas editáveis por cliente: potencial, etapa, chance de fechamento, responsável, próxima ação e notas.
- Filtros por segmento, região, tier, busca por empresa e CSV.
- Pipeline por etapa, valor esperado e valores ganhos.
- Forecast 2027 e 2028 editável (metas iniciais R$ 7 milhões e R$ 14 milhões).
- Simulador de Professional Services com perfis júnior/pleno/sênior/especialista.
- Checklist persistente, plano de 90 dias e relatórios para impressão.
- API JSON com `GET /api/{health,accounts,dashboard,forecast,checklist}` e `PATCH /api/{accounts,forecast,checklist}/:id`.

## Importante

O sistema inicial é um **MVP de uso interno**: não possui autenticação, perfis, trilha de auditoria ou TLS embutido. Não exponha o servidor na internet sem implementar esses controles e política de backup. O banco SQLite persiste entre reinícios e não deve ser versionado. Os valores e ofertas são premissas comerciais, não receita ou contratos confirmados.

Paleta editorial: preto, grafite, branco e laranja. Logotipo referenciado do site oficial https://jump.tec.br/.
