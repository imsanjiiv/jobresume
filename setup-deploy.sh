#!/bin/bash

echo "🚀 Setting up Job Resume deployment..."

# Install dependencies
echo "📦 Installing dependencies..."
bun install

# Build the project
echo "🔨 Building the project..."
bun run build

# Check if build succeeded
if [ -d "dist" ]; then
    echo "✅ Build successful! dist/ folder created"
    echo "📝 Committing changes..."
    git add .
    git commit -m "Configure GitHub Pages deployment"
    git push origin main
    echo "🎉 Deployment configured! GitHub Actions will handle the rest."
    echo "📡 App will be live at: https://imsanjiiv.github.io/jobresume/"
else
    echo "❌ Build failed. Check errors above."
    exit 1
fi
