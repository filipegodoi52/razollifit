#!/bin/bash

echo "🚀 Preparando build estático do Razolli Fit..."

# Build do Next.js
echo "📦 Fazendo build..."
npm run build

# Criar pasta de deploy
echo "📁 Criando pasta de deploy..."
rm -rf deploy
mkdir -p deploy

# Copiar arquivos necessários
echo "📋 Copiando arquivos..."
cp -r .next deploy/
cp -r public deploy/
cp package.json deploy/
cp package-lock.json deploy/
cp next.config.mjs deploy/

# Criar arquivo de inicialização
cat > deploy/start.sh << 'EOF'
#!/bin/bash
npm install --production
npx next start -p ${PORT:-3000}
EOF

chmod +x deploy/start.sh

echo "✅ Build completo! Pasta 'deploy' criada."
echo "📤 Para hospedar, suba a pasta 'deploy' em qualquer serviço Node.js"
echo "   Exemplos: Railway.app, Render.com, Fly.io"
