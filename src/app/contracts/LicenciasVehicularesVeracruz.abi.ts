export const CONTRACT_ABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "string",
        "name": "curp",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "address",
        "name": "consultante",
        "type": "address"
      }
    ],
    "name": "LicenciaConsultada",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "string",
        "name": "curp",
        "type": "string"
      }
    ],
    "name": "LicenciaEliminada",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "string",
        "name": "curp",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "nombreCompleto",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "fechaEmision",
        "type": "string"
      }
    ],
    "name": "LicenciaRegistrada",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "string",
        "name": "curp",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "nuevaFechaExpiracion",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "nuevaAntiguedad",
        "type": "uint256"
      }
    ],
    "name": "LicenciaRenovada",
    "type": "event"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "_curp",
        "type": "string"
      }
    ],
    "name": "consultarLicencia",
    "outputs": [
      {
        "components": [
          {
            "internalType": "string",
            "name": "nombreCompleto",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "curp",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "fechaNacimiento",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "fechaEmision",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "fechaExpiracion",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "identificadorConductor",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "sexo",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "grupoSanguineo",
            "type": "string"
          },
          {
            "internalType": "bool",
            "name": "donadorOrganos",
            "type": "bool"
          },
          {
            "internalType": "uint256",
            "name": "antiguedad",
            "type": "uint256"
          },
          {
            "internalType": "string",
            "name": "lugar",
            "type": "string"
          }
        ],
        "internalType": "struct LicenciasVehicularesVeracruz.Licencia",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "_curp",
        "type": "string"
      }
    ],
    "name": "eliminarLicencia",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "_nombreCompleto",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "_curp",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "_fechaNacimiento",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "_fechaEmision",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "_fechaExpiracion",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "_identificadorConductor",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "_sexo",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "_grupoSanguineo",
        "type": "string"
      },
      {
        "internalType": "bool",
        "name": "_donadorOrganos",
        "type": "bool"
      },
      {
        "internalType": "uint256",
        "name": "_antiguedad",
        "type": "uint256"
      },
      {
        "internalType": "string",
        "name": "_lugar",
        "type": "string"
      }
    ],
    "name": "registrarLicencia",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "_curp",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "_nuevaFechaExpiracion",
        "type": "string"
      },
      {
        "internalType": "uint256",
        "name": "_nuevaAntiguedad",
        "type": "uint256"
      }
    ],
    "name": "renovarLicencia",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

export const CONTRACT_ADDRESS = '0x185f2ae32c2168c33f0ac2e9f5735d71ec1dc965';