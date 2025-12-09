# 🚗 Licencias Vehiculares Veracruz - DApp

Aplicación descentralizada (DApp) para el registro, consulta y renovación de licencias vehiculares del estado de Veracruz en blockchain.

## 🚀 Características

- ✅ Consultar licencias por CURP
- ✅ Registrar nuevas licencias en blockchain
- ✅ Ver historial de transacciones
- ✅ Generar PDF con código QR de verificación
- ✅ Integración con MetaMask
- ✅ Despliegue en red Sepolia (testnet)

## 🛠️ Tecnologías

- **Frontend**: Angular 20 (Zoneless)
- **Blockchain**: Ethereum (Solidity)
- **Web3**: Ethers.js
- **Estilos**: CSS puro
- **PDF**: jsPDF + QRCode

## 📦 Instalación
```bash
# Clonar repositorio
git clone https://bitbucket.org/TU_USUARIO/licencias-veracruz-dapp.git

# Instalar dependencias
cd licencias-veracruz-dapp
npm install

# Ejecutar en desarrollo
ng serve
```

## 🔧 Configuración

El contrato está desplegado en Sepolia:
- **Dirección**: `0x185f2ae32c2168c33f0ac2e9f5735d71ec1dc965`
- **Red**: Sepolia Testnet

## 📝 Smart Contract

El contrato incluye las siguientes funciones:
- `registrarLicencia()` - Registrar nueva licencia
- `consultarLicencia()` - Consultar por CURP
- `renovarLicencia()` - Renovar licencia existente
- `eliminarLicencia()` - Eliminar licencia

## 🌐 Despliegue
```bash
# Build de producción
ng build --configuration production

# Los archivos estáticos estarán en /dist
```

## 📄 Licencia

Este proyecto fue creado para el registro de licencias vehiculares en blockchain.

---

Desarrollado para la materia de blockchain 
