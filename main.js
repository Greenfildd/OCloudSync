"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all2) => {
  for (var name in all2)
    __defProp(target, name, { get: all2[name], enumerable: true });
};
var __copyProps = (to, from2, except, desc) => {
  if (from2 && typeof from2 === "object" || typeof from2 === "function") {
    for (let key of __getOwnPropNames(from2))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from2[key], enumerable: !(desc = __getOwnPropDesc(from2, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

// node_modules/qrcode/lib/can-promise.js
var require_can_promise = __commonJS({
  "node_modules/qrcode/lib/can-promise.js"(exports, module2) {
    module2.exports = function() {
      return typeof Promise === "function" && Promise.prototype && Promise.prototype.then;
    };
  }
});

// node_modules/qrcode/lib/core/utils.js
var require_utils = __commonJS({
  "node_modules/qrcode/lib/core/utils.js"(exports) {
    var toSJISFunction;
    var CODEWORDS_COUNT = [
      0,
      // Not used
      26,
      44,
      70,
      100,
      134,
      172,
      196,
      242,
      292,
      346,
      404,
      466,
      532,
      581,
      655,
      733,
      815,
      901,
      991,
      1085,
      1156,
      1258,
      1364,
      1474,
      1588,
      1706,
      1828,
      1921,
      2051,
      2185,
      2323,
      2465,
      2611,
      2761,
      2876,
      3034,
      3196,
      3362,
      3532,
      3706
    ];
    exports.getSymbolSize = function getSymbolSize(version) {
      if (!version) throw new Error('"version" cannot be null or undefined');
      if (version < 1 || version > 40) throw new Error('"version" should be in range from 1 to 40');
      return version * 4 + 17;
    };
    exports.getSymbolTotalCodewords = function getSymbolTotalCodewords(version) {
      return CODEWORDS_COUNT[version];
    };
    exports.getBCHDigit = function(data) {
      let digit = 0;
      while (data !== 0) {
        digit++;
        data >>>= 1;
      }
      return digit;
    };
    exports.setToSJISFunction = function setToSJISFunction(f) {
      if (typeof f !== "function") {
        throw new Error('"toSJISFunc" is not a valid function.');
      }
      toSJISFunction = f;
    };
    exports.isKanjiModeEnabled = function() {
      return typeof toSJISFunction !== "undefined";
    };
    exports.toSJIS = function toSJIS(kanji) {
      return toSJISFunction(kanji);
    };
  }
});

// node_modules/qrcode/lib/core/error-correction-level.js
var require_error_correction_level = __commonJS({
  "node_modules/qrcode/lib/core/error-correction-level.js"(exports) {
    exports.L = { bit: 1 };
    exports.M = { bit: 0 };
    exports.Q = { bit: 3 };
    exports.H = { bit: 2 };
    function fromString(string) {
      if (typeof string !== "string") {
        throw new Error("Param is not a string");
      }
      const lcStr = string.toLowerCase();
      switch (lcStr) {
        case "l":
        case "low":
          return exports.L;
        case "m":
        case "medium":
          return exports.M;
        case "q":
        case "quartile":
          return exports.Q;
        case "h":
        case "high":
          return exports.H;
        default:
          throw new Error("Unknown EC Level: " + string);
      }
    }
    exports.isValid = function isValid(level) {
      return level && typeof level.bit !== "undefined" && level.bit >= 0 && level.bit < 4;
    };
    exports.from = function from2(value, defaultValue) {
      if (exports.isValid(value)) {
        return value;
      }
      try {
        return fromString(value);
      } catch (e) {
        return defaultValue;
      }
    };
  }
});

// node_modules/qrcode/lib/core/bit-buffer.js
var require_bit_buffer = __commonJS({
  "node_modules/qrcode/lib/core/bit-buffer.js"(exports, module2) {
    function BitBuffer() {
      this.buffer = [];
      this.length = 0;
    }
    BitBuffer.prototype = {
      get: function(index) {
        const bufIndex = Math.floor(index / 8);
        return (this.buffer[bufIndex] >>> 7 - index % 8 & 1) === 1;
      },
      put: function(num, length2) {
        for (let i2 = 0; i2 < length2; i2++) {
          this.putBit((num >>> length2 - i2 - 1 & 1) === 1);
        }
      },
      getLengthInBits: function() {
        return this.length;
      },
      putBit: function(bit) {
        const bufIndex = Math.floor(this.length / 8);
        if (this.buffer.length <= bufIndex) {
          this.buffer.push(0);
        }
        if (bit) {
          this.buffer[bufIndex] |= 128 >>> this.length % 8;
        }
        this.length++;
      }
    };
    module2.exports = BitBuffer;
  }
});

// node_modules/qrcode/lib/core/bit-matrix.js
var require_bit_matrix = __commonJS({
  "node_modules/qrcode/lib/core/bit-matrix.js"(exports, module2) {
    function BitMatrix(size2) {
      if (!size2 || size2 < 1) {
        throw new Error("BitMatrix size must be defined and greater than 0");
      }
      this.size = size2;
      this.data = new Uint8Array(size2 * size2);
      this.reservedBit = new Uint8Array(size2 * size2);
    }
    BitMatrix.prototype.set = function(row, col, value, reserved) {
      const index = row * this.size + col;
      this.data[index] = value;
      if (reserved) this.reservedBit[index] = true;
    };
    BitMatrix.prototype.get = function(row, col) {
      return this.data[row * this.size + col];
    };
    BitMatrix.prototype.xor = function(row, col, value) {
      this.data[row * this.size + col] ^= value;
    };
    BitMatrix.prototype.isReserved = function(row, col) {
      return this.reservedBit[row * this.size + col];
    };
    module2.exports = BitMatrix;
  }
});

// node_modules/qrcode/lib/core/alignment-pattern.js
var require_alignment_pattern = __commonJS({
  "node_modules/qrcode/lib/core/alignment-pattern.js"(exports) {
    var getSymbolSize = require_utils().getSymbolSize;
    exports.getRowColCoords = function getRowColCoords(version) {
      if (version === 1) return [];
      const posCount = Math.floor(version / 7) + 2;
      const size2 = getSymbolSize(version);
      const intervals = size2 === 145 ? 26 : Math.ceil((size2 - 13) / (2 * posCount - 2)) * 2;
      const positions = [size2 - 7];
      for (let i2 = 1; i2 < posCount - 1; i2++) {
        positions[i2] = positions[i2 - 1] - intervals;
      }
      positions.push(6);
      return positions.reverse();
    };
    exports.getPositions = function getPositions(version) {
      const coords = [];
      const pos = exports.getRowColCoords(version);
      const posLength = pos.length;
      for (let i2 = 0; i2 < posLength; i2++) {
        for (let j = 0; j < posLength; j++) {
          if (i2 === 0 && j === 0 || // top-left
          i2 === 0 && j === posLength - 1 || // bottom-left
          i2 === posLength - 1 && j === 0) {
            continue;
          }
          coords.push([pos[i2], pos[j]]);
        }
      }
      return coords;
    };
  }
});

// node_modules/qrcode/lib/core/finder-pattern.js
var require_finder_pattern = __commonJS({
  "node_modules/qrcode/lib/core/finder-pattern.js"(exports) {
    var getSymbolSize = require_utils().getSymbolSize;
    var FINDER_PATTERN_SIZE = 7;
    exports.getPositions = function getPositions(version) {
      const size2 = getSymbolSize(version);
      return [
        // top-left
        [0, 0],
        // top-right
        [size2 - FINDER_PATTERN_SIZE, 0],
        // bottom-left
        [0, size2 - FINDER_PATTERN_SIZE]
      ];
    };
  }
});

// node_modules/qrcode/lib/core/mask-pattern.js
var require_mask_pattern = __commonJS({
  "node_modules/qrcode/lib/core/mask-pattern.js"(exports) {
    exports.Patterns = {
      PATTERN000: 0,
      PATTERN001: 1,
      PATTERN010: 2,
      PATTERN011: 3,
      PATTERN100: 4,
      PATTERN101: 5,
      PATTERN110: 6,
      PATTERN111: 7
    };
    var PenaltyScores = {
      N1: 3,
      N2: 3,
      N3: 40,
      N4: 10
    };
    exports.isValid = function isValid(mask) {
      return mask != null && mask !== "" && !isNaN(mask) && mask >= 0 && mask <= 7;
    };
    exports.from = function from2(value) {
      return exports.isValid(value) ? parseInt(value, 10) : void 0;
    };
    exports.getPenaltyN1 = function getPenaltyN1(data) {
      const size2 = data.size;
      let points = 0;
      let sameCountCol = 0;
      let sameCountRow = 0;
      let lastCol = null;
      let lastRow = null;
      for (let row = 0; row < size2; row++) {
        sameCountCol = sameCountRow = 0;
        lastCol = lastRow = null;
        for (let col = 0; col < size2; col++) {
          let module3 = data.get(row, col);
          if (module3 === lastCol) {
            sameCountCol++;
          } else {
            if (sameCountCol >= 5) points += PenaltyScores.N1 + (sameCountCol - 5);
            lastCol = module3;
            sameCountCol = 1;
          }
          module3 = data.get(col, row);
          if (module3 === lastRow) {
            sameCountRow++;
          } else {
            if (sameCountRow >= 5) points += PenaltyScores.N1 + (sameCountRow - 5);
            lastRow = module3;
            sameCountRow = 1;
          }
        }
        if (sameCountCol >= 5) points += PenaltyScores.N1 + (sameCountCol - 5);
        if (sameCountRow >= 5) points += PenaltyScores.N1 + (sameCountRow - 5);
      }
      return points;
    };
    exports.getPenaltyN2 = function getPenaltyN2(data) {
      const size2 = data.size;
      let points = 0;
      for (let row = 0; row < size2 - 1; row++) {
        for (let col = 0; col < size2 - 1; col++) {
          const last2 = data.get(row, col) + data.get(row, col + 1) + data.get(row + 1, col) + data.get(row + 1, col + 1);
          if (last2 === 4 || last2 === 0) points++;
        }
      }
      return points * PenaltyScores.N2;
    };
    exports.getPenaltyN3 = function getPenaltyN3(data) {
      const size2 = data.size;
      let points = 0;
      let bitsCol = 0;
      let bitsRow = 0;
      for (let row = 0; row < size2; row++) {
        bitsCol = bitsRow = 0;
        for (let col = 0; col < size2; col++) {
          bitsCol = bitsCol << 1 & 2047 | data.get(row, col);
          if (col >= 10 && (bitsCol === 1488 || bitsCol === 93)) points++;
          bitsRow = bitsRow << 1 & 2047 | data.get(col, row);
          if (col >= 10 && (bitsRow === 1488 || bitsRow === 93)) points++;
        }
      }
      return points * PenaltyScores.N3;
    };
    exports.getPenaltyN4 = function getPenaltyN4(data) {
      let darkCount = 0;
      const modulesCount = data.data.length;
      for (let i2 = 0; i2 < modulesCount; i2++) darkCount += data.data[i2];
      const k = Math.abs(Math.ceil(darkCount * 100 / modulesCount / 5) - 10);
      return k * PenaltyScores.N4;
    };
    function getMaskAt(maskPattern, i2, j) {
      switch (maskPattern) {
        case exports.Patterns.PATTERN000:
          return (i2 + j) % 2 === 0;
        case exports.Patterns.PATTERN001:
          return i2 % 2 === 0;
        case exports.Patterns.PATTERN010:
          return j % 3 === 0;
        case exports.Patterns.PATTERN011:
          return (i2 + j) % 3 === 0;
        case exports.Patterns.PATTERN100:
          return (Math.floor(i2 / 2) + Math.floor(j / 3)) % 2 === 0;
        case exports.Patterns.PATTERN101:
          return i2 * j % 2 + i2 * j % 3 === 0;
        case exports.Patterns.PATTERN110:
          return (i2 * j % 2 + i2 * j % 3) % 2 === 0;
        case exports.Patterns.PATTERN111:
          return (i2 * j % 3 + (i2 + j) % 2) % 2 === 0;
        default:
          throw new Error("bad maskPattern:" + maskPattern);
      }
    }
    exports.applyMask = function applyMask(pattern, data) {
      const size2 = data.size;
      for (let col = 0; col < size2; col++) {
        for (let row = 0; row < size2; row++) {
          if (data.isReserved(row, col)) continue;
          data.xor(row, col, getMaskAt(pattern, row, col));
        }
      }
    };
    exports.getBestMask = function getBestMask(data, setupFormatFunc) {
      const numPatterns = Object.keys(exports.Patterns).length;
      let bestPattern = 0;
      let lowerPenalty = Infinity;
      for (let p = 0; p < numPatterns; p++) {
        setupFormatFunc(p);
        exports.applyMask(p, data);
        const penalty = exports.getPenaltyN1(data) + exports.getPenaltyN2(data) + exports.getPenaltyN3(data) + exports.getPenaltyN4(data);
        exports.applyMask(p, data);
        if (penalty < lowerPenalty) {
          lowerPenalty = penalty;
          bestPattern = p;
        }
      }
      return bestPattern;
    };
  }
});

// node_modules/qrcode/lib/core/error-correction-code.js
var require_error_correction_code = __commonJS({
  "node_modules/qrcode/lib/core/error-correction-code.js"(exports) {
    var ECLevel = require_error_correction_level();
    var EC_BLOCKS_TABLE = [
      // L  M  Q  H
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      2,
      2,
      1,
      2,
      2,
      4,
      1,
      2,
      4,
      4,
      2,
      4,
      4,
      4,
      2,
      4,
      6,
      5,
      2,
      4,
      6,
      6,
      2,
      5,
      8,
      8,
      4,
      5,
      8,
      8,
      4,
      5,
      8,
      11,
      4,
      8,
      10,
      11,
      4,
      9,
      12,
      16,
      4,
      9,
      16,
      16,
      6,
      10,
      12,
      18,
      6,
      10,
      17,
      16,
      6,
      11,
      16,
      19,
      6,
      13,
      18,
      21,
      7,
      14,
      21,
      25,
      8,
      16,
      20,
      25,
      8,
      17,
      23,
      25,
      9,
      17,
      23,
      34,
      9,
      18,
      25,
      30,
      10,
      20,
      27,
      32,
      12,
      21,
      29,
      35,
      12,
      23,
      34,
      37,
      12,
      25,
      34,
      40,
      13,
      26,
      35,
      42,
      14,
      28,
      38,
      45,
      15,
      29,
      40,
      48,
      16,
      31,
      43,
      51,
      17,
      33,
      45,
      54,
      18,
      35,
      48,
      57,
      19,
      37,
      51,
      60,
      19,
      38,
      53,
      63,
      20,
      40,
      56,
      66,
      21,
      43,
      59,
      70,
      22,
      45,
      62,
      74,
      24,
      47,
      65,
      77,
      25,
      49,
      68,
      81
    ];
    var EC_CODEWORDS_TABLE = [
      // L  M  Q  H
      7,
      10,
      13,
      17,
      10,
      16,
      22,
      28,
      15,
      26,
      36,
      44,
      20,
      36,
      52,
      64,
      26,
      48,
      72,
      88,
      36,
      64,
      96,
      112,
      40,
      72,
      108,
      130,
      48,
      88,
      132,
      156,
      60,
      110,
      160,
      192,
      72,
      130,
      192,
      224,
      80,
      150,
      224,
      264,
      96,
      176,
      260,
      308,
      104,
      198,
      288,
      352,
      120,
      216,
      320,
      384,
      132,
      240,
      360,
      432,
      144,
      280,
      408,
      480,
      168,
      308,
      448,
      532,
      180,
      338,
      504,
      588,
      196,
      364,
      546,
      650,
      224,
      416,
      600,
      700,
      224,
      442,
      644,
      750,
      252,
      476,
      690,
      816,
      270,
      504,
      750,
      900,
      300,
      560,
      810,
      960,
      312,
      588,
      870,
      1050,
      336,
      644,
      952,
      1110,
      360,
      700,
      1020,
      1200,
      390,
      728,
      1050,
      1260,
      420,
      784,
      1140,
      1350,
      450,
      812,
      1200,
      1440,
      480,
      868,
      1290,
      1530,
      510,
      924,
      1350,
      1620,
      540,
      980,
      1440,
      1710,
      570,
      1036,
      1530,
      1800,
      570,
      1064,
      1590,
      1890,
      600,
      1120,
      1680,
      1980,
      630,
      1204,
      1770,
      2100,
      660,
      1260,
      1860,
      2220,
      720,
      1316,
      1950,
      2310,
      750,
      1372,
      2040,
      2430
    ];
    exports.getBlocksCount = function getBlocksCount(version, errorCorrectionLevel) {
      switch (errorCorrectionLevel) {
        case ECLevel.L:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 0];
        case ECLevel.M:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 1];
        case ECLevel.Q:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 2];
        case ECLevel.H:
          return EC_BLOCKS_TABLE[(version - 1) * 4 + 3];
        default:
          return void 0;
      }
    };
    exports.getTotalCodewordsCount = function getTotalCodewordsCount(version, errorCorrectionLevel) {
      switch (errorCorrectionLevel) {
        case ECLevel.L:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 0];
        case ECLevel.M:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 1];
        case ECLevel.Q:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 2];
        case ECLevel.H:
          return EC_CODEWORDS_TABLE[(version - 1) * 4 + 3];
        default:
          return void 0;
      }
    };
  }
});

// node_modules/qrcode/lib/core/galois-field.js
var require_galois_field = __commonJS({
  "node_modules/qrcode/lib/core/galois-field.js"(exports) {
    var EXP_TABLE = new Uint8Array(512);
    var LOG_TABLE = new Uint8Array(256);
    (function initTables() {
      let x2 = 1;
      for (let i2 = 0; i2 < 255; i2++) {
        EXP_TABLE[i2] = x2;
        LOG_TABLE[x2] = i2;
        x2 <<= 1;
        if (x2 & 256) {
          x2 ^= 285;
        }
      }
      for (let i2 = 255; i2 < 512; i2++) {
        EXP_TABLE[i2] = EXP_TABLE[i2 - 255];
      }
    })();
    exports.log = function log(n) {
      if (n < 1) throw new Error("log(" + n + ")");
      return LOG_TABLE[n];
    };
    exports.exp = function exp(n) {
      return EXP_TABLE[n];
    };
    exports.mul = function mul(x2, y) {
      if (x2 === 0 || y === 0) return 0;
      return EXP_TABLE[LOG_TABLE[x2] + LOG_TABLE[y]];
    };
  }
});

// node_modules/qrcode/lib/core/polynomial.js
var require_polynomial = __commonJS({
  "node_modules/qrcode/lib/core/polynomial.js"(exports) {
    var GF = require_galois_field();
    exports.mul = function mul(p1, p2) {
      const coeff = new Uint8Array(p1.length + p2.length - 1);
      for (let i2 = 0; i2 < p1.length; i2++) {
        for (let j = 0; j < p2.length; j++) {
          coeff[i2 + j] ^= GF.mul(p1[i2], p2[j]);
        }
      }
      return coeff;
    };
    exports.mod = function mod(divident, divisor) {
      let result = new Uint8Array(divident);
      while (result.length - divisor.length >= 0) {
        const coeff = result[0];
        for (let i2 = 0; i2 < divisor.length; i2++) {
          result[i2] ^= GF.mul(divisor[i2], coeff);
        }
        let offset = 0;
        while (offset < result.length && result[offset] === 0) offset++;
        result = result.slice(offset);
      }
      return result;
    };
    exports.generateECPolynomial = function generateECPolynomial(degree) {
      let poly = new Uint8Array([1]);
      for (let i2 = 0; i2 < degree; i2++) {
        poly = exports.mul(poly, new Uint8Array([1, GF.exp(i2)]));
      }
      return poly;
    };
  }
});

// node_modules/qrcode/lib/core/reed-solomon-encoder.js
var require_reed_solomon_encoder = __commonJS({
  "node_modules/qrcode/lib/core/reed-solomon-encoder.js"(exports, module2) {
    var Polynomial = require_polynomial();
    function ReedSolomonEncoder(degree) {
      this.genPoly = void 0;
      this.degree = degree;
      if (this.degree) this.initialize(this.degree);
    }
    ReedSolomonEncoder.prototype.initialize = function initialize(degree) {
      this.degree = degree;
      this.genPoly = Polynomial.generateECPolynomial(this.degree);
    };
    ReedSolomonEncoder.prototype.encode = function encode(data) {
      if (!this.genPoly) {
        throw new Error("Encoder not initialized");
      }
      const paddedData = new Uint8Array(data.length + this.degree);
      paddedData.set(data);
      const remainder = Polynomial.mod(paddedData, this.genPoly);
      const start = this.degree - remainder.length;
      if (start > 0) {
        const buff = new Uint8Array(this.degree);
        buff.set(remainder, start);
        return buff;
      }
      return remainder;
    };
    module2.exports = ReedSolomonEncoder;
  }
});

// node_modules/qrcode/lib/core/version-check.js
var require_version_check = __commonJS({
  "node_modules/qrcode/lib/core/version-check.js"(exports) {
    exports.isValid = function isValid(version) {
      return !isNaN(version) && version >= 1 && version <= 40;
    };
  }
});

// node_modules/qrcode/lib/core/regex.js
var require_regex = __commonJS({
  "node_modules/qrcode/lib/core/regex.js"(exports) {
    var numeric = "[0-9]+";
    var alphanumeric = "[A-Z $%*+\\-./:]+";
    var kanji = "(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";
    kanji = kanji.replace(/u/g, "\\u");
    var byte = "(?:(?![A-Z0-9 $%*+\\-./:]|" + kanji + ")(?:.|[\r\n]))+";
    exports.KANJI = new RegExp(kanji, "g");
    exports.BYTE_KANJI = new RegExp("[^A-Z0-9 $%*+\\-./:]+", "g");
    exports.BYTE = new RegExp(byte, "g");
    exports.NUMERIC = new RegExp(numeric, "g");
    exports.ALPHANUMERIC = new RegExp(alphanumeric, "g");
    var TEST_KANJI = new RegExp("^" + kanji + "$");
    var TEST_NUMERIC = new RegExp("^" + numeric + "$");
    var TEST_ALPHANUMERIC = new RegExp("^[A-Z0-9 $%*+\\-./:]+$");
    exports.testKanji = function testKanji(str) {
      return TEST_KANJI.test(str);
    };
    exports.testNumeric = function testNumeric(str) {
      return TEST_NUMERIC.test(str);
    };
    exports.testAlphanumeric = function testAlphanumeric(str) {
      return TEST_ALPHANUMERIC.test(str);
    };
  }
});

// node_modules/qrcode/lib/core/mode.js
var require_mode = __commonJS({
  "node_modules/qrcode/lib/core/mode.js"(exports) {
    var VersionCheck = require_version_check();
    var Regex = require_regex();
    exports.NUMERIC = {
      id: "Numeric",
      bit: 1 << 0,
      ccBits: [10, 12, 14]
    };
    exports.ALPHANUMERIC = {
      id: "Alphanumeric",
      bit: 1 << 1,
      ccBits: [9, 11, 13]
    };
    exports.BYTE = {
      id: "Byte",
      bit: 1 << 2,
      ccBits: [8, 16, 16]
    };
    exports.KANJI = {
      id: "Kanji",
      bit: 1 << 3,
      ccBits: [8, 10, 12]
    };
    exports.MIXED = {
      bit: -1
    };
    exports.getCharCountIndicator = function getCharCountIndicator(mode, version) {
      if (!mode.ccBits) throw new Error("Invalid mode: " + mode);
      if (!VersionCheck.isValid(version)) {
        throw new Error("Invalid version: " + version);
      }
      if (version >= 1 && version < 10) return mode.ccBits[0];
      else if (version < 27) return mode.ccBits[1];
      return mode.ccBits[2];
    };
    exports.getBestModeForData = function getBestModeForData(dataStr) {
      if (Regex.testNumeric(dataStr)) return exports.NUMERIC;
      else if (Regex.testAlphanumeric(dataStr)) return exports.ALPHANUMERIC;
      else if (Regex.testKanji(dataStr)) return exports.KANJI;
      else return exports.BYTE;
    };
    exports.toString = function toString(mode) {
      if (mode && mode.id) return mode.id;
      throw new Error("Invalid mode");
    };
    exports.isValid = function isValid(mode) {
      return mode && mode.bit && mode.ccBits;
    };
    function fromString(string) {
      if (typeof string !== "string") {
        throw new Error("Param is not a string");
      }
      const lcStr = string.toLowerCase();
      switch (lcStr) {
        case "numeric":
          return exports.NUMERIC;
        case "alphanumeric":
          return exports.ALPHANUMERIC;
        case "kanji":
          return exports.KANJI;
        case "byte":
          return exports.BYTE;
        default:
          throw new Error("Unknown mode: " + string);
      }
    }
    exports.from = function from2(value, defaultValue) {
      if (exports.isValid(value)) {
        return value;
      }
      try {
        return fromString(value);
      } catch (e) {
        return defaultValue;
      }
    };
  }
});

// node_modules/qrcode/lib/core/version.js
var require_version = __commonJS({
  "node_modules/qrcode/lib/core/version.js"(exports) {
    var Utils = require_utils();
    var ECCode = require_error_correction_code();
    var ECLevel = require_error_correction_level();
    var Mode = require_mode();
    var VersionCheck = require_version_check();
    var G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
    var G18_BCH = Utils.getBCHDigit(G18);
    function getBestVersionForDataLength(mode, length2, errorCorrectionLevel) {
      for (let currentVersion = 1; currentVersion <= 40; currentVersion++) {
        if (length2 <= exports.getCapacity(currentVersion, errorCorrectionLevel, mode)) {
          return currentVersion;
        }
      }
      return void 0;
    }
    function getReservedBitsCount(mode, version) {
      return Mode.getCharCountIndicator(mode, version) + 4;
    }
    function getTotalBitsFromDataArray(segments, version) {
      let totalBits = 0;
      segments.forEach(function(data) {
        const reservedBits = getReservedBitsCount(data.mode, version);
        totalBits += reservedBits + data.getBitsLength();
      });
      return totalBits;
    }
    function getBestVersionForMixedData(segments, errorCorrectionLevel) {
      for (let currentVersion = 1; currentVersion <= 40; currentVersion++) {
        const length2 = getTotalBitsFromDataArray(segments, currentVersion);
        if (length2 <= exports.getCapacity(currentVersion, errorCorrectionLevel, Mode.MIXED)) {
          return currentVersion;
        }
      }
      return void 0;
    }
    exports.from = function from2(value, defaultValue) {
      if (VersionCheck.isValid(value)) {
        return parseInt(value, 10);
      }
      return defaultValue;
    };
    exports.getCapacity = function getCapacity(version, errorCorrectionLevel, mode) {
      if (!VersionCheck.isValid(version)) {
        throw new Error("Invalid QR Code version");
      }
      if (typeof mode === "undefined") mode = Mode.BYTE;
      const totalCodewords = Utils.getSymbolTotalCodewords(version);
      const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
      const dataTotalCodewordsBits = (totalCodewords - ecTotalCodewords) * 8;
      if (mode === Mode.MIXED) return dataTotalCodewordsBits;
      const usableBits = dataTotalCodewordsBits - getReservedBitsCount(mode, version);
      switch (mode) {
        case Mode.NUMERIC:
          return Math.floor(usableBits / 10 * 3);
        case Mode.ALPHANUMERIC:
          return Math.floor(usableBits / 11 * 2);
        case Mode.KANJI:
          return Math.floor(usableBits / 13);
        case Mode.BYTE:
        default:
          return Math.floor(usableBits / 8);
      }
    };
    exports.getBestVersionForData = function getBestVersionForData(data, errorCorrectionLevel) {
      let seg;
      const ecl = ECLevel.from(errorCorrectionLevel, ECLevel.M);
      if (Array.isArray(data)) {
        if (data.length > 1) {
          return getBestVersionForMixedData(data, ecl);
        }
        if (data.length === 0) {
          return 1;
        }
        seg = data[0];
      } else {
        seg = data;
      }
      return getBestVersionForDataLength(seg.mode, seg.getLength(), ecl);
    };
    exports.getEncodedBits = function getEncodedBits(version) {
      if (!VersionCheck.isValid(version) || version < 7) {
        throw new Error("Invalid QR Code version");
      }
      let d = version << 12;
      while (Utils.getBCHDigit(d) - G18_BCH >= 0) {
        d ^= G18 << Utils.getBCHDigit(d) - G18_BCH;
      }
      return version << 12 | d;
    };
  }
});

// node_modules/qrcode/lib/core/format-info.js
var require_format_info = __commonJS({
  "node_modules/qrcode/lib/core/format-info.js"(exports) {
    var Utils = require_utils();
    var G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
    var G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
    var G15_BCH = Utils.getBCHDigit(G15);
    exports.getEncodedBits = function getEncodedBits(errorCorrectionLevel, mask) {
      const data = errorCorrectionLevel.bit << 3 | mask;
      let d = data << 10;
      while (Utils.getBCHDigit(d) - G15_BCH >= 0) {
        d ^= G15 << Utils.getBCHDigit(d) - G15_BCH;
      }
      return (data << 10 | d) ^ G15_MASK;
    };
  }
});

// node_modules/qrcode/lib/core/numeric-data.js
var require_numeric_data = __commonJS({
  "node_modules/qrcode/lib/core/numeric-data.js"(exports, module2) {
    var Mode = require_mode();
    function NumericData(data) {
      this.mode = Mode.NUMERIC;
      this.data = data.toString();
    }
    NumericData.getBitsLength = function getBitsLength(length2) {
      return 10 * Math.floor(length2 / 3) + (length2 % 3 ? length2 % 3 * 3 + 1 : 0);
    };
    NumericData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    NumericData.prototype.getBitsLength = function getBitsLength() {
      return NumericData.getBitsLength(this.data.length);
    };
    NumericData.prototype.write = function write2(bitBuffer) {
      let i2, group, value;
      for (i2 = 0; i2 + 3 <= this.data.length; i2 += 3) {
        group = this.data.substr(i2, 3);
        value = parseInt(group, 10);
        bitBuffer.put(value, 10);
      }
      const remainingNum = this.data.length - i2;
      if (remainingNum > 0) {
        group = this.data.substr(i2);
        value = parseInt(group, 10);
        bitBuffer.put(value, remainingNum * 3 + 1);
      }
    };
    module2.exports = NumericData;
  }
});

// node_modules/qrcode/lib/core/alphanumeric-data.js
var require_alphanumeric_data = __commonJS({
  "node_modules/qrcode/lib/core/alphanumeric-data.js"(exports, module2) {
    var Mode = require_mode();
    var ALPHA_NUM_CHARS = [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "A",
      "B",
      "C",
      "D",
      "E",
      "F",
      "G",
      "H",
      "I",
      "J",
      "K",
      "L",
      "M",
      "N",
      "O",
      "P",
      "Q",
      "R",
      "S",
      "T",
      "U",
      "V",
      "W",
      "X",
      "Y",
      "Z",
      " ",
      "$",
      "%",
      "*",
      "+",
      "-",
      ".",
      "/",
      ":"
    ];
    function AlphanumericData(data) {
      this.mode = Mode.ALPHANUMERIC;
      this.data = data;
    }
    AlphanumericData.getBitsLength = function getBitsLength(length2) {
      return 11 * Math.floor(length2 / 2) + 6 * (length2 % 2);
    };
    AlphanumericData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    AlphanumericData.prototype.getBitsLength = function getBitsLength() {
      return AlphanumericData.getBitsLength(this.data.length);
    };
    AlphanumericData.prototype.write = function write2(bitBuffer) {
      let i2;
      for (i2 = 0; i2 + 2 <= this.data.length; i2 += 2) {
        let value = ALPHA_NUM_CHARS.indexOf(this.data[i2]) * 45;
        value += ALPHA_NUM_CHARS.indexOf(this.data[i2 + 1]);
        bitBuffer.put(value, 11);
      }
      if (this.data.length % 2) {
        bitBuffer.put(ALPHA_NUM_CHARS.indexOf(this.data[i2]), 6);
      }
    };
    module2.exports = AlphanumericData;
  }
});

// node_modules/qrcode/lib/core/byte-data.js
var require_byte_data = __commonJS({
  "node_modules/qrcode/lib/core/byte-data.js"(exports, module2) {
    var Mode = require_mode();
    function ByteData(data) {
      this.mode = Mode.BYTE;
      if (typeof data === "string") {
        this.data = new TextEncoder().encode(data);
      } else {
        this.data = new Uint8Array(data);
      }
    }
    ByteData.getBitsLength = function getBitsLength(length2) {
      return length2 * 8;
    };
    ByteData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    ByteData.prototype.getBitsLength = function getBitsLength() {
      return ByteData.getBitsLength(this.data.length);
    };
    ByteData.prototype.write = function(bitBuffer) {
      for (let i2 = 0, l = this.data.length; i2 < l; i2++) {
        bitBuffer.put(this.data[i2], 8);
      }
    };
    module2.exports = ByteData;
  }
});

// node_modules/qrcode/lib/core/kanji-data.js
var require_kanji_data = __commonJS({
  "node_modules/qrcode/lib/core/kanji-data.js"(exports, module2) {
    var Mode = require_mode();
    var Utils = require_utils();
    function KanjiData(data) {
      this.mode = Mode.KANJI;
      this.data = data;
    }
    KanjiData.getBitsLength = function getBitsLength(length2) {
      return length2 * 13;
    };
    KanjiData.prototype.getLength = function getLength() {
      return this.data.length;
    };
    KanjiData.prototype.getBitsLength = function getBitsLength() {
      return KanjiData.getBitsLength(this.data.length);
    };
    KanjiData.prototype.write = function(bitBuffer) {
      let i2;
      for (i2 = 0; i2 < this.data.length; i2++) {
        let value = Utils.toSJIS(this.data[i2]);
        if (value >= 33088 && value <= 40956) {
          value -= 33088;
        } else if (value >= 57408 && value <= 60351) {
          value -= 49472;
        } else {
          throw new Error(
            "Invalid SJIS character: " + this.data[i2] + "\nMake sure your charset is UTF-8"
          );
        }
        value = (value >>> 8 & 255) * 192 + (value & 255);
        bitBuffer.put(value, 13);
      }
    };
    module2.exports = KanjiData;
  }
});

// node_modules/dijkstrajs/dijkstra.js
var require_dijkstra = __commonJS({
  "node_modules/dijkstrajs/dijkstra.js"(exports, module2) {
    "use strict";
    var dijkstra = {
      single_source_shortest_paths: function(graph, s, d) {
        var predecessors = {};
        var costs = {};
        costs[s] = 0;
        var open = dijkstra.PriorityQueue.make();
        open.push(s, 0);
        var closest, u, v, cost_of_s_to_u, adjacent_nodes, cost_of_e, cost_of_s_to_u_plus_cost_of_e, cost_of_s_to_v, first_visit;
        while (!open.empty()) {
          closest = open.pop();
          u = closest.value;
          cost_of_s_to_u = closest.cost;
          adjacent_nodes = graph[u] || {};
          for (v in adjacent_nodes) {
            if (adjacent_nodes.hasOwnProperty(v)) {
              cost_of_e = adjacent_nodes[v];
              cost_of_s_to_u_plus_cost_of_e = cost_of_s_to_u + cost_of_e;
              cost_of_s_to_v = costs[v];
              first_visit = typeof costs[v] === "undefined";
              if (first_visit || cost_of_s_to_v > cost_of_s_to_u_plus_cost_of_e) {
                costs[v] = cost_of_s_to_u_plus_cost_of_e;
                open.push(v, cost_of_s_to_u_plus_cost_of_e);
                predecessors[v] = u;
              }
            }
          }
        }
        if (typeof d !== "undefined" && typeof costs[d] === "undefined") {
          var msg = ["Could not find a path from ", s, " to ", d, "."].join("");
          throw new Error(msg);
        }
        return predecessors;
      },
      extract_shortest_path_from_predecessor_list: function(predecessors, d) {
        var nodes = [];
        var u = d;
        var predecessor;
        while (u) {
          nodes.push(u);
          predecessor = predecessors[u];
          u = predecessors[u];
        }
        nodes.reverse();
        return nodes;
      },
      find_path: function(graph, s, d) {
        var predecessors = dijkstra.single_source_shortest_paths(graph, s, d);
        return dijkstra.extract_shortest_path_from_predecessor_list(
          predecessors,
          d
        );
      },
      /**
       * A very naive priority queue implementation.
       */
      PriorityQueue: {
        make: function(opts) {
          var T = dijkstra.PriorityQueue, t = {}, key;
          opts = opts || {};
          for (key in T) {
            if (T.hasOwnProperty(key)) {
              t[key] = T[key];
            }
          }
          t.queue = [];
          t.sorter = opts.sorter || T.default_sorter;
          return t;
        },
        default_sorter: function(a, b) {
          return a.cost - b.cost;
        },
        /**
         * Add a new item to the queue and ensure the highest priority element
         * is at the front of the queue.
         */
        push: function(value, cost) {
          var item = { value, cost };
          this.queue.push(item);
          this.queue.sort(this.sorter);
        },
        /**
         * Return the highest priority element in the queue.
         */
        pop: function() {
          return this.queue.shift();
        },
        empty: function() {
          return this.queue.length === 0;
        }
      }
    };
    if (typeof module2 !== "undefined") {
      module2.exports = dijkstra;
    }
  }
});

// node_modules/qrcode/lib/core/segments.js
var require_segments = __commonJS({
  "node_modules/qrcode/lib/core/segments.js"(exports) {
    var Mode = require_mode();
    var NumericData = require_numeric_data();
    var AlphanumericData = require_alphanumeric_data();
    var ByteData = require_byte_data();
    var KanjiData = require_kanji_data();
    var Regex = require_regex();
    var Utils = require_utils();
    var dijkstra = require_dijkstra();
    function getStringByteLength(str) {
      return unescape(encodeURIComponent(str)).length;
    }
    function getSegments(regex, mode, str) {
      const segments = [];
      let result;
      while ((result = regex.exec(str)) !== null) {
        segments.push({
          data: result[0],
          index: result.index,
          mode,
          length: result[0].length
        });
      }
      return segments;
    }
    function getSegmentsFromString(dataStr) {
      const numSegs = getSegments(Regex.NUMERIC, Mode.NUMERIC, dataStr);
      const alphaNumSegs = getSegments(Regex.ALPHANUMERIC, Mode.ALPHANUMERIC, dataStr);
      let byteSegs;
      let kanjiSegs;
      if (Utils.isKanjiModeEnabled()) {
        byteSegs = getSegments(Regex.BYTE, Mode.BYTE, dataStr);
        kanjiSegs = getSegments(Regex.KANJI, Mode.KANJI, dataStr);
      } else {
        byteSegs = getSegments(Regex.BYTE_KANJI, Mode.BYTE, dataStr);
        kanjiSegs = [];
      }
      const segs = numSegs.concat(alphaNumSegs, byteSegs, kanjiSegs);
      return segs.sort(function(s1, s2) {
        return s1.index - s2.index;
      }).map(function(obj) {
        return {
          data: obj.data,
          mode: obj.mode,
          length: obj.length
        };
      });
    }
    function getSegmentBitsLength(length2, mode) {
      switch (mode) {
        case Mode.NUMERIC:
          return NumericData.getBitsLength(length2);
        case Mode.ALPHANUMERIC:
          return AlphanumericData.getBitsLength(length2);
        case Mode.KANJI:
          return KanjiData.getBitsLength(length2);
        case Mode.BYTE:
          return ByteData.getBitsLength(length2);
      }
    }
    function mergeSegments(segs) {
      return segs.reduce(function(acc, curr) {
        const prevSeg = acc.length - 1 >= 0 ? acc[acc.length - 1] : null;
        if (prevSeg && prevSeg.mode === curr.mode) {
          acc[acc.length - 1].data += curr.data;
          return acc;
        }
        acc.push(curr);
        return acc;
      }, []);
    }
    function buildNodes(segs) {
      const nodes = [];
      for (let i2 = 0; i2 < segs.length; i2++) {
        const seg = segs[i2];
        switch (seg.mode) {
          case Mode.NUMERIC:
            nodes.push([
              seg,
              { data: seg.data, mode: Mode.ALPHANUMERIC, length: seg.length },
              { data: seg.data, mode: Mode.BYTE, length: seg.length }
            ]);
            break;
          case Mode.ALPHANUMERIC:
            nodes.push([
              seg,
              { data: seg.data, mode: Mode.BYTE, length: seg.length }
            ]);
            break;
          case Mode.KANJI:
            nodes.push([
              seg,
              { data: seg.data, mode: Mode.BYTE, length: getStringByteLength(seg.data) }
            ]);
            break;
          case Mode.BYTE:
            nodes.push([
              { data: seg.data, mode: Mode.BYTE, length: getStringByteLength(seg.data) }
            ]);
        }
      }
      return nodes;
    }
    function buildGraph(nodes, version) {
      const table = {};
      const graph = { start: {} };
      let prevNodeIds = ["start"];
      for (let i2 = 0; i2 < nodes.length; i2++) {
        const nodeGroup = nodes[i2];
        const currentNodeIds = [];
        for (let j = 0; j < nodeGroup.length; j++) {
          const node = nodeGroup[j];
          const key = "" + i2 + j;
          currentNodeIds.push(key);
          table[key] = { node, lastCount: 0 };
          graph[key] = {};
          for (let n = 0; n < prevNodeIds.length; n++) {
            const prevNodeId = prevNodeIds[n];
            if (table[prevNodeId] && table[prevNodeId].node.mode === node.mode) {
              graph[prevNodeId][key] = getSegmentBitsLength(table[prevNodeId].lastCount + node.length, node.mode) - getSegmentBitsLength(table[prevNodeId].lastCount, node.mode);
              table[prevNodeId].lastCount += node.length;
            } else {
              if (table[prevNodeId]) table[prevNodeId].lastCount = node.length;
              graph[prevNodeId][key] = getSegmentBitsLength(node.length, node.mode) + 4 + Mode.getCharCountIndicator(node.mode, version);
            }
          }
        }
        prevNodeIds = currentNodeIds;
      }
      for (let n = 0; n < prevNodeIds.length; n++) {
        graph[prevNodeIds[n]].end = 0;
      }
      return { map: graph, table };
    }
    function buildSingleSegment(data, modesHint) {
      let mode;
      const bestMode = Mode.getBestModeForData(data);
      mode = Mode.from(modesHint, bestMode);
      if (mode !== Mode.BYTE && mode.bit < bestMode.bit) {
        throw new Error('"' + data + '" cannot be encoded with mode ' + Mode.toString(mode) + ".\n Suggested mode is: " + Mode.toString(bestMode));
      }
      if (mode === Mode.KANJI && !Utils.isKanjiModeEnabled()) {
        mode = Mode.BYTE;
      }
      switch (mode) {
        case Mode.NUMERIC:
          return new NumericData(data);
        case Mode.ALPHANUMERIC:
          return new AlphanumericData(data);
        case Mode.KANJI:
          return new KanjiData(data);
        case Mode.BYTE:
          return new ByteData(data);
      }
    }
    exports.fromArray = function fromArray(array) {
      return array.reduce(function(acc, seg) {
        if (typeof seg === "string") {
          acc.push(buildSingleSegment(seg, null));
        } else if (seg.data) {
          acc.push(buildSingleSegment(seg.data, seg.mode));
        }
        return acc;
      }, []);
    };
    exports.fromString = function fromString(data, version) {
      const segs = getSegmentsFromString(data, Utils.isKanjiModeEnabled());
      const nodes = buildNodes(segs);
      const graph = buildGraph(nodes, version);
      const path = dijkstra.find_path(graph.map, "start", "end");
      const optimizedSegs = [];
      for (let i2 = 1; i2 < path.length - 1; i2++) {
        optimizedSegs.push(graph.table[path[i2]].node);
      }
      return exports.fromArray(mergeSegments(optimizedSegs));
    };
    exports.rawSplit = function rawSplit(data) {
      return exports.fromArray(
        getSegmentsFromString(data, Utils.isKanjiModeEnabled())
      );
    };
  }
});

// node_modules/qrcode/lib/core/qrcode.js
var require_qrcode = __commonJS({
  "node_modules/qrcode/lib/core/qrcode.js"(exports) {
    var Utils = require_utils();
    var ECLevel = require_error_correction_level();
    var BitBuffer = require_bit_buffer();
    var BitMatrix = require_bit_matrix();
    var AlignmentPattern = require_alignment_pattern();
    var FinderPattern = require_finder_pattern();
    var MaskPattern = require_mask_pattern();
    var ECCode = require_error_correction_code();
    var ReedSolomonEncoder = require_reed_solomon_encoder();
    var Version = require_version();
    var FormatInfo = require_format_info();
    var Mode = require_mode();
    var Segments = require_segments();
    function setupFinderPattern(matrix, version) {
      const size2 = matrix.size;
      const pos = FinderPattern.getPositions(version);
      for (let i2 = 0; i2 < pos.length; i2++) {
        const row = pos[i2][0];
        const col = pos[i2][1];
        for (let r = -1; r <= 7; r++) {
          if (row + r <= -1 || size2 <= row + r) continue;
          for (let c = -1; c <= 7; c++) {
            if (col + c <= -1 || size2 <= col + c) continue;
            if (r >= 0 && r <= 6 && (c === 0 || c === 6) || c >= 0 && c <= 6 && (r === 0 || r === 6) || r >= 2 && r <= 4 && c >= 2 && c <= 4) {
              matrix.set(row + r, col + c, true, true);
            } else {
              matrix.set(row + r, col + c, false, true);
            }
          }
        }
      }
    }
    function setupTimingPattern(matrix) {
      const size2 = matrix.size;
      for (let r = 8; r < size2 - 8; r++) {
        const value = r % 2 === 0;
        matrix.set(r, 6, value, true);
        matrix.set(6, r, value, true);
      }
    }
    function setupAlignmentPattern(matrix, version) {
      const pos = AlignmentPattern.getPositions(version);
      for (let i2 = 0; i2 < pos.length; i2++) {
        const row = pos[i2][0];
        const col = pos[i2][1];
        for (let r = -2; r <= 2; r++) {
          for (let c = -2; c <= 2; c++) {
            if (r === -2 || r === 2 || c === -2 || c === 2 || r === 0 && c === 0) {
              matrix.set(row + r, col + c, true, true);
            } else {
              matrix.set(row + r, col + c, false, true);
            }
          }
        }
      }
    }
    function setupVersionInfo(matrix, version) {
      const size2 = matrix.size;
      const bits2 = Version.getEncodedBits(version);
      let row, col, mod;
      for (let i2 = 0; i2 < 18; i2++) {
        row = Math.floor(i2 / 3);
        col = i2 % 3 + size2 - 8 - 3;
        mod = (bits2 >> i2 & 1) === 1;
        matrix.set(row, col, mod, true);
        matrix.set(col, row, mod, true);
      }
    }
    function setupFormatInfo(matrix, errorCorrectionLevel, maskPattern) {
      const size2 = matrix.size;
      const bits2 = FormatInfo.getEncodedBits(errorCorrectionLevel, maskPattern);
      let i2, mod;
      for (i2 = 0; i2 < 15; i2++) {
        mod = (bits2 >> i2 & 1) === 1;
        if (i2 < 6) {
          matrix.set(i2, 8, mod, true);
        } else if (i2 < 8) {
          matrix.set(i2 + 1, 8, mod, true);
        } else {
          matrix.set(size2 - 15 + i2, 8, mod, true);
        }
        if (i2 < 8) {
          matrix.set(8, size2 - i2 - 1, mod, true);
        } else if (i2 < 9) {
          matrix.set(8, 15 - i2 - 1 + 1, mod, true);
        } else {
          matrix.set(8, 15 - i2 - 1, mod, true);
        }
      }
      matrix.set(size2 - 8, 8, 1, true);
    }
    function setupData(matrix, data) {
      const size2 = matrix.size;
      let inc = -1;
      let row = size2 - 1;
      let bitIndex = 7;
      let byteIndex = 0;
      for (let col = size2 - 1; col > 0; col -= 2) {
        if (col === 6) col--;
        while (true) {
          for (let c = 0; c < 2; c++) {
            if (!matrix.isReserved(row, col - c)) {
              let dark = false;
              if (byteIndex < data.length) {
                dark = (data[byteIndex] >>> bitIndex & 1) === 1;
              }
              matrix.set(row, col - c, dark);
              bitIndex--;
              if (bitIndex === -1) {
                byteIndex++;
                bitIndex = 7;
              }
            }
          }
          row += inc;
          if (row < 0 || size2 <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    }
    function createData(version, errorCorrectionLevel, segments) {
      const buffer = new BitBuffer();
      segments.forEach(function(data) {
        buffer.put(data.mode.bit, 4);
        buffer.put(data.getLength(), Mode.getCharCountIndicator(data.mode, version));
        data.write(buffer);
      });
      const totalCodewords = Utils.getSymbolTotalCodewords(version);
      const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
      const dataTotalCodewordsBits = (totalCodewords - ecTotalCodewords) * 8;
      if (buffer.getLengthInBits() + 4 <= dataTotalCodewordsBits) {
        buffer.put(0, 4);
      }
      while (buffer.getLengthInBits() % 8 !== 0) {
        buffer.putBit(0);
      }
      const remainingByte = (dataTotalCodewordsBits - buffer.getLengthInBits()) / 8;
      for (let i2 = 0; i2 < remainingByte; i2++) {
        buffer.put(i2 % 2 ? 17 : 236, 8);
      }
      return createCodewords(buffer, version, errorCorrectionLevel);
    }
    function createCodewords(bitBuffer, version, errorCorrectionLevel) {
      const totalCodewords = Utils.getSymbolTotalCodewords(version);
      const ecTotalCodewords = ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
      const dataTotalCodewords = totalCodewords - ecTotalCodewords;
      const ecTotalBlocks = ECCode.getBlocksCount(version, errorCorrectionLevel);
      const blocksInGroup2 = totalCodewords % ecTotalBlocks;
      const blocksInGroup1 = ecTotalBlocks - blocksInGroup2;
      const totalCodewordsInGroup1 = Math.floor(totalCodewords / ecTotalBlocks);
      const dataCodewordsInGroup1 = Math.floor(dataTotalCodewords / ecTotalBlocks);
      const dataCodewordsInGroup2 = dataCodewordsInGroup1 + 1;
      const ecCount = totalCodewordsInGroup1 - dataCodewordsInGroup1;
      const rs = new ReedSolomonEncoder(ecCount);
      let offset = 0;
      const dcData = new Array(ecTotalBlocks);
      const ecData = new Array(ecTotalBlocks);
      let maxDataSize = 0;
      const buffer = new Uint8Array(bitBuffer.buffer);
      for (let b = 0; b < ecTotalBlocks; b++) {
        const dataSize = b < blocksInGroup1 ? dataCodewordsInGroup1 : dataCodewordsInGroup2;
        dcData[b] = buffer.slice(offset, offset + dataSize);
        ecData[b] = rs.encode(dcData[b]);
        offset += dataSize;
        maxDataSize = Math.max(maxDataSize, dataSize);
      }
      const data = new Uint8Array(totalCodewords);
      let index = 0;
      let i2, r;
      for (i2 = 0; i2 < maxDataSize; i2++) {
        for (r = 0; r < ecTotalBlocks; r++) {
          if (i2 < dcData[r].length) {
            data[index++] = dcData[r][i2];
          }
        }
      }
      for (i2 = 0; i2 < ecCount; i2++) {
        for (r = 0; r < ecTotalBlocks; r++) {
          data[index++] = ecData[r][i2];
        }
      }
      return data;
    }
    function createSymbol(data, version, errorCorrectionLevel, maskPattern) {
      let segments;
      if (Array.isArray(data)) {
        segments = Segments.fromArray(data);
      } else if (typeof data === "string") {
        let estimatedVersion = version;
        if (!estimatedVersion) {
          const rawSegments = Segments.rawSplit(data);
          estimatedVersion = Version.getBestVersionForData(rawSegments, errorCorrectionLevel);
        }
        segments = Segments.fromString(data, estimatedVersion || 40);
      } else {
        throw new Error("Invalid data");
      }
      const bestVersion = Version.getBestVersionForData(segments, errorCorrectionLevel);
      if (!bestVersion) {
        throw new Error("The amount of data is too big to be stored in a QR Code");
      }
      if (!version) {
        version = bestVersion;
      } else if (version < bestVersion) {
        throw new Error(
          "\nThe chosen QR Code version cannot contain this amount of data.\nMinimum version required to store current data is: " + bestVersion + ".\n"
        );
      }
      const dataBits = createData(version, errorCorrectionLevel, segments);
      const moduleCount = Utils.getSymbolSize(version);
      const modules = new BitMatrix(moduleCount);
      setupFinderPattern(modules, version);
      setupTimingPattern(modules);
      setupAlignmentPattern(modules, version);
      setupFormatInfo(modules, errorCorrectionLevel, 0);
      if (version >= 7) {
        setupVersionInfo(modules, version);
      }
      setupData(modules, dataBits);
      if (isNaN(maskPattern)) {
        maskPattern = MaskPattern.getBestMask(
          modules,
          setupFormatInfo.bind(null, modules, errorCorrectionLevel)
        );
      }
      MaskPattern.applyMask(maskPattern, modules);
      setupFormatInfo(modules, errorCorrectionLevel, maskPattern);
      return {
        modules,
        version,
        errorCorrectionLevel,
        maskPattern,
        segments
      };
    }
    exports.create = function create7(data, options) {
      if (typeof data === "undefined" || data === "") {
        throw new Error("No input text");
      }
      let errorCorrectionLevel = ECLevel.M;
      let version;
      let mask;
      if (typeof options !== "undefined") {
        errorCorrectionLevel = ECLevel.from(options.errorCorrectionLevel, ECLevel.M);
        version = Version.from(options.version);
        mask = MaskPattern.from(options.maskPattern);
        if (options.toSJISFunc) {
          Utils.setToSJISFunction(options.toSJISFunc);
        }
      }
      return createSymbol(data, version, errorCorrectionLevel, mask);
    };
  }
});

// node_modules/qrcode/lib/renderer/utils.js
var require_utils2 = __commonJS({
  "node_modules/qrcode/lib/renderer/utils.js"(exports) {
    function hex2rgba(hex) {
      if (typeof hex === "number") {
        hex = hex.toString();
      }
      if (typeof hex !== "string") {
        throw new Error("Color should be defined as hex string");
      }
      let hexCode = hex.slice().replace("#", "").split("");
      if (hexCode.length < 3 || hexCode.length === 5 || hexCode.length > 8) {
        throw new Error("Invalid hex color: " + hex);
      }
      if (hexCode.length === 3 || hexCode.length === 4) {
        hexCode = Array.prototype.concat.apply([], hexCode.map(function(c) {
          return [c, c];
        }));
      }
      if (hexCode.length === 6) hexCode.push("F", "F");
      const hexValue = parseInt(hexCode.join(""), 16);
      return {
        r: hexValue >> 24 & 255,
        g: hexValue >> 16 & 255,
        b: hexValue >> 8 & 255,
        a: hexValue & 255,
        hex: "#" + hexCode.slice(0, 6).join("")
      };
    }
    exports.getOptions = function getOptions(options) {
      if (!options) options = {};
      if (!options.color) options.color = {};
      const margin = typeof options.margin === "undefined" || options.margin === null || options.margin < 0 ? 4 : options.margin;
      const width = options.width && options.width >= 21 ? options.width : void 0;
      const scale = options.scale || 4;
      return {
        width,
        scale: width ? 4 : scale,
        margin,
        color: {
          dark: hex2rgba(options.color.dark || "#000000ff"),
          light: hex2rgba(options.color.light || "#ffffffff")
        },
        type: options.type,
        rendererOpts: options.rendererOpts || {}
      };
    };
    exports.getScale = function getScale(qrSize, opts) {
      return opts.width && opts.width >= qrSize + opts.margin * 2 ? opts.width / (qrSize + opts.margin * 2) : opts.scale;
    };
    exports.getImageWidth = function getImageWidth(qrSize, opts) {
      const scale = exports.getScale(qrSize, opts);
      return Math.floor((qrSize + opts.margin * 2) * scale);
    };
    exports.qrToImageData = function qrToImageData(imgData, qr, opts) {
      const size2 = qr.modules.size;
      const data = qr.modules.data;
      const scale = exports.getScale(size2, opts);
      const symbolSize = Math.floor((size2 + opts.margin * 2) * scale);
      const scaledMargin = opts.margin * scale;
      const palette = [opts.color.light, opts.color.dark];
      for (let i2 = 0; i2 < symbolSize; i2++) {
        for (let j = 0; j < symbolSize; j++) {
          let posDst = (i2 * symbolSize + j) * 4;
          let pxColor = opts.color.light;
          if (i2 >= scaledMargin && j >= scaledMargin && i2 < symbolSize - scaledMargin && j < symbolSize - scaledMargin) {
            const iSrc = Math.floor((i2 - scaledMargin) / scale);
            const jSrc = Math.floor((j - scaledMargin) / scale);
            pxColor = palette[data[iSrc * size2 + jSrc] ? 1 : 0];
          }
          imgData[posDst++] = pxColor.r;
          imgData[posDst++] = pxColor.g;
          imgData[posDst++] = pxColor.b;
          imgData[posDst] = pxColor.a;
        }
      }
    };
  }
});

// node_modules/qrcode/lib/renderer/canvas.js
var require_canvas = __commonJS({
  "node_modules/qrcode/lib/renderer/canvas.js"(exports) {
    var Utils = require_utils2();
    function clearCanvas(ctx, canvas, size2) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!canvas.style) canvas.style = {};
      canvas.height = size2;
      canvas.width = size2;
      canvas.style.height = size2 + "px";
      canvas.style.width = size2 + "px";
    }
    function getCanvasElement() {
      try {
        return document.createElement("canvas");
      } catch (e) {
        throw new Error("You need to specify a canvas element");
      }
    }
    exports.render = function render(qrData, canvas, options) {
      let opts = options;
      let canvasEl = canvas;
      if (typeof opts === "undefined" && (!canvas || !canvas.getContext)) {
        opts = canvas;
        canvas = void 0;
      }
      if (!canvas) {
        canvasEl = getCanvasElement();
      }
      opts = Utils.getOptions(opts);
      const size2 = Utils.getImageWidth(qrData.modules.size, opts);
      const ctx = canvasEl.getContext("2d");
      const image = ctx.createImageData(size2, size2);
      Utils.qrToImageData(image.data, qrData, opts);
      clearCanvas(ctx, canvasEl, size2);
      ctx.putImageData(image, 0, 0);
      return canvasEl;
    };
    exports.renderToDataURL = function renderToDataURL(qrData, canvas, options) {
      let opts = options;
      if (typeof opts === "undefined" && (!canvas || !canvas.getContext)) {
        opts = canvas;
        canvas = void 0;
      }
      if (!opts) opts = {};
      const canvasEl = exports.render(qrData, canvas, opts);
      const type = opts.type || "image/png";
      const rendererOpts = opts.rendererOpts || {};
      return canvasEl.toDataURL(type, rendererOpts.quality);
    };
  }
});

// node_modules/qrcode/lib/renderer/svg-tag.js
var require_svg_tag = __commonJS({
  "node_modules/qrcode/lib/renderer/svg-tag.js"(exports) {
    var Utils = require_utils2();
    function getColorAttrib(color, attrib) {
      const alpha = color.a / 255;
      const str = attrib + '="' + color.hex + '"';
      return alpha < 1 ? str + " " + attrib + '-opacity="' + alpha.toFixed(2).slice(1) + '"' : str;
    }
    function svgCmd(cmd, x2, y) {
      let str = cmd + x2;
      if (typeof y !== "undefined") str += " " + y;
      return str;
    }
    function qrToPath(data, size2, margin) {
      let path = "";
      let moveBy = 0;
      let newRow = false;
      let lineLength = 0;
      for (let i2 = 0; i2 < data.length; i2++) {
        const col = Math.floor(i2 % size2);
        const row = Math.floor(i2 / size2);
        if (!col && !newRow) newRow = true;
        if (data[i2]) {
          lineLength++;
          if (!(i2 > 0 && col > 0 && data[i2 - 1])) {
            path += newRow ? svgCmd("M", col + margin, 0.5 + row + margin) : svgCmd("m", moveBy, 0);
            moveBy = 0;
            newRow = false;
          }
          if (!(col + 1 < size2 && data[i2 + 1])) {
            path += svgCmd("h", lineLength);
            lineLength = 0;
          }
        } else {
          moveBy++;
        }
      }
      return path;
    }
    exports.render = function render(qrData, options, cb) {
      const opts = Utils.getOptions(options);
      const size2 = qrData.modules.size;
      const data = qrData.modules.data;
      const qrcodesize = size2 + opts.margin * 2;
      const bg = !opts.color.light.a ? "" : "<path " + getColorAttrib(opts.color.light, "fill") + ' d="M0 0h' + qrcodesize + "v" + qrcodesize + 'H0z"/>';
      const path = "<path " + getColorAttrib(opts.color.dark, "stroke") + ' d="' + qrToPath(data, size2, opts.margin) + '"/>';
      const viewBox = 'viewBox="0 0 ' + qrcodesize + " " + qrcodesize + '"';
      const width = !opts.width ? "" : 'width="' + opts.width + '" height="' + opts.width + '" ';
      const svgTag = '<svg xmlns="http://www.w3.org/2000/svg" ' + width + viewBox + ' shape-rendering="crispEdges">' + bg + path + "</svg>\n";
      if (typeof cb === "function") {
        cb(null, svgTag);
      }
      return svgTag;
    };
  }
});

// node_modules/qrcode/lib/browser.js
var require_browser = __commonJS({
  "node_modules/qrcode/lib/browser.js"(exports) {
    var canPromise = require_can_promise();
    var QRCode2 = require_qrcode();
    var CanvasRenderer = require_canvas();
    var SvgRenderer = require_svg_tag();
    function renderCanvas(renderFunc, canvas, text2, opts, cb) {
      const args2 = [].slice.call(arguments, 1);
      const argsNum = args2.length;
      const isLastArgCb = typeof args2[argsNum - 1] === "function";
      if (!isLastArgCb && !canPromise()) {
        throw new Error("Callback required as last argument");
      }
      if (isLastArgCb) {
        if (argsNum < 2) {
          throw new Error("Too few arguments provided");
        }
        if (argsNum === 2) {
          cb = text2;
          text2 = canvas;
          canvas = opts = void 0;
        } else if (argsNum === 3) {
          if (canvas.getContext && typeof cb === "undefined") {
            cb = opts;
            opts = void 0;
          } else {
            cb = opts;
            opts = text2;
            text2 = canvas;
            canvas = void 0;
          }
        }
      } else {
        if (argsNum < 1) {
          throw new Error("Too few arguments provided");
        }
        if (argsNum === 1) {
          text2 = canvas;
          canvas = opts = void 0;
        } else if (argsNum === 2 && !canvas.getContext) {
          opts = text2;
          text2 = canvas;
          canvas = void 0;
        }
        return new Promise(function(resolve, reject) {
          try {
            const data = QRCode2.create(text2, opts);
            resolve(renderFunc(data, canvas, opts));
          } catch (e) {
            reject(e);
          }
        });
      }
      try {
        const data = QRCode2.create(text2, opts);
        cb(null, renderFunc(data, canvas, opts));
      } catch (e) {
        cb(e);
      }
    }
    exports.create = QRCode2.create;
    exports.toCanvas = renderCanvas.bind(null, CanvasRenderer.render);
    exports.toDataURL = renderCanvas.bind(null, CanvasRenderer.renderToDataURL);
    exports.toString = renderCanvas.bind(null, function(data, _, opts) {
      return SvgRenderer.render(data, opts);
    });
  }
});

// node_modules/jsqr/dist/jsQR.js
var require_jsQR = __commonJS({
  "node_modules/jsqr/dist/jsQR.js"(exports, module2) {
    (function webpackUniversalModuleDefinition(root, factory) {
      if (typeof exports === "object" && typeof module2 === "object")
        module2.exports = factory();
      else if (typeof define === "function" && define.amd)
        define([], factory);
      else if (typeof exports === "object")
        exports["jsQR"] = factory();
      else
        root["jsQR"] = factory();
    })(typeof self !== "undefined" ? self : exports, function() {
      return (
        /******/
        (function(modules) {
          var installedModules = {};
          function __webpack_require__(moduleId) {
            if (installedModules[moduleId]) {
              return installedModules[moduleId].exports;
            }
            var module3 = installedModules[moduleId] = {
              /******/
              i: moduleId,
              /******/
              l: false,
              /******/
              exports: {}
              /******/
            };
            modules[moduleId].call(module3.exports, module3, module3.exports, __webpack_require__);
            module3.l = true;
            return module3.exports;
          }
          __webpack_require__.m = modules;
          __webpack_require__.c = installedModules;
          __webpack_require__.d = function(exports2, name, getter) {
            if (!__webpack_require__.o(exports2, name)) {
              Object.defineProperty(exports2, name, {
                /******/
                configurable: false,
                /******/
                enumerable: true,
                /******/
                get: getter
                /******/
              });
            }
          };
          __webpack_require__.n = function(module3) {
            var getter = module3 && module3.__esModule ? (
              /******/
              function getDefault() {
                return module3["default"];
              }
            ) : (
              /******/
              function getModuleExports() {
                return module3;
              }
            );
            __webpack_require__.d(getter, "a", getter);
            return getter;
          };
          __webpack_require__.o = function(object, property) {
            return Object.prototype.hasOwnProperty.call(object, property);
          };
          __webpack_require__.p = "";
          return __webpack_require__(__webpack_require__.s = 3);
        })([
          /* 0 */
          /***/
          (function(module3, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var BitMatrix = (
              /** @class */
              (function() {
                function BitMatrix2(data, width) {
                  this.width = width;
                  this.height = data.length / width;
                  this.data = data;
                }
                BitMatrix2.createEmpty = function(width, height) {
                  return new BitMatrix2(new Uint8ClampedArray(width * height), width);
                };
                BitMatrix2.prototype.get = function(x2, y) {
                  if (x2 < 0 || x2 >= this.width || y < 0 || y >= this.height) {
                    return false;
                  }
                  return !!this.data[y * this.width + x2];
                };
                BitMatrix2.prototype.set = function(x2, y, v) {
                  this.data[y * this.width + x2] = v ? 1 : 0;
                };
                BitMatrix2.prototype.setRegion = function(left, top, width, height, v) {
                  for (var y = top; y < top + height; y++) {
                    for (var x2 = left; x2 < left + width; x2++) {
                      this.set(x2, y, !!v);
                    }
                  }
                };
                return BitMatrix2;
              })()
            );
            exports2.BitMatrix = BitMatrix;
          }),
          /* 1 */
          /***/
          (function(module3, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var GenericGFPoly_1 = __webpack_require__(2);
            function addOrSubtractGF(a, b) {
              return a ^ b;
            }
            exports2.addOrSubtractGF = addOrSubtractGF;
            var GenericGF = (
              /** @class */
              (function() {
                function GenericGF2(primitive, size2, genBase) {
                  this.primitive = primitive;
                  this.size = size2;
                  this.generatorBase = genBase;
                  this.expTable = new Array(this.size);
                  this.logTable = new Array(this.size);
                  var x2 = 1;
                  for (var i2 = 0; i2 < this.size; i2++) {
                    this.expTable[i2] = x2;
                    x2 = x2 * 2;
                    if (x2 >= this.size) {
                      x2 = (x2 ^ this.primitive) & this.size - 1;
                    }
                  }
                  for (var i2 = 0; i2 < this.size - 1; i2++) {
                    this.logTable[this.expTable[i2]] = i2;
                  }
                  this.zero = new GenericGFPoly_1.default(this, Uint8ClampedArray.from([0]));
                  this.one = new GenericGFPoly_1.default(this, Uint8ClampedArray.from([1]));
                }
                GenericGF2.prototype.multiply = function(a, b) {
                  if (a === 0 || b === 0) {
                    return 0;
                  }
                  return this.expTable[(this.logTable[a] + this.logTable[b]) % (this.size - 1)];
                };
                GenericGF2.prototype.inverse = function(a) {
                  if (a === 0) {
                    throw new Error("Can't invert 0");
                  }
                  return this.expTable[this.size - this.logTable[a] - 1];
                };
                GenericGF2.prototype.buildMonomial = function(degree, coefficient) {
                  if (degree < 0) {
                    throw new Error("Invalid monomial degree less than 0");
                  }
                  if (coefficient === 0) {
                    return this.zero;
                  }
                  var coefficients = new Uint8ClampedArray(degree + 1);
                  coefficients[0] = coefficient;
                  return new GenericGFPoly_1.default(this, coefficients);
                };
                GenericGF2.prototype.log = function(a) {
                  if (a === 0) {
                    throw new Error("Can't take log(0)");
                  }
                  return this.logTable[a];
                };
                GenericGF2.prototype.exp = function(a) {
                  return this.expTable[a];
                };
                return GenericGF2;
              })()
            );
            exports2.default = GenericGF;
          }),
          /* 2 */
          /***/
          (function(module3, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var GenericGF_1 = __webpack_require__(1);
            var GenericGFPoly = (
              /** @class */
              (function() {
                function GenericGFPoly2(field, coefficients) {
                  if (coefficients.length === 0) {
                    throw new Error("No coefficients.");
                  }
                  this.field = field;
                  var coefficientsLength = coefficients.length;
                  if (coefficientsLength > 1 && coefficients[0] === 0) {
                    var firstNonZero = 1;
                    while (firstNonZero < coefficientsLength && coefficients[firstNonZero] === 0) {
                      firstNonZero++;
                    }
                    if (firstNonZero === coefficientsLength) {
                      this.coefficients = field.zero.coefficients;
                    } else {
                      this.coefficients = new Uint8ClampedArray(coefficientsLength - firstNonZero);
                      for (var i2 = 0; i2 < this.coefficients.length; i2++) {
                        this.coefficients[i2] = coefficients[firstNonZero + i2];
                      }
                    }
                  } else {
                    this.coefficients = coefficients;
                  }
                }
                GenericGFPoly2.prototype.degree = function() {
                  return this.coefficients.length - 1;
                };
                GenericGFPoly2.prototype.isZero = function() {
                  return this.coefficients[0] === 0;
                };
                GenericGFPoly2.prototype.getCoefficient = function(degree) {
                  return this.coefficients[this.coefficients.length - 1 - degree];
                };
                GenericGFPoly2.prototype.addOrSubtract = function(other) {
                  var _a2;
                  if (this.isZero()) {
                    return other;
                  }
                  if (other.isZero()) {
                    return this;
                  }
                  var smallerCoefficients = this.coefficients;
                  var largerCoefficients = other.coefficients;
                  if (smallerCoefficients.length > largerCoefficients.length) {
                    _a2 = [largerCoefficients, smallerCoefficients], smallerCoefficients = _a2[0], largerCoefficients = _a2[1];
                  }
                  var sumDiff = new Uint8ClampedArray(largerCoefficients.length);
                  var lengthDiff = largerCoefficients.length - smallerCoefficients.length;
                  for (var i2 = 0; i2 < lengthDiff; i2++) {
                    sumDiff[i2] = largerCoefficients[i2];
                  }
                  for (var i2 = lengthDiff; i2 < largerCoefficients.length; i2++) {
                    sumDiff[i2] = GenericGF_1.addOrSubtractGF(smallerCoefficients[i2 - lengthDiff], largerCoefficients[i2]);
                  }
                  return new GenericGFPoly2(this.field, sumDiff);
                };
                GenericGFPoly2.prototype.multiply = function(scalar) {
                  if (scalar === 0) {
                    return this.field.zero;
                  }
                  if (scalar === 1) {
                    return this;
                  }
                  var size2 = this.coefficients.length;
                  var product = new Uint8ClampedArray(size2);
                  for (var i2 = 0; i2 < size2; i2++) {
                    product[i2] = this.field.multiply(this.coefficients[i2], scalar);
                  }
                  return new GenericGFPoly2(this.field, product);
                };
                GenericGFPoly2.prototype.multiplyPoly = function(other) {
                  if (this.isZero() || other.isZero()) {
                    return this.field.zero;
                  }
                  var aCoefficients = this.coefficients;
                  var aLength = aCoefficients.length;
                  var bCoefficients = other.coefficients;
                  var bLength = bCoefficients.length;
                  var product = new Uint8ClampedArray(aLength + bLength - 1);
                  for (var i2 = 0; i2 < aLength; i2++) {
                    var aCoeff = aCoefficients[i2];
                    for (var j = 0; j < bLength; j++) {
                      product[i2 + j] = GenericGF_1.addOrSubtractGF(product[i2 + j], this.field.multiply(aCoeff, bCoefficients[j]));
                    }
                  }
                  return new GenericGFPoly2(this.field, product);
                };
                GenericGFPoly2.prototype.multiplyByMonomial = function(degree, coefficient) {
                  if (degree < 0) {
                    throw new Error("Invalid degree less than 0");
                  }
                  if (coefficient === 0) {
                    return this.field.zero;
                  }
                  var size2 = this.coefficients.length;
                  var product = new Uint8ClampedArray(size2 + degree);
                  for (var i2 = 0; i2 < size2; i2++) {
                    product[i2] = this.field.multiply(this.coefficients[i2], coefficient);
                  }
                  return new GenericGFPoly2(this.field, product);
                };
                GenericGFPoly2.prototype.evaluateAt = function(a) {
                  var result = 0;
                  if (a === 0) {
                    return this.getCoefficient(0);
                  }
                  var size2 = this.coefficients.length;
                  if (a === 1) {
                    this.coefficients.forEach(function(coefficient) {
                      result = GenericGF_1.addOrSubtractGF(result, coefficient);
                    });
                    return result;
                  }
                  result = this.coefficients[0];
                  for (var i2 = 1; i2 < size2; i2++) {
                    result = GenericGF_1.addOrSubtractGF(this.field.multiply(a, result), this.coefficients[i2]);
                  }
                  return result;
                };
                return GenericGFPoly2;
              })()
            );
            exports2.default = GenericGFPoly;
          }),
          /* 3 */
          /***/
          (function(module3, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var binarizer_1 = __webpack_require__(4);
            var decoder_1 = __webpack_require__(5);
            var extractor_1 = __webpack_require__(11);
            var locator_1 = __webpack_require__(12);
            function scan(matrix) {
              var locations = locator_1.locate(matrix);
              if (!locations) {
                return null;
              }
              for (var _i = 0, locations_1 = locations; _i < locations_1.length; _i++) {
                var location_1 = locations_1[_i];
                var extracted = extractor_1.extract(matrix, location_1);
                var decoded = decoder_1.decode(extracted.matrix);
                if (decoded) {
                  return {
                    binaryData: decoded.bytes,
                    data: decoded.text,
                    chunks: decoded.chunks,
                    version: decoded.version,
                    location: {
                      topRightCorner: extracted.mappingFunction(location_1.dimension, 0),
                      topLeftCorner: extracted.mappingFunction(0, 0),
                      bottomRightCorner: extracted.mappingFunction(location_1.dimension, location_1.dimension),
                      bottomLeftCorner: extracted.mappingFunction(0, location_1.dimension),
                      topRightFinderPattern: location_1.topRight,
                      topLeftFinderPattern: location_1.topLeft,
                      bottomLeftFinderPattern: location_1.bottomLeft,
                      bottomRightAlignmentPattern: location_1.alignmentPattern
                    }
                  };
                }
              }
              return null;
            }
            var defaultOptions = {
              inversionAttempts: "attemptBoth"
            };
            function jsQR2(data, width, height, providedOptions) {
              if (providedOptions === void 0) {
                providedOptions = {};
              }
              var options = defaultOptions;
              Object.keys(options || {}).forEach(function(opt) {
                options[opt] = providedOptions[opt] || options[opt];
              });
              var shouldInvert = options.inversionAttempts === "attemptBoth" || options.inversionAttempts === "invertFirst";
              var tryInvertedFirst = options.inversionAttempts === "onlyInvert" || options.inversionAttempts === "invertFirst";
              var _a2 = binarizer_1.binarize(data, width, height, shouldInvert), binarized = _a2.binarized, inverted = _a2.inverted;
              var result = scan(tryInvertedFirst ? inverted : binarized);
              if (!result && (options.inversionAttempts === "attemptBoth" || options.inversionAttempts === "invertFirst")) {
                result = scan(tryInvertedFirst ? binarized : inverted);
              }
              return result;
            }
            jsQR2.default = jsQR2;
            exports2.default = jsQR2;
          }),
          /* 4 */
          /***/
          (function(module3, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var BitMatrix_1 = __webpack_require__(0);
            var REGION_SIZE = 8;
            var MIN_DYNAMIC_RANGE = 24;
            function numBetween(value, min2, max3) {
              return value < min2 ? min2 : value > max3 ? max3 : value;
            }
            var Matrix = (
              /** @class */
              (function() {
                function Matrix2(width, height) {
                  this.width = width;
                  this.data = new Uint8ClampedArray(width * height);
                }
                Matrix2.prototype.get = function(x2, y) {
                  return this.data[y * this.width + x2];
                };
                Matrix2.prototype.set = function(x2, y, value) {
                  this.data[y * this.width + x2] = value;
                };
                return Matrix2;
              })()
            );
            function binarize(data, width, height, returnInverted) {
              if (data.length !== width * height * 4) {
                throw new Error("Malformed data passed to binarizer.");
              }
              var greyscalePixels = new Matrix(width, height);
              for (var x2 = 0; x2 < width; x2++) {
                for (var y = 0; y < height; y++) {
                  var r = data[(y * width + x2) * 4 + 0];
                  var g = data[(y * width + x2) * 4 + 1];
                  var b = data[(y * width + x2) * 4 + 2];
                  greyscalePixels.set(x2, y, 0.2126 * r + 0.7152 * g + 0.0722 * b);
                }
              }
              var horizontalRegionCount = Math.ceil(width / REGION_SIZE);
              var verticalRegionCount = Math.ceil(height / REGION_SIZE);
              var blackPoints = new Matrix(horizontalRegionCount, verticalRegionCount);
              for (var verticalRegion = 0; verticalRegion < verticalRegionCount; verticalRegion++) {
                for (var hortizontalRegion = 0; hortizontalRegion < horizontalRegionCount; hortizontalRegion++) {
                  var sum = 0;
                  var min2 = Infinity;
                  var max3 = 0;
                  for (var y = 0; y < REGION_SIZE; y++) {
                    for (var x2 = 0; x2 < REGION_SIZE; x2++) {
                      var pixelLumosity = greyscalePixels.get(hortizontalRegion * REGION_SIZE + x2, verticalRegion * REGION_SIZE + y);
                      sum += pixelLumosity;
                      min2 = Math.min(min2, pixelLumosity);
                      max3 = Math.max(max3, pixelLumosity);
                    }
                  }
                  var average = sum / Math.pow(REGION_SIZE, 2);
                  if (max3 - min2 <= MIN_DYNAMIC_RANGE) {
                    average = min2 / 2;
                    if (verticalRegion > 0 && hortizontalRegion > 0) {
                      var averageNeighborBlackPoint = (blackPoints.get(hortizontalRegion, verticalRegion - 1) + 2 * blackPoints.get(hortizontalRegion - 1, verticalRegion) + blackPoints.get(hortizontalRegion - 1, verticalRegion - 1)) / 4;
                      if (min2 < averageNeighborBlackPoint) {
                        average = averageNeighborBlackPoint;
                      }
                    }
                  }
                  blackPoints.set(hortizontalRegion, verticalRegion, average);
                }
              }
              var binarized = BitMatrix_1.BitMatrix.createEmpty(width, height);
              var inverted = null;
              if (returnInverted) {
                inverted = BitMatrix_1.BitMatrix.createEmpty(width, height);
              }
              for (var verticalRegion = 0; verticalRegion < verticalRegionCount; verticalRegion++) {
                for (var hortizontalRegion = 0; hortizontalRegion < horizontalRegionCount; hortizontalRegion++) {
                  var left = numBetween(hortizontalRegion, 2, horizontalRegionCount - 3);
                  var top_1 = numBetween(verticalRegion, 2, verticalRegionCount - 3);
                  var sum = 0;
                  for (var xRegion = -2; xRegion <= 2; xRegion++) {
                    for (var yRegion = -2; yRegion <= 2; yRegion++) {
                      sum += blackPoints.get(left + xRegion, top_1 + yRegion);
                    }
                  }
                  var threshold = sum / 25;
                  for (var xRegion = 0; xRegion < REGION_SIZE; xRegion++) {
                    for (var yRegion = 0; yRegion < REGION_SIZE; yRegion++) {
                      var x2 = hortizontalRegion * REGION_SIZE + xRegion;
                      var y = verticalRegion * REGION_SIZE + yRegion;
                      var lum = greyscalePixels.get(x2, y);
                      binarized.set(x2, y, lum <= threshold);
                      if (returnInverted) {
                        inverted.set(x2, y, !(lum <= threshold));
                      }
                    }
                  }
                }
              }
              if (returnInverted) {
                return { binarized, inverted };
              }
              return { binarized };
            }
            exports2.binarize = binarize;
          }),
          /* 5 */
          /***/
          (function(module3, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var BitMatrix_1 = __webpack_require__(0);
            var decodeData_1 = __webpack_require__(6);
            var reedsolomon_1 = __webpack_require__(9);
            var version_1 = __webpack_require__(10);
            function numBitsDiffering(x2, y) {
              var z = x2 ^ y;
              var bitCount = 0;
              while (z) {
                bitCount++;
                z &= z - 1;
              }
              return bitCount;
            }
            function pushBit(bit, byte) {
              return byte << 1 | bit;
            }
            var FORMAT_INFO_TABLE = [
              { bits: 21522, formatInfo: { errorCorrectionLevel: 1, dataMask: 0 } },
              { bits: 20773, formatInfo: { errorCorrectionLevel: 1, dataMask: 1 } },
              { bits: 24188, formatInfo: { errorCorrectionLevel: 1, dataMask: 2 } },
              { bits: 23371, formatInfo: { errorCorrectionLevel: 1, dataMask: 3 } },
              { bits: 17913, formatInfo: { errorCorrectionLevel: 1, dataMask: 4 } },
              { bits: 16590, formatInfo: { errorCorrectionLevel: 1, dataMask: 5 } },
              { bits: 20375, formatInfo: { errorCorrectionLevel: 1, dataMask: 6 } },
              { bits: 19104, formatInfo: { errorCorrectionLevel: 1, dataMask: 7 } },
              { bits: 30660, formatInfo: { errorCorrectionLevel: 0, dataMask: 0 } },
              { bits: 29427, formatInfo: { errorCorrectionLevel: 0, dataMask: 1 } },
              { bits: 32170, formatInfo: { errorCorrectionLevel: 0, dataMask: 2 } },
              { bits: 30877, formatInfo: { errorCorrectionLevel: 0, dataMask: 3 } },
              { bits: 26159, formatInfo: { errorCorrectionLevel: 0, dataMask: 4 } },
              { bits: 25368, formatInfo: { errorCorrectionLevel: 0, dataMask: 5 } },
              { bits: 27713, formatInfo: { errorCorrectionLevel: 0, dataMask: 6 } },
              { bits: 26998, formatInfo: { errorCorrectionLevel: 0, dataMask: 7 } },
              { bits: 5769, formatInfo: { errorCorrectionLevel: 3, dataMask: 0 } },
              { bits: 5054, formatInfo: { errorCorrectionLevel: 3, dataMask: 1 } },
              { bits: 7399, formatInfo: { errorCorrectionLevel: 3, dataMask: 2 } },
              { bits: 6608, formatInfo: { errorCorrectionLevel: 3, dataMask: 3 } },
              { bits: 1890, formatInfo: { errorCorrectionLevel: 3, dataMask: 4 } },
              { bits: 597, formatInfo: { errorCorrectionLevel: 3, dataMask: 5 } },
              { bits: 3340, formatInfo: { errorCorrectionLevel: 3, dataMask: 6 } },
              { bits: 2107, formatInfo: { errorCorrectionLevel: 3, dataMask: 7 } },
              { bits: 13663, formatInfo: { errorCorrectionLevel: 2, dataMask: 0 } },
              { bits: 12392, formatInfo: { errorCorrectionLevel: 2, dataMask: 1 } },
              { bits: 16177, formatInfo: { errorCorrectionLevel: 2, dataMask: 2 } },
              { bits: 14854, formatInfo: { errorCorrectionLevel: 2, dataMask: 3 } },
              { bits: 9396, formatInfo: { errorCorrectionLevel: 2, dataMask: 4 } },
              { bits: 8579, formatInfo: { errorCorrectionLevel: 2, dataMask: 5 } },
              { bits: 11994, formatInfo: { errorCorrectionLevel: 2, dataMask: 6 } },
              { bits: 11245, formatInfo: { errorCorrectionLevel: 2, dataMask: 7 } }
            ];
            var DATA_MASKS = [
              function(p) {
                return (p.y + p.x) % 2 === 0;
              },
              function(p) {
                return p.y % 2 === 0;
              },
              function(p) {
                return p.x % 3 === 0;
              },
              function(p) {
                return (p.y + p.x) % 3 === 0;
              },
              function(p) {
                return (Math.floor(p.y / 2) + Math.floor(p.x / 3)) % 2 === 0;
              },
              function(p) {
                return p.x * p.y % 2 + p.x * p.y % 3 === 0;
              },
              function(p) {
                return (p.y * p.x % 2 + p.y * p.x % 3) % 2 === 0;
              },
              function(p) {
                return ((p.y + p.x) % 2 + p.y * p.x % 3) % 2 === 0;
              }
            ];
            function buildFunctionPatternMask(version) {
              var dimension = 17 + 4 * version.versionNumber;
              var matrix = BitMatrix_1.BitMatrix.createEmpty(dimension, dimension);
              matrix.setRegion(0, 0, 9, 9, true);
              matrix.setRegion(dimension - 8, 0, 8, 9, true);
              matrix.setRegion(0, dimension - 8, 9, 8, true);
              for (var _i = 0, _a2 = version.alignmentPatternCenters; _i < _a2.length; _i++) {
                var x2 = _a2[_i];
                for (var _b2 = 0, _c = version.alignmentPatternCenters; _b2 < _c.length; _b2++) {
                  var y = _c[_b2];
                  if (!(x2 === 6 && y === 6 || x2 === 6 && y === dimension - 7 || x2 === dimension - 7 && y === 6)) {
                    matrix.setRegion(x2 - 2, y - 2, 5, 5, true);
                  }
                }
              }
              matrix.setRegion(6, 9, 1, dimension - 17, true);
              matrix.setRegion(9, 6, dimension - 17, 1, true);
              if (version.versionNumber > 6) {
                matrix.setRegion(dimension - 11, 0, 3, 6, true);
                matrix.setRegion(0, dimension - 11, 6, 3, true);
              }
              return matrix;
            }
            function readCodewords(matrix, version, formatInfo) {
              var dataMask = DATA_MASKS[formatInfo.dataMask];
              var dimension = matrix.height;
              var functionPatternMask = buildFunctionPatternMask(version);
              var codewords = [];
              var currentByte = 0;
              var bitsRead = 0;
              var readingUp = true;
              for (var columnIndex = dimension - 1; columnIndex > 0; columnIndex -= 2) {
                if (columnIndex === 6) {
                  columnIndex--;
                }
                for (var i2 = 0; i2 < dimension; i2++) {
                  var y = readingUp ? dimension - 1 - i2 : i2;
                  for (var columnOffset = 0; columnOffset < 2; columnOffset++) {
                    var x2 = columnIndex - columnOffset;
                    if (!functionPatternMask.get(x2, y)) {
                      bitsRead++;
                      var bit = matrix.get(x2, y);
                      if (dataMask({ y, x: x2 })) {
                        bit = !bit;
                      }
                      currentByte = pushBit(bit, currentByte);
                      if (bitsRead === 8) {
                        codewords.push(currentByte);
                        bitsRead = 0;
                        currentByte = 0;
                      }
                    }
                  }
                }
                readingUp = !readingUp;
              }
              return codewords;
            }
            function readVersion(matrix) {
              var dimension = matrix.height;
              var provisionalVersion = Math.floor((dimension - 17) / 4);
              if (provisionalVersion <= 6) {
                return version_1.VERSIONS[provisionalVersion - 1];
              }
              var topRightVersionBits = 0;
              for (var y = 5; y >= 0; y--) {
                for (var x2 = dimension - 9; x2 >= dimension - 11; x2--) {
                  topRightVersionBits = pushBit(matrix.get(x2, y), topRightVersionBits);
                }
              }
              var bottomLeftVersionBits = 0;
              for (var x2 = 5; x2 >= 0; x2--) {
                for (var y = dimension - 9; y >= dimension - 11; y--) {
                  bottomLeftVersionBits = pushBit(matrix.get(x2, y), bottomLeftVersionBits);
                }
              }
              var bestDifference = Infinity;
              var bestVersion;
              for (var _i = 0, VERSIONS_1 = version_1.VERSIONS; _i < VERSIONS_1.length; _i++) {
                var version = VERSIONS_1[_i];
                if (version.infoBits === topRightVersionBits || version.infoBits === bottomLeftVersionBits) {
                  return version;
                }
                var difference = numBitsDiffering(topRightVersionBits, version.infoBits);
                if (difference < bestDifference) {
                  bestVersion = version;
                  bestDifference = difference;
                }
                difference = numBitsDiffering(bottomLeftVersionBits, version.infoBits);
                if (difference < bestDifference) {
                  bestVersion = version;
                  bestDifference = difference;
                }
              }
              if (bestDifference <= 3) {
                return bestVersion;
              }
            }
            function readFormatInformation(matrix) {
              var topLeftFormatInfoBits = 0;
              for (var x2 = 0; x2 <= 8; x2++) {
                if (x2 !== 6) {
                  topLeftFormatInfoBits = pushBit(matrix.get(x2, 8), topLeftFormatInfoBits);
                }
              }
              for (var y = 7; y >= 0; y--) {
                if (y !== 6) {
                  topLeftFormatInfoBits = pushBit(matrix.get(8, y), topLeftFormatInfoBits);
                }
              }
              var dimension = matrix.height;
              var topRightBottomRightFormatInfoBits = 0;
              for (var y = dimension - 1; y >= dimension - 7; y--) {
                topRightBottomRightFormatInfoBits = pushBit(matrix.get(8, y), topRightBottomRightFormatInfoBits);
              }
              for (var x2 = dimension - 8; x2 < dimension; x2++) {
                topRightBottomRightFormatInfoBits = pushBit(matrix.get(x2, 8), topRightBottomRightFormatInfoBits);
              }
              var bestDifference = Infinity;
              var bestFormatInfo = null;
              for (var _i = 0, FORMAT_INFO_TABLE_1 = FORMAT_INFO_TABLE; _i < FORMAT_INFO_TABLE_1.length; _i++) {
                var _a2 = FORMAT_INFO_TABLE_1[_i], bits2 = _a2.bits, formatInfo = _a2.formatInfo;
                if (bits2 === topLeftFormatInfoBits || bits2 === topRightBottomRightFormatInfoBits) {
                  return formatInfo;
                }
                var difference = numBitsDiffering(topLeftFormatInfoBits, bits2);
                if (difference < bestDifference) {
                  bestFormatInfo = formatInfo;
                  bestDifference = difference;
                }
                if (topLeftFormatInfoBits !== topRightBottomRightFormatInfoBits) {
                  difference = numBitsDiffering(topRightBottomRightFormatInfoBits, bits2);
                  if (difference < bestDifference) {
                    bestFormatInfo = formatInfo;
                    bestDifference = difference;
                  }
                }
              }
              if (bestDifference <= 3) {
                return bestFormatInfo;
              }
              return null;
            }
            function getDataBlocks(codewords, version, ecLevel) {
              var ecInfo = version.errorCorrectionLevels[ecLevel];
              var dataBlocks = [];
              var totalCodewords = 0;
              ecInfo.ecBlocks.forEach(function(block) {
                for (var i3 = 0; i3 < block.numBlocks; i3++) {
                  dataBlocks.push({ numDataCodewords: block.dataCodewordsPerBlock, codewords: [] });
                  totalCodewords += block.dataCodewordsPerBlock + ecInfo.ecCodewordsPerBlock;
                }
              });
              if (codewords.length < totalCodewords) {
                return null;
              }
              codewords = codewords.slice(0, totalCodewords);
              var shortBlockSize = ecInfo.ecBlocks[0].dataCodewordsPerBlock;
              for (var i2 = 0; i2 < shortBlockSize; i2++) {
                for (var _i = 0, dataBlocks_1 = dataBlocks; _i < dataBlocks_1.length; _i++) {
                  var dataBlock = dataBlocks_1[_i];
                  dataBlock.codewords.push(codewords.shift());
                }
              }
              if (ecInfo.ecBlocks.length > 1) {
                var smallBlockCount = ecInfo.ecBlocks[0].numBlocks;
                var largeBlockCount = ecInfo.ecBlocks[1].numBlocks;
                for (var i2 = 0; i2 < largeBlockCount; i2++) {
                  dataBlocks[smallBlockCount + i2].codewords.push(codewords.shift());
                }
              }
              while (codewords.length > 0) {
                for (var _a2 = 0, dataBlocks_2 = dataBlocks; _a2 < dataBlocks_2.length; _a2++) {
                  var dataBlock = dataBlocks_2[_a2];
                  dataBlock.codewords.push(codewords.shift());
                }
              }
              return dataBlocks;
            }
            function decodeMatrix(matrix) {
              var version = readVersion(matrix);
              if (!version) {
                return null;
              }
              var formatInfo = readFormatInformation(matrix);
              if (!formatInfo) {
                return null;
              }
              var codewords = readCodewords(matrix, version, formatInfo);
              var dataBlocks = getDataBlocks(codewords, version, formatInfo.errorCorrectionLevel);
              if (!dataBlocks) {
                return null;
              }
              var totalBytes = dataBlocks.reduce(function(a, b) {
                return a + b.numDataCodewords;
              }, 0);
              var resultBytes = new Uint8ClampedArray(totalBytes);
              var resultIndex = 0;
              for (var _i = 0, dataBlocks_3 = dataBlocks; _i < dataBlocks_3.length; _i++) {
                var dataBlock = dataBlocks_3[_i];
                var correctedBytes = reedsolomon_1.decode(dataBlock.codewords, dataBlock.codewords.length - dataBlock.numDataCodewords);
                if (!correctedBytes) {
                  return null;
                }
                for (var i2 = 0; i2 < dataBlock.numDataCodewords; i2++) {
                  resultBytes[resultIndex++] = correctedBytes[i2];
                }
              }
              try {
                return decodeData_1.decode(resultBytes, version.versionNumber);
              } catch (_a2) {
                return null;
              }
            }
            function decode(matrix) {
              if (matrix == null) {
                return null;
              }
              var result = decodeMatrix(matrix);
              if (result) {
                return result;
              }
              for (var x2 = 0; x2 < matrix.width; x2++) {
                for (var y = x2 + 1; y < matrix.height; y++) {
                  if (matrix.get(x2, y) !== matrix.get(y, x2)) {
                    matrix.set(x2, y, !matrix.get(x2, y));
                    matrix.set(y, x2, !matrix.get(y, x2));
                  }
                }
              }
              return decodeMatrix(matrix);
            }
            exports2.decode = decode;
          }),
          /* 6 */
          /***/
          (function(module3, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var BitStream_1 = __webpack_require__(7);
            var shiftJISTable_1 = __webpack_require__(8);
            var Mode;
            (function(Mode2) {
              Mode2["Numeric"] = "numeric";
              Mode2["Alphanumeric"] = "alphanumeric";
              Mode2["Byte"] = "byte";
              Mode2["Kanji"] = "kanji";
              Mode2["ECI"] = "eci";
            })(Mode = exports2.Mode || (exports2.Mode = {}));
            var ModeByte;
            (function(ModeByte2) {
              ModeByte2[ModeByte2["Terminator"] = 0] = "Terminator";
              ModeByte2[ModeByte2["Numeric"] = 1] = "Numeric";
              ModeByte2[ModeByte2["Alphanumeric"] = 2] = "Alphanumeric";
              ModeByte2[ModeByte2["Byte"] = 4] = "Byte";
              ModeByte2[ModeByte2["Kanji"] = 8] = "Kanji";
              ModeByte2[ModeByte2["ECI"] = 7] = "ECI";
            })(ModeByte || (ModeByte = {}));
            function decodeNumeric(stream, size2) {
              var bytes = [];
              var text2 = "";
              var characterCountSize = [10, 12, 14][size2];
              var length2 = stream.readBits(characterCountSize);
              while (length2 >= 3) {
                var num = stream.readBits(10);
                if (num >= 1e3) {
                  throw new Error("Invalid numeric value above 999");
                }
                var a = Math.floor(num / 100);
                var b = Math.floor(num / 10) % 10;
                var c = num % 10;
                bytes.push(48 + a, 48 + b, 48 + c);
                text2 += a.toString() + b.toString() + c.toString();
                length2 -= 3;
              }
              if (length2 === 2) {
                var num = stream.readBits(7);
                if (num >= 100) {
                  throw new Error("Invalid numeric value above 99");
                }
                var a = Math.floor(num / 10);
                var b = num % 10;
                bytes.push(48 + a, 48 + b);
                text2 += a.toString() + b.toString();
              } else if (length2 === 1) {
                var num = stream.readBits(4);
                if (num >= 10) {
                  throw new Error("Invalid numeric value above 9");
                }
                bytes.push(48 + num);
                text2 += num.toString();
              }
              return { bytes, text: text2 };
            }
            var AlphanumericCharacterCodes = [
              "0",
              "1",
              "2",
              "3",
              "4",
              "5",
              "6",
              "7",
              "8",
              "9",
              "A",
              "B",
              "C",
              "D",
              "E",
              "F",
              "G",
              "H",
              "I",
              "J",
              "K",
              "L",
              "M",
              "N",
              "O",
              "P",
              "Q",
              "R",
              "S",
              "T",
              "U",
              "V",
              "W",
              "X",
              "Y",
              "Z",
              " ",
              "$",
              "%",
              "*",
              "+",
              "-",
              ".",
              "/",
              ":"
            ];
            function decodeAlphanumeric(stream, size2) {
              var bytes = [];
              var text2 = "";
              var characterCountSize = [9, 11, 13][size2];
              var length2 = stream.readBits(characterCountSize);
              while (length2 >= 2) {
                var v = stream.readBits(11);
                var a = Math.floor(v / 45);
                var b = v % 45;
                bytes.push(AlphanumericCharacterCodes[a].charCodeAt(0), AlphanumericCharacterCodes[b].charCodeAt(0));
                text2 += AlphanumericCharacterCodes[a] + AlphanumericCharacterCodes[b];
                length2 -= 2;
              }
              if (length2 === 1) {
                var a = stream.readBits(6);
                bytes.push(AlphanumericCharacterCodes[a].charCodeAt(0));
                text2 += AlphanumericCharacterCodes[a];
              }
              return { bytes, text: text2 };
            }
            function decodeByte(stream, size2) {
              var bytes = [];
              var text2 = "";
              var characterCountSize = [8, 16, 16][size2];
              var length2 = stream.readBits(characterCountSize);
              for (var i2 = 0; i2 < length2; i2++) {
                var b = stream.readBits(8);
                bytes.push(b);
              }
              try {
                text2 += decodeURIComponent(bytes.map(function(b2) {
                  return "%" + ("0" + b2.toString(16)).substr(-2);
                }).join(""));
              } catch (_a2) {
              }
              return { bytes, text: text2 };
            }
            function decodeKanji(stream, size2) {
              var bytes = [];
              var text2 = "";
              var characterCountSize = [8, 10, 12][size2];
              var length2 = stream.readBits(characterCountSize);
              for (var i2 = 0; i2 < length2; i2++) {
                var k = stream.readBits(13);
                var c = Math.floor(k / 192) << 8 | k % 192;
                if (c < 7936) {
                  c += 33088;
                } else {
                  c += 49472;
                }
                bytes.push(c >> 8, c & 255);
                text2 += String.fromCharCode(shiftJISTable_1.shiftJISTable[c]);
              }
              return { bytes, text: text2 };
            }
            function decode(data, version) {
              var _a2, _b2, _c, _d;
              var stream = new BitStream_1.BitStream(data);
              var size2 = version <= 9 ? 0 : version <= 26 ? 1 : 2;
              var result = {
                text: "",
                bytes: [],
                chunks: [],
                version
              };
              while (stream.available() >= 4) {
                var mode = stream.readBits(4);
                if (mode === ModeByte.Terminator) {
                  return result;
                } else if (mode === ModeByte.ECI) {
                  if (stream.readBits(1) === 0) {
                    result.chunks.push({
                      type: Mode.ECI,
                      assignmentNumber: stream.readBits(7)
                    });
                  } else if (stream.readBits(1) === 0) {
                    result.chunks.push({
                      type: Mode.ECI,
                      assignmentNumber: stream.readBits(14)
                    });
                  } else if (stream.readBits(1) === 0) {
                    result.chunks.push({
                      type: Mode.ECI,
                      assignmentNumber: stream.readBits(21)
                    });
                  } else {
                    result.chunks.push({
                      type: Mode.ECI,
                      assignmentNumber: -1
                    });
                  }
                } else if (mode === ModeByte.Numeric) {
                  var numericResult = decodeNumeric(stream, size2);
                  result.text += numericResult.text;
                  (_a2 = result.bytes).push.apply(_a2, numericResult.bytes);
                  result.chunks.push({
                    type: Mode.Numeric,
                    text: numericResult.text
                  });
                } else if (mode === ModeByte.Alphanumeric) {
                  var alphanumericResult = decodeAlphanumeric(stream, size2);
                  result.text += alphanumericResult.text;
                  (_b2 = result.bytes).push.apply(_b2, alphanumericResult.bytes);
                  result.chunks.push({
                    type: Mode.Alphanumeric,
                    text: alphanumericResult.text
                  });
                } else if (mode === ModeByte.Byte) {
                  var byteResult = decodeByte(stream, size2);
                  result.text += byteResult.text;
                  (_c = result.bytes).push.apply(_c, byteResult.bytes);
                  result.chunks.push({
                    type: Mode.Byte,
                    bytes: byteResult.bytes,
                    text: byteResult.text
                  });
                } else if (mode === ModeByte.Kanji) {
                  var kanjiResult = decodeKanji(stream, size2);
                  result.text += kanjiResult.text;
                  (_d = result.bytes).push.apply(_d, kanjiResult.bytes);
                  result.chunks.push({
                    type: Mode.Kanji,
                    bytes: kanjiResult.bytes,
                    text: kanjiResult.text
                  });
                }
              }
              if (stream.available() === 0 || stream.readBits(stream.available()) === 0) {
                return result;
              }
            }
            exports2.decode = decode;
          }),
          /* 7 */
          /***/
          (function(module3, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var BitStream = (
              /** @class */
              (function() {
                function BitStream2(bytes) {
                  this.byteOffset = 0;
                  this.bitOffset = 0;
                  this.bytes = bytes;
                }
                BitStream2.prototype.readBits = function(numBits) {
                  if (numBits < 1 || numBits > 32 || numBits > this.available()) {
                    throw new Error("Cannot read " + numBits.toString() + " bits");
                  }
                  var result = 0;
                  if (this.bitOffset > 0) {
                    var bitsLeft = 8 - this.bitOffset;
                    var toRead = numBits < bitsLeft ? numBits : bitsLeft;
                    var bitsToNotRead = bitsLeft - toRead;
                    var mask = 255 >> 8 - toRead << bitsToNotRead;
                    result = (this.bytes[this.byteOffset] & mask) >> bitsToNotRead;
                    numBits -= toRead;
                    this.bitOffset += toRead;
                    if (this.bitOffset === 8) {
                      this.bitOffset = 0;
                      this.byteOffset++;
                    }
                  }
                  if (numBits > 0) {
                    while (numBits >= 8) {
                      result = result << 8 | this.bytes[this.byteOffset] & 255;
                      this.byteOffset++;
                      numBits -= 8;
                    }
                    if (numBits > 0) {
                      var bitsToNotRead = 8 - numBits;
                      var mask = 255 >> bitsToNotRead << bitsToNotRead;
                      result = result << numBits | (this.bytes[this.byteOffset] & mask) >> bitsToNotRead;
                      this.bitOffset += numBits;
                    }
                  }
                  return result;
                };
                BitStream2.prototype.available = function() {
                  return 8 * (this.bytes.length - this.byteOffset) - this.bitOffset;
                };
                return BitStream2;
              })()
            );
            exports2.BitStream = BitStream;
          }),
          /* 8 */
          /***/
          (function(module3, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            exports2.shiftJISTable = {
              32: 32,
              33: 33,
              34: 34,
              35: 35,
              36: 36,
              37: 37,
              38: 38,
              39: 39,
              40: 40,
              41: 41,
              42: 42,
              43: 43,
              44: 44,
              45: 45,
              46: 46,
              47: 47,
              48: 48,
              49: 49,
              50: 50,
              51: 51,
              52: 52,
              53: 53,
              54: 54,
              55: 55,
              56: 56,
              57: 57,
              58: 58,
              59: 59,
              60: 60,
              61: 61,
              62: 62,
              63: 63,
              64: 64,
              65: 65,
              66: 66,
              67: 67,
              68: 68,
              69: 69,
              70: 70,
              71: 71,
              72: 72,
              73: 73,
              74: 74,
              75: 75,
              76: 76,
              77: 77,
              78: 78,
              79: 79,
              80: 80,
              81: 81,
              82: 82,
              83: 83,
              84: 84,
              85: 85,
              86: 86,
              87: 87,
              88: 88,
              89: 89,
              90: 90,
              91: 91,
              92: 165,
              93: 93,
              94: 94,
              95: 95,
              96: 96,
              97: 97,
              98: 98,
              99: 99,
              100: 100,
              101: 101,
              102: 102,
              103: 103,
              104: 104,
              105: 105,
              106: 106,
              107: 107,
              108: 108,
              109: 109,
              110: 110,
              111: 111,
              112: 112,
              113: 113,
              114: 114,
              115: 115,
              116: 116,
              117: 117,
              118: 118,
              119: 119,
              120: 120,
              121: 121,
              122: 122,
              123: 123,
              124: 124,
              125: 125,
              126: 8254,
              33088: 12288,
              33089: 12289,
              33090: 12290,
              33091: 65292,
              33092: 65294,
              33093: 12539,
              33094: 65306,
              33095: 65307,
              33096: 65311,
              33097: 65281,
              33098: 12443,
              33099: 12444,
              33100: 180,
              33101: 65344,
              33102: 168,
              33103: 65342,
              33104: 65507,
              33105: 65343,
              33106: 12541,
              33107: 12542,
              33108: 12445,
              33109: 12446,
              33110: 12291,
              33111: 20189,
              33112: 12293,
              33113: 12294,
              33114: 12295,
              33115: 12540,
              33116: 8213,
              33117: 8208,
              33118: 65295,
              33119: 92,
              33120: 12316,
              33121: 8214,
              33122: 65372,
              33123: 8230,
              33124: 8229,
              33125: 8216,
              33126: 8217,
              33127: 8220,
              33128: 8221,
              33129: 65288,
              33130: 65289,
              33131: 12308,
              33132: 12309,
              33133: 65339,
              33134: 65341,
              33135: 65371,
              33136: 65373,
              33137: 12296,
              33138: 12297,
              33139: 12298,
              33140: 12299,
              33141: 12300,
              33142: 12301,
              33143: 12302,
              33144: 12303,
              33145: 12304,
              33146: 12305,
              33147: 65291,
              33148: 8722,
              33149: 177,
              33150: 215,
              33152: 247,
              33153: 65309,
              33154: 8800,
              33155: 65308,
              33156: 65310,
              33157: 8806,
              33158: 8807,
              33159: 8734,
              33160: 8756,
              33161: 9794,
              33162: 9792,
              33163: 176,
              33164: 8242,
              33165: 8243,
              33166: 8451,
              33167: 65509,
              33168: 65284,
              33169: 162,
              33170: 163,
              33171: 65285,
              33172: 65283,
              33173: 65286,
              33174: 65290,
              33175: 65312,
              33176: 167,
              33177: 9734,
              33178: 9733,
              33179: 9675,
              33180: 9679,
              33181: 9678,
              33182: 9671,
              33183: 9670,
              33184: 9633,
              33185: 9632,
              33186: 9651,
              33187: 9650,
              33188: 9661,
              33189: 9660,
              33190: 8251,
              33191: 12306,
              33192: 8594,
              33193: 8592,
              33194: 8593,
              33195: 8595,
              33196: 12307,
              33208: 8712,
              33209: 8715,
              33210: 8838,
              33211: 8839,
              33212: 8834,
              33213: 8835,
              33214: 8746,
              33215: 8745,
              33224: 8743,
              33225: 8744,
              33226: 172,
              33227: 8658,
              33228: 8660,
              33229: 8704,
              33230: 8707,
              33242: 8736,
              33243: 8869,
              33244: 8978,
              33245: 8706,
              33246: 8711,
              33247: 8801,
              33248: 8786,
              33249: 8810,
              33250: 8811,
              33251: 8730,
              33252: 8765,
              33253: 8733,
              33254: 8757,
              33255: 8747,
              33256: 8748,
              33264: 8491,
              33265: 8240,
              33266: 9839,
              33267: 9837,
              33268: 9834,
              33269: 8224,
              33270: 8225,
              33271: 182,
              33276: 9711,
              33359: 65296,
              33360: 65297,
              33361: 65298,
              33362: 65299,
              33363: 65300,
              33364: 65301,
              33365: 65302,
              33366: 65303,
              33367: 65304,
              33368: 65305,
              33376: 65313,
              33377: 65314,
              33378: 65315,
              33379: 65316,
              33380: 65317,
              33381: 65318,
              33382: 65319,
              33383: 65320,
              33384: 65321,
              33385: 65322,
              33386: 65323,
              33387: 65324,
              33388: 65325,
              33389: 65326,
              33390: 65327,
              33391: 65328,
              33392: 65329,
              33393: 65330,
              33394: 65331,
              33395: 65332,
              33396: 65333,
              33397: 65334,
              33398: 65335,
              33399: 65336,
              33400: 65337,
              33401: 65338,
              33409: 65345,
              33410: 65346,
              33411: 65347,
              33412: 65348,
              33413: 65349,
              33414: 65350,
              33415: 65351,
              33416: 65352,
              33417: 65353,
              33418: 65354,
              33419: 65355,
              33420: 65356,
              33421: 65357,
              33422: 65358,
              33423: 65359,
              33424: 65360,
              33425: 65361,
              33426: 65362,
              33427: 65363,
              33428: 65364,
              33429: 65365,
              33430: 65366,
              33431: 65367,
              33432: 65368,
              33433: 65369,
              33434: 65370,
              33439: 12353,
              33440: 12354,
              33441: 12355,
              33442: 12356,
              33443: 12357,
              33444: 12358,
              33445: 12359,
              33446: 12360,
              33447: 12361,
              33448: 12362,
              33449: 12363,
              33450: 12364,
              33451: 12365,
              33452: 12366,
              33453: 12367,
              33454: 12368,
              33455: 12369,
              33456: 12370,
              33457: 12371,
              33458: 12372,
              33459: 12373,
              33460: 12374,
              33461: 12375,
              33462: 12376,
              33463: 12377,
              33464: 12378,
              33465: 12379,
              33466: 12380,
              33467: 12381,
              33468: 12382,
              33469: 12383,
              33470: 12384,
              33471: 12385,
              33472: 12386,
              33473: 12387,
              33474: 12388,
              33475: 12389,
              33476: 12390,
              33477: 12391,
              33478: 12392,
              33479: 12393,
              33480: 12394,
              33481: 12395,
              33482: 12396,
              33483: 12397,
              33484: 12398,
              33485: 12399,
              33486: 12400,
              33487: 12401,
              33488: 12402,
              33489: 12403,
              33490: 12404,
              33491: 12405,
              33492: 12406,
              33493: 12407,
              33494: 12408,
              33495: 12409,
              33496: 12410,
              33497: 12411,
              33498: 12412,
              33499: 12413,
              33500: 12414,
              33501: 12415,
              33502: 12416,
              33503: 12417,
              33504: 12418,
              33505: 12419,
              33506: 12420,
              33507: 12421,
              33508: 12422,
              33509: 12423,
              33510: 12424,
              33511: 12425,
              33512: 12426,
              33513: 12427,
              33514: 12428,
              33515: 12429,
              33516: 12430,
              33517: 12431,
              33518: 12432,
              33519: 12433,
              33520: 12434,
              33521: 12435,
              33600: 12449,
              33601: 12450,
              33602: 12451,
              33603: 12452,
              33604: 12453,
              33605: 12454,
              33606: 12455,
              33607: 12456,
              33608: 12457,
              33609: 12458,
              33610: 12459,
              33611: 12460,
              33612: 12461,
              33613: 12462,
              33614: 12463,
              33615: 12464,
              33616: 12465,
              33617: 12466,
              33618: 12467,
              33619: 12468,
              33620: 12469,
              33621: 12470,
              33622: 12471,
              33623: 12472,
              33624: 12473,
              33625: 12474,
              33626: 12475,
              33627: 12476,
              33628: 12477,
              33629: 12478,
              33630: 12479,
              33631: 12480,
              33632: 12481,
              33633: 12482,
              33634: 12483,
              33635: 12484,
              33636: 12485,
              33637: 12486,
              33638: 12487,
              33639: 12488,
              33640: 12489,
              33641: 12490,
              33642: 12491,
              33643: 12492,
              33644: 12493,
              33645: 12494,
              33646: 12495,
              33647: 12496,
              33648: 12497,
              33649: 12498,
              33650: 12499,
              33651: 12500,
              33652: 12501,
              33653: 12502,
              33654: 12503,
              33655: 12504,
              33656: 12505,
              33657: 12506,
              33658: 12507,
              33659: 12508,
              33660: 12509,
              33661: 12510,
              33662: 12511,
              33664: 12512,
              33665: 12513,
              33666: 12514,
              33667: 12515,
              33668: 12516,
              33669: 12517,
              33670: 12518,
              33671: 12519,
              33672: 12520,
              33673: 12521,
              33674: 12522,
              33675: 12523,
              33676: 12524,
              33677: 12525,
              33678: 12526,
              33679: 12527,
              33680: 12528,
              33681: 12529,
              33682: 12530,
              33683: 12531,
              33684: 12532,
              33685: 12533,
              33686: 12534,
              33695: 913,
              33696: 914,
              33697: 915,
              33698: 916,
              33699: 917,
              33700: 918,
              33701: 919,
              33702: 920,
              33703: 921,
              33704: 922,
              33705: 923,
              33706: 924,
              33707: 925,
              33708: 926,
              33709: 927,
              33710: 928,
              33711: 929,
              33712: 931,
              33713: 932,
              33714: 933,
              33715: 934,
              33716: 935,
              33717: 936,
              33718: 937,
              33727: 945,
              33728: 946,
              33729: 947,
              33730: 948,
              33731: 949,
              33732: 950,
              33733: 951,
              33734: 952,
              33735: 953,
              33736: 954,
              33737: 955,
              33738: 956,
              33739: 957,
              33740: 958,
              33741: 959,
              33742: 960,
              33743: 961,
              33744: 963,
              33745: 964,
              33746: 965,
              33747: 966,
              33748: 967,
              33749: 968,
              33750: 969,
              33856: 1040,
              33857: 1041,
              33858: 1042,
              33859: 1043,
              33860: 1044,
              33861: 1045,
              33862: 1025,
              33863: 1046,
              33864: 1047,
              33865: 1048,
              33866: 1049,
              33867: 1050,
              33868: 1051,
              33869: 1052,
              33870: 1053,
              33871: 1054,
              33872: 1055,
              33873: 1056,
              33874: 1057,
              33875: 1058,
              33876: 1059,
              33877: 1060,
              33878: 1061,
              33879: 1062,
              33880: 1063,
              33881: 1064,
              33882: 1065,
              33883: 1066,
              33884: 1067,
              33885: 1068,
              33886: 1069,
              33887: 1070,
              33888: 1071,
              33904: 1072,
              33905: 1073,
              33906: 1074,
              33907: 1075,
              33908: 1076,
              33909: 1077,
              33910: 1105,
              33911: 1078,
              33912: 1079,
              33913: 1080,
              33914: 1081,
              33915: 1082,
              33916: 1083,
              33917: 1084,
              33918: 1085,
              33920: 1086,
              33921: 1087,
              33922: 1088,
              33923: 1089,
              33924: 1090,
              33925: 1091,
              33926: 1092,
              33927: 1093,
              33928: 1094,
              33929: 1095,
              33930: 1096,
              33931: 1097,
              33932: 1098,
              33933: 1099,
              33934: 1100,
              33935: 1101,
              33936: 1102,
              33937: 1103,
              33951: 9472,
              33952: 9474,
              33953: 9484,
              33954: 9488,
              33955: 9496,
              33956: 9492,
              33957: 9500,
              33958: 9516,
              33959: 9508,
              33960: 9524,
              33961: 9532,
              33962: 9473,
              33963: 9475,
              33964: 9487,
              33965: 9491,
              33966: 9499,
              33967: 9495,
              33968: 9507,
              33969: 9523,
              33970: 9515,
              33971: 9531,
              33972: 9547,
              33973: 9504,
              33974: 9519,
              33975: 9512,
              33976: 9527,
              33977: 9535,
              33978: 9501,
              33979: 9520,
              33980: 9509,
              33981: 9528,
              33982: 9538,
              34975: 20124,
              34976: 21782,
              34977: 23043,
              34978: 38463,
              34979: 21696,
              34980: 24859,
              34981: 25384,
              34982: 23030,
              34983: 36898,
              34984: 33909,
              34985: 33564,
              34986: 31312,
              34987: 24746,
              34988: 25569,
              34989: 28197,
              34990: 26093,
              34991: 33894,
              34992: 33446,
              34993: 39925,
              34994: 26771,
              34995: 22311,
              34996: 26017,
              34997: 25201,
              34998: 23451,
              34999: 22992,
              35e3: 34427,
              35001: 39156,
              35002: 32098,
              35003: 32190,
              35004: 39822,
              35005: 25110,
              35006: 31903,
              35007: 34999,
              35008: 23433,
              35009: 24245,
              35010: 25353,
              35011: 26263,
              35012: 26696,
              35013: 38343,
              35014: 38797,
              35015: 26447,
              35016: 20197,
              35017: 20234,
              35018: 20301,
              35019: 20381,
              35020: 20553,
              35021: 22258,
              35022: 22839,
              35023: 22996,
              35024: 23041,
              35025: 23561,
              35026: 24799,
              35027: 24847,
              35028: 24944,
              35029: 26131,
              35030: 26885,
              35031: 28858,
              35032: 30031,
              35033: 30064,
              35034: 31227,
              35035: 32173,
              35036: 32239,
              35037: 32963,
              35038: 33806,
              35039: 34915,
              35040: 35586,
              35041: 36949,
              35042: 36986,
              35043: 21307,
              35044: 20117,
              35045: 20133,
              35046: 22495,
              35047: 32946,
              35048: 37057,
              35049: 30959,
              35050: 19968,
              35051: 22769,
              35052: 28322,
              35053: 36920,
              35054: 31282,
              35055: 33576,
              35056: 33419,
              35057: 39983,
              35058: 20801,
              35059: 21360,
              35060: 21693,
              35061: 21729,
              35062: 22240,
              35063: 23035,
              35064: 24341,
              35065: 39154,
              35066: 28139,
              35067: 32996,
              35068: 34093,
              35136: 38498,
              35137: 38512,
              35138: 38560,
              35139: 38907,
              35140: 21515,
              35141: 21491,
              35142: 23431,
              35143: 28879,
              35144: 32701,
              35145: 36802,
              35146: 38632,
              35147: 21359,
              35148: 40284,
              35149: 31418,
              35150: 19985,
              35151: 30867,
              35152: 33276,
              35153: 28198,
              35154: 22040,
              35155: 21764,
              35156: 27421,
              35157: 34074,
              35158: 39995,
              35159: 23013,
              35160: 21417,
              35161: 28006,
              35162: 29916,
              35163: 38287,
              35164: 22082,
              35165: 20113,
              35166: 36939,
              35167: 38642,
              35168: 33615,
              35169: 39180,
              35170: 21473,
              35171: 21942,
              35172: 23344,
              35173: 24433,
              35174: 26144,
              35175: 26355,
              35176: 26628,
              35177: 27704,
              35178: 27891,
              35179: 27945,
              35180: 29787,
              35181: 30408,
              35182: 31310,
              35183: 38964,
              35184: 33521,
              35185: 34907,
              35186: 35424,
              35187: 37613,
              35188: 28082,
              35189: 30123,
              35190: 30410,
              35191: 39365,
              35192: 24742,
              35193: 35585,
              35194: 36234,
              35195: 38322,
              35196: 27022,
              35197: 21421,
              35198: 20870,
              35200: 22290,
              35201: 22576,
              35202: 22852,
              35203: 23476,
              35204: 24310,
              35205: 24616,
              35206: 25513,
              35207: 25588,
              35208: 27839,
              35209: 28436,
              35210: 28814,
              35211: 28948,
              35212: 29017,
              35213: 29141,
              35214: 29503,
              35215: 32257,
              35216: 33398,
              35217: 33489,
              35218: 34199,
              35219: 36960,
              35220: 37467,
              35221: 40219,
              35222: 22633,
              35223: 26044,
              35224: 27738,
              35225: 29989,
              35226: 20985,
              35227: 22830,
              35228: 22885,
              35229: 24448,
              35230: 24540,
              35231: 25276,
              35232: 26106,
              35233: 27178,
              35234: 27431,
              35235: 27572,
              35236: 29579,
              35237: 32705,
              35238: 35158,
              35239: 40236,
              35240: 40206,
              35241: 40644,
              35242: 23713,
              35243: 27798,
              35244: 33659,
              35245: 20740,
              35246: 23627,
              35247: 25014,
              35248: 33222,
              35249: 26742,
              35250: 29281,
              35251: 20057,
              35252: 20474,
              35253: 21368,
              35254: 24681,
              35255: 28201,
              35256: 31311,
              35257: 38899,
              35258: 19979,
              35259: 21270,
              35260: 20206,
              35261: 20309,
              35262: 20285,
              35263: 20385,
              35264: 20339,
              35265: 21152,
              35266: 21487,
              35267: 22025,
              35268: 22799,
              35269: 23233,
              35270: 23478,
              35271: 23521,
              35272: 31185,
              35273: 26247,
              35274: 26524,
              35275: 26550,
              35276: 27468,
              35277: 27827,
              35278: 28779,
              35279: 29634,
              35280: 31117,
              35281: 31166,
              35282: 31292,
              35283: 31623,
              35284: 33457,
              35285: 33499,
              35286: 33540,
              35287: 33655,
              35288: 33775,
              35289: 33747,
              35290: 34662,
              35291: 35506,
              35292: 22057,
              35293: 36008,
              35294: 36838,
              35295: 36942,
              35296: 38686,
              35297: 34442,
              35298: 20420,
              35299: 23784,
              35300: 25105,
              35301: 29273,
              35302: 30011,
              35303: 33253,
              35304: 33469,
              35305: 34558,
              35306: 36032,
              35307: 38597,
              35308: 39187,
              35309: 39381,
              35310: 20171,
              35311: 20250,
              35312: 35299,
              35313: 22238,
              35314: 22602,
              35315: 22730,
              35316: 24315,
              35317: 24555,
              35318: 24618,
              35319: 24724,
              35320: 24674,
              35321: 25040,
              35322: 25106,
              35323: 25296,
              35324: 25913,
              35392: 39745,
              35393: 26214,
              35394: 26800,
              35395: 28023,
              35396: 28784,
              35397: 30028,
              35398: 30342,
              35399: 32117,
              35400: 33445,
              35401: 34809,
              35402: 38283,
              35403: 38542,
              35404: 35997,
              35405: 20977,
              35406: 21182,
              35407: 22806,
              35408: 21683,
              35409: 23475,
              35410: 23830,
              35411: 24936,
              35412: 27010,
              35413: 28079,
              35414: 30861,
              35415: 33995,
              35416: 34903,
              35417: 35442,
              35418: 37799,
              35419: 39608,
              35420: 28012,
              35421: 39336,
              35422: 34521,
              35423: 22435,
              35424: 26623,
              35425: 34510,
              35426: 37390,
              35427: 21123,
              35428: 22151,
              35429: 21508,
              35430: 24275,
              35431: 25313,
              35432: 25785,
              35433: 26684,
              35434: 26680,
              35435: 27579,
              35436: 29554,
              35437: 30906,
              35438: 31339,
              35439: 35226,
              35440: 35282,
              35441: 36203,
              35442: 36611,
              35443: 37101,
              35444: 38307,
              35445: 38548,
              35446: 38761,
              35447: 23398,
              35448: 23731,
              35449: 27005,
              35450: 38989,
              35451: 38990,
              35452: 25499,
              35453: 31520,
              35454: 27179,
              35456: 27263,
              35457: 26806,
              35458: 39949,
              35459: 28511,
              35460: 21106,
              35461: 21917,
              35462: 24688,
              35463: 25324,
              35464: 27963,
              35465: 28167,
              35466: 28369,
              35467: 33883,
              35468: 35088,
              35469: 36676,
              35470: 19988,
              35471: 39993,
              35472: 21494,
              35473: 26907,
              35474: 27194,
              35475: 38788,
              35476: 26666,
              35477: 20828,
              35478: 31427,
              35479: 33970,
              35480: 37340,
              35481: 37772,
              35482: 22107,
              35483: 40232,
              35484: 26658,
              35485: 33541,
              35486: 33841,
              35487: 31909,
              35488: 21e3,
              35489: 33477,
              35490: 29926,
              35491: 20094,
              35492: 20355,
              35493: 20896,
              35494: 23506,
              35495: 21002,
              35496: 21208,
              35497: 21223,
              35498: 24059,
              35499: 21914,
              35500: 22570,
              35501: 23014,
              35502: 23436,
              35503: 23448,
              35504: 23515,
              35505: 24178,
              35506: 24185,
              35507: 24739,
              35508: 24863,
              35509: 24931,
              35510: 25022,
              35511: 25563,
              35512: 25954,
              35513: 26577,
              35514: 26707,
              35515: 26874,
              35516: 27454,
              35517: 27475,
              35518: 27735,
              35519: 28450,
              35520: 28567,
              35521: 28485,
              35522: 29872,
              35523: 29976,
              35524: 30435,
              35525: 30475,
              35526: 31487,
              35527: 31649,
              35528: 31777,
              35529: 32233,
              35530: 32566,
              35531: 32752,
              35532: 32925,
              35533: 33382,
              35534: 33694,
              35535: 35251,
              35536: 35532,
              35537: 36011,
              35538: 36996,
              35539: 37969,
              35540: 38291,
              35541: 38289,
              35542: 38306,
              35543: 38501,
              35544: 38867,
              35545: 39208,
              35546: 33304,
              35547: 20024,
              35548: 21547,
              35549: 23736,
              35550: 24012,
              35551: 29609,
              35552: 30284,
              35553: 30524,
              35554: 23721,
              35555: 32747,
              35556: 36107,
              35557: 38593,
              35558: 38929,
              35559: 38996,
              35560: 39e3,
              35561: 20225,
              35562: 20238,
              35563: 21361,
              35564: 21916,
              35565: 22120,
              35566: 22522,
              35567: 22855,
              35568: 23305,
              35569: 23492,
              35570: 23696,
              35571: 24076,
              35572: 24190,
              35573: 24524,
              35574: 25582,
              35575: 26426,
              35576: 26071,
              35577: 26082,
              35578: 26399,
              35579: 26827,
              35580: 26820,
              35648: 27231,
              35649: 24112,
              35650: 27589,
              35651: 27671,
              35652: 27773,
              35653: 30079,
              35654: 31048,
              35655: 23395,
              35656: 31232,
              35657: 32e3,
              35658: 24509,
              35659: 35215,
              35660: 35352,
              35661: 36020,
              35662: 36215,
              35663: 36556,
              35664: 36637,
              35665: 39138,
              35666: 39438,
              35667: 39740,
              35668: 20096,
              35669: 20605,
              35670: 20736,
              35671: 22931,
              35672: 23452,
              35673: 25135,
              35674: 25216,
              35675: 25836,
              35676: 27450,
              35677: 29344,
              35678: 30097,
              35679: 31047,
              35680: 32681,
              35681: 34811,
              35682: 35516,
              35683: 35696,
              35684: 25516,
              35685: 33738,
              35686: 38816,
              35687: 21513,
              35688: 21507,
              35689: 21931,
              35690: 26708,
              35691: 27224,
              35692: 35440,
              35693: 30759,
              35694: 26485,
              35695: 40653,
              35696: 21364,
              35697: 23458,
              35698: 33050,
              35699: 34384,
              35700: 36870,
              35701: 19992,
              35702: 20037,
              35703: 20167,
              35704: 20241,
              35705: 21450,
              35706: 21560,
              35707: 23470,
              35708: 24339,
              35709: 24613,
              35710: 25937,
              35712: 26429,
              35713: 27714,
              35714: 27762,
              35715: 27875,
              35716: 28792,
              35717: 29699,
              35718: 31350,
              35719: 31406,
              35720: 31496,
              35721: 32026,
              35722: 31998,
              35723: 32102,
              35724: 26087,
              35725: 29275,
              35726: 21435,
              35727: 23621,
              35728: 24040,
              35729: 25298,
              35730: 25312,
              35731: 25369,
              35732: 28192,
              35733: 34394,
              35734: 35377,
              35735: 36317,
              35736: 37624,
              35737: 28417,
              35738: 31142,
              35739: 39770,
              35740: 20136,
              35741: 20139,
              35742: 20140,
              35743: 20379,
              35744: 20384,
              35745: 20689,
              35746: 20807,
              35747: 31478,
              35748: 20849,
              35749: 20982,
              35750: 21332,
              35751: 21281,
              35752: 21375,
              35753: 21483,
              35754: 21932,
              35755: 22659,
              35756: 23777,
              35757: 24375,
              35758: 24394,
              35759: 24623,
              35760: 24656,
              35761: 24685,
              35762: 25375,
              35763: 25945,
              35764: 27211,
              35765: 27841,
              35766: 29378,
              35767: 29421,
              35768: 30703,
              35769: 33016,
              35770: 33029,
              35771: 33288,
              35772: 34126,
              35773: 37111,
              35774: 37857,
              35775: 38911,
              35776: 39255,
              35777: 39514,
              35778: 20208,
              35779: 20957,
              35780: 23597,
              35781: 26241,
              35782: 26989,
              35783: 23616,
              35784: 26354,
              35785: 26997,
              35786: 29577,
              35787: 26704,
              35788: 31873,
              35789: 20677,
              35790: 21220,
              35791: 22343,
              35792: 24062,
              35793: 37670,
              35794: 26020,
              35795: 27427,
              35796: 27453,
              35797: 29748,
              35798: 31105,
              35799: 31165,
              35800: 31563,
              35801: 32202,
              35802: 33465,
              35803: 33740,
              35804: 34943,
              35805: 35167,
              35806: 35641,
              35807: 36817,
              35808: 37329,
              35809: 21535,
              35810: 37504,
              35811: 20061,
              35812: 20534,
              35813: 21477,
              35814: 21306,
              35815: 29399,
              35816: 29590,
              35817: 30697,
              35818: 33510,
              35819: 36527,
              35820: 39366,
              35821: 39368,
              35822: 39378,
              35823: 20855,
              35824: 24858,
              35825: 34398,
              35826: 21936,
              35827: 31354,
              35828: 20598,
              35829: 23507,
              35830: 36935,
              35831: 38533,
              35832: 20018,
              35833: 27355,
              35834: 37351,
              35835: 23633,
              35836: 23624,
              35904: 25496,
              35905: 31391,
              35906: 27795,
              35907: 38772,
              35908: 36705,
              35909: 31402,
              35910: 29066,
              35911: 38536,
              35912: 31874,
              35913: 26647,
              35914: 32368,
              35915: 26705,
              35916: 37740,
              35917: 21234,
              35918: 21531,
              35919: 34219,
              35920: 35347,
              35921: 32676,
              35922: 36557,
              35923: 37089,
              35924: 21350,
              35925: 34952,
              35926: 31041,
              35927: 20418,
              35928: 20670,
              35929: 21009,
              35930: 20804,
              35931: 21843,
              35932: 22317,
              35933: 29674,
              35934: 22411,
              35935: 22865,
              35936: 24418,
              35937: 24452,
              35938: 24693,
              35939: 24950,
              35940: 24935,
              35941: 25001,
              35942: 25522,
              35943: 25658,
              35944: 25964,
              35945: 26223,
              35946: 26690,
              35947: 28179,
              35948: 30054,
              35949: 31293,
              35950: 31995,
              35951: 32076,
              35952: 32153,
              35953: 32331,
              35954: 32619,
              35955: 33550,
              35956: 33610,
              35957: 34509,
              35958: 35336,
              35959: 35427,
              35960: 35686,
              35961: 36605,
              35962: 38938,
              35963: 40335,
              35964: 33464,
              35965: 36814,
              35966: 39912,
              35968: 21127,
              35969: 25119,
              35970: 25731,
              35971: 28608,
              35972: 38553,
              35973: 26689,
              35974: 20625,
              35975: 27424,
              35976: 27770,
              35977: 28500,
              35978: 31348,
              35979: 32080,
              35980: 34880,
              35981: 35363,
              35982: 26376,
              35983: 20214,
              35984: 20537,
              35985: 20518,
              35986: 20581,
              35987: 20860,
              35988: 21048,
              35989: 21091,
              35990: 21927,
              35991: 22287,
              35992: 22533,
              35993: 23244,
              35994: 24314,
              35995: 25010,
              35996: 25080,
              35997: 25331,
              35998: 25458,
              35999: 26908,
              36e3: 27177,
              36001: 29309,
              36002: 29356,
              36003: 29486,
              36004: 30740,
              36005: 30831,
              36006: 32121,
              36007: 30476,
              36008: 32937,
              36009: 35211,
              36010: 35609,
              36011: 36066,
              36012: 36562,
              36013: 36963,
              36014: 37749,
              36015: 38522,
              36016: 38997,
              36017: 39443,
              36018: 40568,
              36019: 20803,
              36020: 21407,
              36021: 21427,
              36022: 24187,
              36023: 24358,
              36024: 28187,
              36025: 28304,
              36026: 29572,
              36027: 29694,
              36028: 32067,
              36029: 33335,
              36030: 35328,
              36031: 35578,
              36032: 38480,
              36033: 20046,
              36034: 20491,
              36035: 21476,
              36036: 21628,
              36037: 22266,
              36038: 22993,
              36039: 23396,
              36040: 24049,
              36041: 24235,
              36042: 24359,
              36043: 25144,
              36044: 25925,
              36045: 26543,
              36046: 28246,
              36047: 29392,
              36048: 31946,
              36049: 34996,
              36050: 32929,
              36051: 32993,
              36052: 33776,
              36053: 34382,
              36054: 35463,
              36055: 36328,
              36056: 37431,
              36057: 38599,
              36058: 39015,
              36059: 40723,
              36060: 20116,
              36061: 20114,
              36062: 20237,
              36063: 21320,
              36064: 21577,
              36065: 21566,
              36066: 23087,
              36067: 24460,
              36068: 24481,
              36069: 24735,
              36070: 26791,
              36071: 27278,
              36072: 29786,
              36073: 30849,
              36074: 35486,
              36075: 35492,
              36076: 35703,
              36077: 37264,
              36078: 20062,
              36079: 39881,
              36080: 20132,
              36081: 20348,
              36082: 20399,
              36083: 20505,
              36084: 20502,
              36085: 20809,
              36086: 20844,
              36087: 21151,
              36088: 21177,
              36089: 21246,
              36090: 21402,
              36091: 21475,
              36092: 21521,
              36160: 21518,
              36161: 21897,
              36162: 22353,
              36163: 22434,
              36164: 22909,
              36165: 23380,
              36166: 23389,
              36167: 23439,
              36168: 24037,
              36169: 24039,
              36170: 24055,
              36171: 24184,
              36172: 24195,
              36173: 24218,
              36174: 24247,
              36175: 24344,
              36176: 24658,
              36177: 24908,
              36178: 25239,
              36179: 25304,
              36180: 25511,
              36181: 25915,
              36182: 26114,
              36183: 26179,
              36184: 26356,
              36185: 26477,
              36186: 26657,
              36187: 26775,
              36188: 27083,
              36189: 27743,
              36190: 27946,
              36191: 28009,
              36192: 28207,
              36193: 28317,
              36194: 30002,
              36195: 30343,
              36196: 30828,
              36197: 31295,
              36198: 31968,
              36199: 32005,
              36200: 32024,
              36201: 32094,
              36202: 32177,
              36203: 32789,
              36204: 32771,
              36205: 32943,
              36206: 32945,
              36207: 33108,
              36208: 33167,
              36209: 33322,
              36210: 33618,
              36211: 34892,
              36212: 34913,
              36213: 35611,
              36214: 36002,
              36215: 36092,
              36216: 37066,
              36217: 37237,
              36218: 37489,
              36219: 30783,
              36220: 37628,
              36221: 38308,
              36222: 38477,
              36224: 38917,
              36225: 39321,
              36226: 39640,
              36227: 40251,
              36228: 21083,
              36229: 21163,
              36230: 21495,
              36231: 21512,
              36232: 22741,
              36233: 25335,
              36234: 28640,
              36235: 35946,
              36236: 36703,
              36237: 40633,
              36238: 20811,
              36239: 21051,
              36240: 21578,
              36241: 22269,
              36242: 31296,
              36243: 37239,
              36244: 40288,
              36245: 40658,
              36246: 29508,
              36247: 28425,
              36248: 33136,
              36249: 29969,
              36250: 24573,
              36251: 24794,
              36252: 39592,
              36253: 29403,
              36254: 36796,
              36255: 27492,
              36256: 38915,
              36257: 20170,
              36258: 22256,
              36259: 22372,
              36260: 22718,
              36261: 23130,
              36262: 24680,
              36263: 25031,
              36264: 26127,
              36265: 26118,
              36266: 26681,
              36267: 26801,
              36268: 28151,
              36269: 30165,
              36270: 32058,
              36271: 33390,
              36272: 39746,
              36273: 20123,
              36274: 20304,
              36275: 21449,
              36276: 21766,
              36277: 23919,
              36278: 24038,
              36279: 24046,
              36280: 26619,
              36281: 27801,
              36282: 29811,
              36283: 30722,
              36284: 35408,
              36285: 37782,
              36286: 35039,
              36287: 22352,
              36288: 24231,
              36289: 25387,
              36290: 20661,
              36291: 20652,
              36292: 20877,
              36293: 26368,
              36294: 21705,
              36295: 22622,
              36296: 22971,
              36297: 23472,
              36298: 24425,
              36299: 25165,
              36300: 25505,
              36301: 26685,
              36302: 27507,
              36303: 28168,
              36304: 28797,
              36305: 37319,
              36306: 29312,
              36307: 30741,
              36308: 30758,
              36309: 31085,
              36310: 25998,
              36311: 32048,
              36312: 33756,
              36313: 35009,
              36314: 36617,
              36315: 38555,
              36316: 21092,
              36317: 22312,
              36318: 26448,
              36319: 32618,
              36320: 36001,
              36321: 20916,
              36322: 22338,
              36323: 38442,
              36324: 22586,
              36325: 27018,
              36326: 32948,
              36327: 21682,
              36328: 23822,
              36329: 22524,
              36330: 30869,
              36331: 40442,
              36332: 20316,
              36333: 21066,
              36334: 21643,
              36335: 25662,
              36336: 26152,
              36337: 26388,
              36338: 26613,
              36339: 31364,
              36340: 31574,
              36341: 32034,
              36342: 37679,
              36343: 26716,
              36344: 39853,
              36345: 31545,
              36346: 21273,
              36347: 20874,
              36348: 21047,
              36416: 23519,
              36417: 25334,
              36418: 25774,
              36419: 25830,
              36420: 26413,
              36421: 27578,
              36422: 34217,
              36423: 38609,
              36424: 30352,
              36425: 39894,
              36426: 25420,
              36427: 37638,
              36428: 39851,
              36429: 30399,
              36430: 26194,
              36431: 19977,
              36432: 20632,
              36433: 21442,
              36434: 23665,
              36435: 24808,
              36436: 25746,
              36437: 25955,
              36438: 26719,
              36439: 29158,
              36440: 29642,
              36441: 29987,
              36442: 31639,
              36443: 32386,
              36444: 34453,
              36445: 35715,
              36446: 36059,
              36447: 37240,
              36448: 39184,
              36449: 26028,
              36450: 26283,
              36451: 27531,
              36452: 20181,
              36453: 20180,
              36454: 20282,
              36455: 20351,
              36456: 21050,
              36457: 21496,
              36458: 21490,
              36459: 21987,
              36460: 22235,
              36461: 22763,
              36462: 22987,
              36463: 22985,
              36464: 23039,
              36465: 23376,
              36466: 23629,
              36467: 24066,
              36468: 24107,
              36469: 24535,
              36470: 24605,
              36471: 25351,
              36472: 25903,
              36473: 23388,
              36474: 26031,
              36475: 26045,
              36476: 26088,
              36477: 26525,
              36478: 27490,
              36480: 27515,
              36481: 27663,
              36482: 29509,
              36483: 31049,
              36484: 31169,
              36485: 31992,
              36486: 32025,
              36487: 32043,
              36488: 32930,
              36489: 33026,
              36490: 33267,
              36491: 35222,
              36492: 35422,
              36493: 35433,
              36494: 35430,
              36495: 35468,
              36496: 35566,
              36497: 36039,
              36498: 36060,
              36499: 38604,
              36500: 39164,
              36501: 27503,
              36502: 20107,
              36503: 20284,
              36504: 20365,
              36505: 20816,
              36506: 23383,
              36507: 23546,
              36508: 24904,
              36509: 25345,
              36510: 26178,
              36511: 27425,
              36512: 28363,
              36513: 27835,
              36514: 29246,
              36515: 29885,
              36516: 30164,
              36517: 30913,
              36518: 31034,
              36519: 32780,
              36520: 32819,
              36521: 33258,
              36522: 33940,
              36523: 36766,
              36524: 27728,
              36525: 40575,
              36526: 24335,
              36527: 35672,
              36528: 40235,
              36529: 31482,
              36530: 36600,
              36531: 23437,
              36532: 38635,
              36533: 19971,
              36534: 21489,
              36535: 22519,
              36536: 22833,
              36537: 23241,
              36538: 23460,
              36539: 24713,
              36540: 28287,
              36541: 28422,
              36542: 30142,
              36543: 36074,
              36544: 23455,
              36545: 34048,
              36546: 31712,
              36547: 20594,
              36548: 26612,
              36549: 33437,
              36550: 23649,
              36551: 34122,
              36552: 32286,
              36553: 33294,
              36554: 20889,
              36555: 23556,
              36556: 25448,
              36557: 36198,
              36558: 26012,
              36559: 29038,
              36560: 31038,
              36561: 32023,
              36562: 32773,
              36563: 35613,
              36564: 36554,
              36565: 36974,
              36566: 34503,
              36567: 37034,
              36568: 20511,
              36569: 21242,
              36570: 23610,
              36571: 26451,
              36572: 28796,
              36573: 29237,
              36574: 37196,
              36575: 37320,
              36576: 37675,
              36577: 33509,
              36578: 23490,
              36579: 24369,
              36580: 24825,
              36581: 20027,
              36582: 21462,
              36583: 23432,
              36584: 25163,
              36585: 26417,
              36586: 27530,
              36587: 29417,
              36588: 29664,
              36589: 31278,
              36590: 33131,
              36591: 36259,
              36592: 37202,
              36593: 39318,
              36594: 20754,
              36595: 21463,
              36596: 21610,
              36597: 23551,
              36598: 25480,
              36599: 27193,
              36600: 32172,
              36601: 38656,
              36602: 22234,
              36603: 21454,
              36604: 21608,
              36672: 23447,
              36673: 23601,
              36674: 24030,
              36675: 20462,
              36676: 24833,
              36677: 25342,
              36678: 27954,
              36679: 31168,
              36680: 31179,
              36681: 32066,
              36682: 32333,
              36683: 32722,
              36684: 33261,
              36685: 33311,
              36686: 33936,
              36687: 34886,
              36688: 35186,
              36689: 35728,
              36690: 36468,
              36691: 36655,
              36692: 36913,
              36693: 37195,
              36694: 37228,
              36695: 38598,
              36696: 37276,
              36697: 20160,
              36698: 20303,
              36699: 20805,
              36700: 21313,
              36701: 24467,
              36702: 25102,
              36703: 26580,
              36704: 27713,
              36705: 28171,
              36706: 29539,
              36707: 32294,
              36708: 37325,
              36709: 37507,
              36710: 21460,
              36711: 22809,
              36712: 23487,
              36713: 28113,
              36714: 31069,
              36715: 32302,
              36716: 31899,
              36717: 22654,
              36718: 29087,
              36719: 20986,
              36720: 34899,
              36721: 36848,
              36722: 20426,
              36723: 23803,
              36724: 26149,
              36725: 30636,
              36726: 31459,
              36727: 33308,
              36728: 39423,
              36729: 20934,
              36730: 24490,
              36731: 26092,
              36732: 26991,
              36733: 27529,
              36734: 28147,
              36736: 28310,
              36737: 28516,
              36738: 30462,
              36739: 32020,
              36740: 24033,
              36741: 36981,
              36742: 37255,
              36743: 38918,
              36744: 20966,
              36745: 21021,
              36746: 25152,
              36747: 26257,
              36748: 26329,
              36749: 28186,
              36750: 24246,
              36751: 32210,
              36752: 32626,
              36753: 26360,
              36754: 34223,
              36755: 34295,
              36756: 35576,
              36757: 21161,
              36758: 21465,
              36759: 22899,
              36760: 24207,
              36761: 24464,
              36762: 24661,
              36763: 37604,
              36764: 38500,
              36765: 20663,
              36766: 20767,
              36767: 21213,
              36768: 21280,
              36769: 21319,
              36770: 21484,
              36771: 21736,
              36772: 21830,
              36773: 21809,
              36774: 22039,
              36775: 22888,
              36776: 22974,
              36777: 23100,
              36778: 23477,
              36779: 23558,
              36780: 23567,
              36781: 23569,
              36782: 23578,
              36783: 24196,
              36784: 24202,
              36785: 24288,
              36786: 24432,
              36787: 25215,
              36788: 25220,
              36789: 25307,
              36790: 25484,
              36791: 25463,
              36792: 26119,
              36793: 26124,
              36794: 26157,
              36795: 26230,
              36796: 26494,
              36797: 26786,
              36798: 27167,
              36799: 27189,
              36800: 27836,
              36801: 28040,
              36802: 28169,
              36803: 28248,
              36804: 28988,
              36805: 28966,
              36806: 29031,
              36807: 30151,
              36808: 30465,
              36809: 30813,
              36810: 30977,
              36811: 31077,
              36812: 31216,
              36813: 31456,
              36814: 31505,
              36815: 31911,
              36816: 32057,
              36817: 32918,
              36818: 33750,
              36819: 33931,
              36820: 34121,
              36821: 34909,
              36822: 35059,
              36823: 35359,
              36824: 35388,
              36825: 35412,
              36826: 35443,
              36827: 35937,
              36828: 36062,
              36829: 37284,
              36830: 37478,
              36831: 37758,
              36832: 37912,
              36833: 38556,
              36834: 38808,
              36835: 19978,
              36836: 19976,
              36837: 19998,
              36838: 20055,
              36839: 20887,
              36840: 21104,
              36841: 22478,
              36842: 22580,
              36843: 22732,
              36844: 23330,
              36845: 24120,
              36846: 24773,
              36847: 25854,
              36848: 26465,
              36849: 26454,
              36850: 27972,
              36851: 29366,
              36852: 30067,
              36853: 31331,
              36854: 33976,
              36855: 35698,
              36856: 37304,
              36857: 37664,
              36858: 22065,
              36859: 22516,
              36860: 39166,
              36928: 25325,
              36929: 26893,
              36930: 27542,
              36931: 29165,
              36932: 32340,
              36933: 32887,
              36934: 33394,
              36935: 35302,
              36936: 39135,
              36937: 34645,
              36938: 36785,
              36939: 23611,
              36940: 20280,
              36941: 20449,
              36942: 20405,
              36943: 21767,
              36944: 23072,
              36945: 23517,
              36946: 23529,
              36947: 24515,
              36948: 24910,
              36949: 25391,
              36950: 26032,
              36951: 26187,
              36952: 26862,
              36953: 27035,
              36954: 28024,
              36955: 28145,
              36956: 30003,
              36957: 30137,
              36958: 30495,
              36959: 31070,
              36960: 31206,
              36961: 32051,
              36962: 33251,
              36963: 33455,
              36964: 34218,
              36965: 35242,
              36966: 35386,
              36967: 36523,
              36968: 36763,
              36969: 36914,
              36970: 37341,
              36971: 38663,
              36972: 20154,
              36973: 20161,
              36974: 20995,
              36975: 22645,
              36976: 22764,
              36977: 23563,
              36978: 29978,
              36979: 23613,
              36980: 33102,
              36981: 35338,
              36982: 36805,
              36983: 38499,
              36984: 38765,
              36985: 31525,
              36986: 35535,
              36987: 38920,
              36988: 37218,
              36989: 22259,
              36990: 21416,
              36992: 36887,
              36993: 21561,
              36994: 22402,
              36995: 24101,
              36996: 25512,
              36997: 27700,
              36998: 28810,
              36999: 30561,
              37e3: 31883,
              37001: 32736,
              37002: 34928,
              37003: 36930,
              37004: 37204,
              37005: 37648,
              37006: 37656,
              37007: 38543,
              37008: 29790,
              37009: 39620,
              37010: 23815,
              37011: 23913,
              37012: 25968,
              37013: 26530,
              37014: 36264,
              37015: 38619,
              37016: 25454,
              37017: 26441,
              37018: 26905,
              37019: 33733,
              37020: 38935,
              37021: 38592,
              37022: 35070,
              37023: 28548,
              37024: 25722,
              37025: 23544,
              37026: 19990,
              37027: 28716,
              37028: 30045,
              37029: 26159,
              37030: 20932,
              37031: 21046,
              37032: 21218,
              37033: 22995,
              37034: 24449,
              37035: 24615,
              37036: 25104,
              37037: 25919,
              37038: 25972,
              37039: 26143,
              37040: 26228,
              37041: 26866,
              37042: 26646,
              37043: 27491,
              37044: 28165,
              37045: 29298,
              37046: 29983,
              37047: 30427,
              37048: 31934,
              37049: 32854,
              37050: 22768,
              37051: 35069,
              37052: 35199,
              37053: 35488,
              37054: 35475,
              37055: 35531,
              37056: 36893,
              37057: 37266,
              37058: 38738,
              37059: 38745,
              37060: 25993,
              37061: 31246,
              37062: 33030,
              37063: 38587,
              37064: 24109,
              37065: 24796,
              37066: 25114,
              37067: 26021,
              37068: 26132,
              37069: 26512,
              37070: 30707,
              37071: 31309,
              37072: 31821,
              37073: 32318,
              37074: 33034,
              37075: 36012,
              37076: 36196,
              37077: 36321,
              37078: 36447,
              37079: 30889,
              37080: 20999,
              37081: 25305,
              37082: 25509,
              37083: 25666,
              37084: 25240,
              37085: 35373,
              37086: 31363,
              37087: 31680,
              37088: 35500,
              37089: 38634,
              37090: 32118,
              37091: 33292,
              37092: 34633,
              37093: 20185,
              37094: 20808,
              37095: 21315,
              37096: 21344,
              37097: 23459,
              37098: 23554,
              37099: 23574,
              37100: 24029,
              37101: 25126,
              37102: 25159,
              37103: 25776,
              37104: 26643,
              37105: 26676,
              37106: 27849,
              37107: 27973,
              37108: 27927,
              37109: 26579,
              37110: 28508,
              37111: 29006,
              37112: 29053,
              37113: 26059,
              37114: 31359,
              37115: 31661,
              37116: 32218,
              37184: 32330,
              37185: 32680,
              37186: 33146,
              37187: 33307,
              37188: 33337,
              37189: 34214,
              37190: 35438,
              37191: 36046,
              37192: 36341,
              37193: 36984,
              37194: 36983,
              37195: 37549,
              37196: 37521,
              37197: 38275,
              37198: 39854,
              37199: 21069,
              37200: 21892,
              37201: 28472,
              37202: 28982,
              37203: 20840,
              37204: 31109,
              37205: 32341,
              37206: 33203,
              37207: 31950,
              37208: 22092,
              37209: 22609,
              37210: 23720,
              37211: 25514,
              37212: 26366,
              37213: 26365,
              37214: 26970,
              37215: 29401,
              37216: 30095,
              37217: 30094,
              37218: 30990,
              37219: 31062,
              37220: 31199,
              37221: 31895,
              37222: 32032,
              37223: 32068,
              37224: 34311,
              37225: 35380,
              37226: 38459,
              37227: 36961,
              37228: 40736,
              37229: 20711,
              37230: 21109,
              37231: 21452,
              37232: 21474,
              37233: 20489,
              37234: 21930,
              37235: 22766,
              37236: 22863,
              37237: 29245,
              37238: 23435,
              37239: 23652,
              37240: 21277,
              37241: 24803,
              37242: 24819,
              37243: 25436,
              37244: 25475,
              37245: 25407,
              37246: 25531,
              37248: 25805,
              37249: 26089,
              37250: 26361,
              37251: 24035,
              37252: 27085,
              37253: 27133,
              37254: 28437,
              37255: 29157,
              37256: 20105,
              37257: 30185,
              37258: 30456,
              37259: 31379,
              37260: 31967,
              37261: 32207,
              37262: 32156,
              37263: 32865,
              37264: 33609,
              37265: 33624,
              37266: 33900,
              37267: 33980,
              37268: 34299,
              37269: 35013,
              37270: 36208,
              37271: 36865,
              37272: 36973,
              37273: 37783,
              37274: 38684,
              37275: 39442,
              37276: 20687,
              37277: 22679,
              37278: 24974,
              37279: 33235,
              37280: 34101,
              37281: 36104,
              37282: 36896,
              37283: 20419,
              37284: 20596,
              37285: 21063,
              37286: 21363,
              37287: 24687,
              37288: 25417,
              37289: 26463,
              37290: 28204,
              37291: 36275,
              37292: 36895,
              37293: 20439,
              37294: 23646,
              37295: 36042,
              37296: 26063,
              37297: 32154,
              37298: 21330,
              37299: 34966,
              37300: 20854,
              37301: 25539,
              37302: 23384,
              37303: 23403,
              37304: 23562,
              37305: 25613,
              37306: 26449,
              37307: 36956,
              37308: 20182,
              37309: 22810,
              37310: 22826,
              37311: 27760,
              37312: 35409,
              37313: 21822,
              37314: 22549,
              37315: 22949,
              37316: 24816,
              37317: 25171,
              37318: 26561,
              37319: 33333,
              37320: 26965,
              37321: 38464,
              37322: 39364,
              37323: 39464,
              37324: 20307,
              37325: 22534,
              37326: 23550,
              37327: 32784,
              37328: 23729,
              37329: 24111,
              37330: 24453,
              37331: 24608,
              37332: 24907,
              37333: 25140,
              37334: 26367,
              37335: 27888,
              37336: 28382,
              37337: 32974,
              37338: 33151,
              37339: 33492,
              37340: 34955,
              37341: 36024,
              37342: 36864,
              37343: 36910,
              37344: 38538,
              37345: 40667,
              37346: 39899,
              37347: 20195,
              37348: 21488,
              37349: 22823,
              37350: 31532,
              37351: 37261,
              37352: 38988,
              37353: 40441,
              37354: 28381,
              37355: 28711,
              37356: 21331,
              37357: 21828,
              37358: 23429,
              37359: 25176,
              37360: 25246,
              37361: 25299,
              37362: 27810,
              37363: 28655,
              37364: 29730,
              37365: 35351,
              37366: 37944,
              37367: 28609,
              37368: 35582,
              37369: 33592,
              37370: 20967,
              37371: 34552,
              37372: 21482,
              37440: 21481,
              37441: 20294,
              37442: 36948,
              37443: 36784,
              37444: 22890,
              37445: 33073,
              37446: 24061,
              37447: 31466,
              37448: 36799,
              37449: 26842,
              37450: 35895,
              37451: 29432,
              37452: 40008,
              37453: 27197,
              37454: 35504,
              37455: 20025,
              37456: 21336,
              37457: 22022,
              37458: 22374,
              37459: 25285,
              37460: 25506,
              37461: 26086,
              37462: 27470,
              37463: 28129,
              37464: 28251,
              37465: 28845,
              37466: 30701,
              37467: 31471,
              37468: 31658,
              37469: 32187,
              37470: 32829,
              37471: 32966,
              37472: 34507,
              37473: 35477,
              37474: 37723,
              37475: 22243,
              37476: 22727,
              37477: 24382,
              37478: 26029,
              37479: 26262,
              37480: 27264,
              37481: 27573,
              37482: 30007,
              37483: 35527,
              37484: 20516,
              37485: 30693,
              37486: 22320,
              37487: 24347,
              37488: 24677,
              37489: 26234,
              37490: 27744,
              37491: 30196,
              37492: 31258,
              37493: 32622,
              37494: 33268,
              37495: 34584,
              37496: 36933,
              37497: 39347,
              37498: 31689,
              37499: 30044,
              37500: 31481,
              37501: 31569,
              37502: 33988,
              37504: 36880,
              37505: 31209,
              37506: 31378,
              37507: 33590,
              37508: 23265,
              37509: 30528,
              37510: 20013,
              37511: 20210,
              37512: 23449,
              37513: 24544,
              37514: 25277,
              37515: 26172,
              37516: 26609,
              37517: 27880,
              37518: 34411,
              37519: 34935,
              37520: 35387,
              37521: 37198,
              37522: 37619,
              37523: 39376,
              37524: 27159,
              37525: 28710,
              37526: 29482,
              37527: 33511,
              37528: 33879,
              37529: 36015,
              37530: 19969,
              37531: 20806,
              37532: 20939,
              37533: 21899,
              37534: 23541,
              37535: 24086,
              37536: 24115,
              37537: 24193,
              37538: 24340,
              37539: 24373,
              37540: 24427,
              37541: 24500,
              37542: 25074,
              37543: 25361,
              37544: 26274,
              37545: 26397,
              37546: 28526,
              37547: 29266,
              37548: 30010,
              37549: 30522,
              37550: 32884,
              37551: 33081,
              37552: 33144,
              37553: 34678,
              37554: 35519,
              37555: 35548,
              37556: 36229,
              37557: 36339,
              37558: 37530,
              37559: 38263,
              37560: 38914,
              37561: 40165,
              37562: 21189,
              37563: 25431,
              37564: 30452,
              37565: 26389,
              37566: 27784,
              37567: 29645,
              37568: 36035,
              37569: 37806,
              37570: 38515,
              37571: 27941,
              37572: 22684,
              37573: 26894,
              37574: 27084,
              37575: 36861,
              37576: 37786,
              37577: 30171,
              37578: 36890,
              37579: 22618,
              37580: 26626,
              37581: 25524,
              37582: 27131,
              37583: 20291,
              37584: 28460,
              37585: 26584,
              37586: 36795,
              37587: 34086,
              37588: 32180,
              37589: 37716,
              37590: 26943,
              37591: 28528,
              37592: 22378,
              37593: 22775,
              37594: 23340,
              37595: 32044,
              37596: 29226,
              37597: 21514,
              37598: 37347,
              37599: 40372,
              37600: 20141,
              37601: 20302,
              37602: 20572,
              37603: 20597,
              37604: 21059,
              37605: 35998,
              37606: 21576,
              37607: 22564,
              37608: 23450,
              37609: 24093,
              37610: 24213,
              37611: 24237,
              37612: 24311,
              37613: 24351,
              37614: 24716,
              37615: 25269,
              37616: 25402,
              37617: 25552,
              37618: 26799,
              37619: 27712,
              37620: 30855,
              37621: 31118,
              37622: 31243,
              37623: 32224,
              37624: 33351,
              37625: 35330,
              37626: 35558,
              37627: 36420,
              37628: 36883,
              37696: 37048,
              37697: 37165,
              37698: 37336,
              37699: 40718,
              37700: 27877,
              37701: 25688,
              37702: 25826,
              37703: 25973,
              37704: 28404,
              37705: 30340,
              37706: 31515,
              37707: 36969,
              37708: 37841,
              37709: 28346,
              37710: 21746,
              37711: 24505,
              37712: 25764,
              37713: 36685,
              37714: 36845,
              37715: 37444,
              37716: 20856,
              37717: 22635,
              37718: 22825,
              37719: 23637,
              37720: 24215,
              37721: 28155,
              37722: 32399,
              37723: 29980,
              37724: 36028,
              37725: 36578,
              37726: 39003,
              37727: 28857,
              37728: 20253,
              37729: 27583,
              37730: 28593,
              37731: 3e4,
              37732: 38651,
              37733: 20814,
              37734: 21520,
              37735: 22581,
              37736: 22615,
              37737: 22956,
              37738: 23648,
              37739: 24466,
              37740: 26007,
              37741: 26460,
              37742: 28193,
              37743: 30331,
              37744: 33759,
              37745: 36077,
              37746: 36884,
              37747: 37117,
              37748: 37709,
              37749: 30757,
              37750: 30778,
              37751: 21162,
              37752: 24230,
              37753: 22303,
              37754: 22900,
              37755: 24594,
              37756: 20498,
              37757: 20826,
              37758: 20908,
              37760: 20941,
              37761: 20992,
              37762: 21776,
              37763: 22612,
              37764: 22616,
              37765: 22871,
              37766: 23445,
              37767: 23798,
              37768: 23947,
              37769: 24764,
              37770: 25237,
              37771: 25645,
              37772: 26481,
              37773: 26691,
              37774: 26812,
              37775: 26847,
              37776: 30423,
              37777: 28120,
              37778: 28271,
              37779: 28059,
              37780: 28783,
              37781: 29128,
              37782: 24403,
              37783: 30168,
              37784: 31095,
              37785: 31561,
              37786: 31572,
              37787: 31570,
              37788: 31958,
              37789: 32113,
              37790: 21040,
              37791: 33891,
              37792: 34153,
              37793: 34276,
              37794: 35342,
              37795: 35588,
              37796: 35910,
              37797: 36367,
              37798: 36867,
              37799: 36879,
              37800: 37913,
              37801: 38518,
              37802: 38957,
              37803: 39472,
              37804: 38360,
              37805: 20685,
              37806: 21205,
              37807: 21516,
              37808: 22530,
              37809: 23566,
              37810: 24999,
              37811: 25758,
              37812: 27934,
              37813: 30643,
              37814: 31461,
              37815: 33012,
              37816: 33796,
              37817: 36947,
              37818: 37509,
              37819: 23776,
              37820: 40199,
              37821: 21311,
              37822: 24471,
              37823: 24499,
              37824: 28060,
              37825: 29305,
              37826: 30563,
              37827: 31167,
              37828: 31716,
              37829: 27602,
              37830: 29420,
              37831: 35501,
              37832: 26627,
              37833: 27233,
              37834: 20984,
              37835: 31361,
              37836: 26932,
              37837: 23626,
              37838: 40182,
              37839: 33515,
              37840: 23493,
              37841: 37193,
              37842: 28702,
              37843: 22136,
              37844: 23663,
              37845: 24775,
              37846: 25958,
              37847: 27788,
              37848: 35930,
              37849: 36929,
              37850: 38931,
              37851: 21585,
              37852: 26311,
              37853: 37389,
              37854: 22856,
              37855: 37027,
              37856: 20869,
              37857: 20045,
              37858: 20970,
              37859: 34201,
              37860: 35598,
              37861: 28760,
              37862: 25466,
              37863: 37707,
              37864: 26978,
              37865: 39348,
              37866: 32260,
              37867: 30071,
              37868: 21335,
              37869: 26976,
              37870: 36575,
              37871: 38627,
              37872: 27741,
              37873: 20108,
              37874: 23612,
              37875: 24336,
              37876: 36841,
              37877: 21250,
              37878: 36049,
              37879: 32905,
              37880: 34425,
              37881: 24319,
              37882: 26085,
              37883: 20083,
              37884: 20837,
              37952: 22914,
              37953: 23615,
              37954: 38894,
              37955: 20219,
              37956: 22922,
              37957: 24525,
              37958: 35469,
              37959: 28641,
              37960: 31152,
              37961: 31074,
              37962: 23527,
              37963: 33905,
              37964: 29483,
              37965: 29105,
              37966: 24180,
              37967: 24565,
              37968: 25467,
              37969: 25754,
              37970: 29123,
              37971: 31896,
              37972: 20035,
              37973: 24316,
              37974: 20043,
              37975: 22492,
              37976: 22178,
              37977: 24745,
              37978: 28611,
              37979: 32013,
              37980: 33021,
              37981: 33075,
              37982: 33215,
              37983: 36786,
              37984: 35223,
              37985: 34468,
              37986: 24052,
              37987: 25226,
              37988: 25773,
              37989: 35207,
              37990: 26487,
              37991: 27874,
              37992: 27966,
              37993: 29750,
              37994: 30772,
              37995: 23110,
              37996: 32629,
              37997: 33453,
              37998: 39340,
              37999: 20467,
              38e3: 24259,
              38001: 25309,
              38002: 25490,
              38003: 25943,
              38004: 26479,
              38005: 30403,
              38006: 29260,
              38007: 32972,
              38008: 32954,
              38009: 36649,
              38010: 37197,
              38011: 20493,
              38012: 22521,
              38013: 23186,
              38014: 26757,
              38016: 26995,
              38017: 29028,
              38018: 29437,
              38019: 36023,
              38020: 22770,
              38021: 36064,
              38022: 38506,
              38023: 36889,
              38024: 34687,
              38025: 31204,
              38026: 30695,
              38027: 33833,
              38028: 20271,
              38029: 21093,
              38030: 21338,
              38031: 25293,
              38032: 26575,
              38033: 27850,
              38034: 30333,
              38035: 31636,
              38036: 31893,
              38037: 33334,
              38038: 34180,
              38039: 36843,
              38040: 26333,
              38041: 28448,
              38042: 29190,
              38043: 32283,
              38044: 33707,
              38045: 39361,
              38046: 40614,
              38047: 20989,
              38048: 31665,
              38049: 30834,
              38050: 31672,
              38051: 32903,
              38052: 31560,
              38053: 27368,
              38054: 24161,
              38055: 32908,
              38056: 30033,
              38057: 30048,
              38058: 20843,
              38059: 37474,
              38060: 28300,
              38061: 30330,
              38062: 37271,
              38063: 39658,
              38064: 20240,
              38065: 32624,
              38066: 25244,
              38067: 31567,
              38068: 38309,
              38069: 40169,
              38070: 22138,
              38071: 22617,
              38072: 34532,
              38073: 38588,
              38074: 20276,
              38075: 21028,
              38076: 21322,
              38077: 21453,
              38078: 21467,
              38079: 24070,
              38080: 25644,
              38081: 26001,
              38082: 26495,
              38083: 27710,
              38084: 27726,
              38085: 29256,
              38086: 29359,
              38087: 29677,
              38088: 30036,
              38089: 32321,
              38090: 33324,
              38091: 34281,
              38092: 36009,
              38093: 31684,
              38094: 37318,
              38095: 29033,
              38096: 38930,
              38097: 39151,
              38098: 25405,
              38099: 26217,
              38100: 30058,
              38101: 30436,
              38102: 30928,
              38103: 34115,
              38104: 34542,
              38105: 21290,
              38106: 21329,
              38107: 21542,
              38108: 22915,
              38109: 24199,
              38110: 24444,
              38111: 24754,
              38112: 25161,
              38113: 25209,
              38114: 25259,
              38115: 26e3,
              38116: 27604,
              38117: 27852,
              38118: 30130,
              38119: 30382,
              38120: 30865,
              38121: 31192,
              38122: 32203,
              38123: 32631,
              38124: 32933,
              38125: 34987,
              38126: 35513,
              38127: 36027,
              38128: 36991,
              38129: 38750,
              38130: 39131,
              38131: 27147,
              38132: 31800,
              38133: 20633,
              38134: 23614,
              38135: 24494,
              38136: 26503,
              38137: 27608,
              38138: 29749,
              38139: 30473,
              38140: 32654,
              38208: 40763,
              38209: 26570,
              38210: 31255,
              38211: 21305,
              38212: 30091,
              38213: 39661,
              38214: 24422,
              38215: 33181,
              38216: 33777,
              38217: 32920,
              38218: 24380,
              38219: 24517,
              38220: 30050,
              38221: 31558,
              38222: 36924,
              38223: 26727,
              38224: 23019,
              38225: 23195,
              38226: 32016,
              38227: 30334,
              38228: 35628,
              38229: 20469,
              38230: 24426,
              38231: 27161,
              38232: 27703,
              38233: 28418,
              38234: 29922,
              38235: 31080,
              38236: 34920,
              38237: 35413,
              38238: 35961,
              38239: 24287,
              38240: 25551,
              38241: 30149,
              38242: 31186,
              38243: 33495,
              38244: 37672,
              38245: 37618,
              38246: 33948,
              38247: 34541,
              38248: 39981,
              38249: 21697,
              38250: 24428,
              38251: 25996,
              38252: 27996,
              38253: 28693,
              38254: 36007,
              38255: 36051,
              38256: 38971,
              38257: 25935,
              38258: 29942,
              38259: 19981,
              38260: 20184,
              38261: 22496,
              38262: 22827,
              38263: 23142,
              38264: 23500,
              38265: 20904,
              38266: 24067,
              38267: 24220,
              38268: 24598,
              38269: 25206,
              38270: 25975,
              38272: 26023,
              38273: 26222,
              38274: 28014,
              38275: 29238,
              38276: 31526,
              38277: 33104,
              38278: 33178,
              38279: 33433,
              38280: 35676,
              38281: 36e3,
              38282: 36070,
              38283: 36212,
              38284: 38428,
              38285: 38468,
              38286: 20398,
              38287: 25771,
              38288: 27494,
              38289: 33310,
              38290: 33889,
              38291: 34154,
              38292: 37096,
              38293: 23553,
              38294: 26963,
              38295: 39080,
              38296: 33914,
              38297: 34135,
              38298: 20239,
              38299: 21103,
              38300: 24489,
              38301: 24133,
              38302: 26381,
              38303: 31119,
              38304: 33145,
              38305: 35079,
              38306: 35206,
              38307: 28149,
              38308: 24343,
              38309: 25173,
              38310: 27832,
              38311: 20175,
              38312: 29289,
              38313: 39826,
              38314: 20998,
              38315: 21563,
              38316: 22132,
              38317: 22707,
              38318: 24996,
              38319: 25198,
              38320: 28954,
              38321: 22894,
              38322: 31881,
              38323: 31966,
              38324: 32027,
              38325: 38640,
              38326: 25991,
              38327: 32862,
              38328: 19993,
              38329: 20341,
              38330: 20853,
              38331: 22592,
              38332: 24163,
              38333: 24179,
              38334: 24330,
              38335: 26564,
              38336: 20006,
              38337: 34109,
              38338: 38281,
              38339: 38491,
              38340: 31859,
              38341: 38913,
              38342: 20731,
              38343: 22721,
              38344: 30294,
              38345: 30887,
              38346: 21029,
              38347: 30629,
              38348: 34065,
              38349: 31622,
              38350: 20559,
              38351: 22793,
              38352: 29255,
              38353: 31687,
              38354: 32232,
              38355: 36794,
              38356: 36820,
              38357: 36941,
              38358: 20415,
              38359: 21193,
              38360: 23081,
              38361: 24321,
              38362: 38829,
              38363: 20445,
              38364: 33303,
              38365: 37610,
              38366: 22275,
              38367: 25429,
              38368: 27497,
              38369: 29995,
              38370: 35036,
              38371: 36628,
              38372: 31298,
              38373: 21215,
              38374: 22675,
              38375: 24917,
              38376: 25098,
              38377: 26286,
              38378: 27597,
              38379: 31807,
              38380: 33769,
              38381: 20515,
              38382: 20472,
              38383: 21253,
              38384: 21574,
              38385: 22577,
              38386: 22857,
              38387: 23453,
              38388: 23792,
              38389: 23791,
              38390: 23849,
              38391: 24214,
              38392: 25265,
              38393: 25447,
              38394: 25918,
              38395: 26041,
              38396: 26379,
              38464: 27861,
              38465: 27873,
              38466: 28921,
              38467: 30770,
              38468: 32299,
              38469: 32990,
              38470: 33459,
              38471: 33804,
              38472: 34028,
              38473: 34562,
              38474: 35090,
              38475: 35370,
              38476: 35914,
              38477: 37030,
              38478: 37586,
              38479: 39165,
              38480: 40179,
              38481: 40300,
              38482: 20047,
              38483: 20129,
              38484: 20621,
              38485: 21078,
              38486: 22346,
              38487: 22952,
              38488: 24125,
              38489: 24536,
              38490: 24537,
              38491: 25151,
              38492: 26292,
              38493: 26395,
              38494: 26576,
              38495: 26834,
              38496: 20882,
              38497: 32033,
              38498: 32938,
              38499: 33192,
              38500: 35584,
              38501: 35980,
              38502: 36031,
              38503: 37502,
              38504: 38450,
              38505: 21536,
              38506: 38956,
              38507: 21271,
              38508: 20693,
              38509: 21340,
              38510: 22696,
              38511: 25778,
              38512: 26420,
              38513: 29287,
              38514: 30566,
              38515: 31302,
              38516: 37350,
              38517: 21187,
              38518: 27809,
              38519: 27526,
              38520: 22528,
              38521: 24140,
              38522: 22868,
              38523: 26412,
              38524: 32763,
              38525: 20961,
              38526: 30406,
              38528: 25705,
              38529: 30952,
              38530: 39764,
              38531: 40635,
              38532: 22475,
              38533: 22969,
              38534: 26151,
              38535: 26522,
              38536: 27598,
              38537: 21737,
              38538: 27097,
              38539: 24149,
              38540: 33180,
              38541: 26517,
              38542: 39850,
              38543: 26622,
              38544: 40018,
              38545: 26717,
              38546: 20134,
              38547: 20451,
              38548: 21448,
              38549: 25273,
              38550: 26411,
              38551: 27819,
              38552: 36804,
              38553: 20397,
              38554: 32365,
              38555: 40639,
              38556: 19975,
              38557: 24930,
              38558: 28288,
              38559: 28459,
              38560: 34067,
              38561: 21619,
              38562: 26410,
              38563: 39749,
              38564: 24051,
              38565: 31637,
              38566: 23724,
              38567: 23494,
              38568: 34588,
              38569: 28234,
              38570: 34001,
              38571: 31252,
              38572: 33032,
              38573: 22937,
              38574: 31885,
              38575: 27665,
              38576: 30496,
              38577: 21209,
              38578: 22818,
              38579: 28961,
              38580: 29279,
              38581: 30683,
              38582: 38695,
              38583: 40289,
              38584: 26891,
              38585: 23167,
              38586: 23064,
              38587: 20901,
              38588: 21517,
              38589: 21629,
              38590: 26126,
              38591: 30431,
              38592: 36855,
              38593: 37528,
              38594: 40180,
              38595: 23018,
              38596: 29277,
              38597: 28357,
              38598: 20813,
              38599: 26825,
              38600: 32191,
              38601: 32236,
              38602: 38754,
              38603: 40634,
              38604: 25720,
              38605: 27169,
              38606: 33538,
              38607: 22916,
              38608: 23391,
              38609: 27611,
              38610: 29467,
              38611: 30450,
              38612: 32178,
              38613: 32791,
              38614: 33945,
              38615: 20786,
              38616: 26408,
              38617: 40665,
              38618: 30446,
              38619: 26466,
              38620: 21247,
              38621: 39173,
              38622: 23588,
              38623: 25147,
              38624: 31870,
              38625: 36016,
              38626: 21839,
              38627: 24758,
              38628: 32011,
              38629: 38272,
              38630: 21249,
              38631: 20063,
              38632: 20918,
              38633: 22812,
              38634: 29242,
              38635: 32822,
              38636: 37326,
              38637: 24357,
              38638: 30690,
              38639: 21380,
              38640: 24441,
              38641: 32004,
              38642: 34220,
              38643: 35379,
              38644: 36493,
              38645: 38742,
              38646: 26611,
              38647: 34222,
              38648: 37971,
              38649: 24841,
              38650: 24840,
              38651: 27833,
              38652: 30290,
              38720: 35565,
              38721: 36664,
              38722: 21807,
              38723: 20305,
              38724: 20778,
              38725: 21191,
              38726: 21451,
              38727: 23461,
              38728: 24189,
              38729: 24736,
              38730: 24962,
              38731: 25558,
              38732: 26377,
              38733: 26586,
              38734: 28263,
              38735: 28044,
              38736: 29494,
              38737: 29495,
              38738: 30001,
              38739: 31056,
              38740: 35029,
              38741: 35480,
              38742: 36938,
              38743: 37009,
              38744: 37109,
              38745: 38596,
              38746: 34701,
              38747: 22805,
              38748: 20104,
              38749: 20313,
              38750: 19982,
              38751: 35465,
              38752: 36671,
              38753: 38928,
              38754: 20653,
              38755: 24188,
              38756: 22934,
              38757: 23481,
              38758: 24248,
              38759: 25562,
              38760: 25594,
              38761: 25793,
              38762: 26332,
              38763: 26954,
              38764: 27096,
              38765: 27915,
              38766: 28342,
              38767: 29076,
              38768: 29992,
              38769: 31407,
              38770: 32650,
              38771: 32768,
              38772: 33865,
              38773: 33993,
              38774: 35201,
              38775: 35617,
              38776: 36362,
              38777: 36965,
              38778: 38525,
              38779: 39178,
              38780: 24958,
              38781: 25233,
              38782: 27442,
              38784: 27779,
              38785: 28020,
              38786: 32716,
              38787: 32764,
              38788: 28096,
              38789: 32645,
              38790: 34746,
              38791: 35064,
              38792: 26469,
              38793: 33713,
              38794: 38972,
              38795: 38647,
              38796: 27931,
              38797: 32097,
              38798: 33853,
              38799: 37226,
              38800: 20081,
              38801: 21365,
              38802: 23888,
              38803: 27396,
              38804: 28651,
              38805: 34253,
              38806: 34349,
              38807: 35239,
              38808: 21033,
              38809: 21519,
              38810: 23653,
              38811: 26446,
              38812: 26792,
              38813: 29702,
              38814: 29827,
              38815: 30178,
              38816: 35023,
              38817: 35041,
              38818: 37324,
              38819: 38626,
              38820: 38520,
              38821: 24459,
              38822: 29575,
              38823: 31435,
              38824: 33870,
              38825: 25504,
              38826: 30053,
              38827: 21129,
              38828: 27969,
              38829: 28316,
              38830: 29705,
              38831: 30041,
              38832: 30827,
              38833: 31890,
              38834: 38534,
              38835: 31452,
              38836: 40845,
              38837: 20406,
              38838: 24942,
              38839: 26053,
              38840: 34396,
              38841: 20102,
              38842: 20142,
              38843: 20698,
              38844: 20001,
              38845: 20940,
              38846: 23534,
              38847: 26009,
              38848: 26753,
              38849: 28092,
              38850: 29471,
              38851: 30274,
              38852: 30637,
              38853: 31260,
              38854: 31975,
              38855: 33391,
              38856: 35538,
              38857: 36988,
              38858: 37327,
              38859: 38517,
              38860: 38936,
              38861: 21147,
              38862: 32209,
              38863: 20523,
              38864: 21400,
              38865: 26519,
              38866: 28107,
              38867: 29136,
              38868: 29747,
              38869: 33256,
              38870: 36650,
              38871: 38563,
              38872: 40023,
              38873: 40607,
              38874: 29792,
              38875: 22593,
              38876: 28057,
              38877: 32047,
              38878: 39006,
              38879: 20196,
              38880: 20278,
              38881: 20363,
              38882: 20919,
              38883: 21169,
              38884: 23994,
              38885: 24604,
              38886: 29618,
              38887: 31036,
              38888: 33491,
              38889: 37428,
              38890: 38583,
              38891: 38646,
              38892: 38666,
              38893: 40599,
              38894: 40802,
              38895: 26278,
              38896: 27508,
              38897: 21015,
              38898: 21155,
              38899: 28872,
              38900: 35010,
              38901: 24265,
              38902: 24651,
              38903: 24976,
              38904: 28451,
              38905: 29001,
              38906: 31806,
              38907: 32244,
              38908: 32879,
              38976: 34030,
              38977: 36899,
              38978: 37676,
              38979: 21570,
              38980: 39791,
              38981: 27347,
              38982: 28809,
              38983: 36034,
              38984: 36335,
              38985: 38706,
              38986: 21172,
              38987: 23105,
              38988: 24266,
              38989: 24324,
              38990: 26391,
              38991: 27004,
              38992: 27028,
              38993: 28010,
              38994: 28431,
              38995: 29282,
              38996: 29436,
              38997: 31725,
              38998: 32769,
              38999: 32894,
              39e3: 34635,
              39001: 37070,
              39002: 20845,
              39003: 40595,
              39004: 31108,
              39005: 32907,
              39006: 37682,
              39007: 35542,
              39008: 20525,
              39009: 21644,
              39010: 35441,
              39011: 27498,
              39012: 36036,
              39013: 33031,
              39014: 24785,
              39015: 26528,
              39016: 40434,
              39017: 20121,
              39018: 20120,
              39019: 39952,
              39020: 35435,
              39021: 34241,
              39022: 34152,
              39023: 26880,
              39024: 28286,
              39025: 30871,
              39026: 33109,
              39071: 24332,
              39072: 19984,
              39073: 19989,
              39074: 20010,
              39075: 20017,
              39076: 20022,
              39077: 20028,
              39078: 20031,
              39079: 20034,
              39080: 20054,
              39081: 20056,
              39082: 20098,
              39083: 20101,
              39084: 35947,
              39085: 20106,
              39086: 33298,
              39087: 24333,
              39088: 20110,
              39089: 20126,
              39090: 20127,
              39091: 20128,
              39092: 20130,
              39093: 20144,
              39094: 20147,
              39095: 20150,
              39096: 20174,
              39097: 20173,
              39098: 20164,
              39099: 20166,
              39100: 20162,
              39101: 20183,
              39102: 20190,
              39103: 20205,
              39104: 20191,
              39105: 20215,
              39106: 20233,
              39107: 20314,
              39108: 20272,
              39109: 20315,
              39110: 20317,
              39111: 20311,
              39112: 20295,
              39113: 20342,
              39114: 20360,
              39115: 20367,
              39116: 20376,
              39117: 20347,
              39118: 20329,
              39119: 20336,
              39120: 20369,
              39121: 20335,
              39122: 20358,
              39123: 20374,
              39124: 20760,
              39125: 20436,
              39126: 20447,
              39127: 20430,
              39128: 20440,
              39129: 20443,
              39130: 20433,
              39131: 20442,
              39132: 20432,
              39133: 20452,
              39134: 20453,
              39135: 20506,
              39136: 20520,
              39137: 20500,
              39138: 20522,
              39139: 20517,
              39140: 20485,
              39141: 20252,
              39142: 20470,
              39143: 20513,
              39144: 20521,
              39145: 20524,
              39146: 20478,
              39147: 20463,
              39148: 20497,
              39149: 20486,
              39150: 20547,
              39151: 20551,
              39152: 26371,
              39153: 20565,
              39154: 20560,
              39155: 20552,
              39156: 20570,
              39157: 20566,
              39158: 20588,
              39159: 20600,
              39160: 20608,
              39161: 20634,
              39162: 20613,
              39163: 20660,
              39164: 20658,
              39232: 20681,
              39233: 20682,
              39234: 20659,
              39235: 20674,
              39236: 20694,
              39237: 20702,
              39238: 20709,
              39239: 20717,
              39240: 20707,
              39241: 20718,
              39242: 20729,
              39243: 20725,
              39244: 20745,
              39245: 20737,
              39246: 20738,
              39247: 20758,
              39248: 20757,
              39249: 20756,
              39250: 20762,
              39251: 20769,
              39252: 20794,
              39253: 20791,
              39254: 20796,
              39255: 20795,
              39256: 20799,
              39257: 20800,
              39258: 20818,
              39259: 20812,
              39260: 20820,
              39261: 20834,
              39262: 31480,
              39263: 20841,
              39264: 20842,
              39265: 20846,
              39266: 20864,
              39267: 20866,
              39268: 22232,
              39269: 20876,
              39270: 20873,
              39271: 20879,
              39272: 20881,
              39273: 20883,
              39274: 20885,
              39275: 20886,
              39276: 20900,
              39277: 20902,
              39278: 20898,
              39279: 20905,
              39280: 20906,
              39281: 20907,
              39282: 20915,
              39283: 20913,
              39284: 20914,
              39285: 20912,
              39286: 20917,
              39287: 20925,
              39288: 20933,
              39289: 20937,
              39290: 20955,
              39291: 20960,
              39292: 34389,
              39293: 20969,
              39294: 20973,
              39296: 20976,
              39297: 20981,
              39298: 20990,
              39299: 20996,
              39300: 21003,
              39301: 21012,
              39302: 21006,
              39303: 21031,
              39304: 21034,
              39305: 21038,
              39306: 21043,
              39307: 21049,
              39308: 21071,
              39309: 21060,
              39310: 21067,
              39311: 21068,
              39312: 21086,
              39313: 21076,
              39314: 21098,
              39315: 21108,
              39316: 21097,
              39317: 21107,
              39318: 21119,
              39319: 21117,
              39320: 21133,
              39321: 21140,
              39322: 21138,
              39323: 21105,
              39324: 21128,
              39325: 21137,
              39326: 36776,
              39327: 36775,
              39328: 21164,
              39329: 21165,
              39330: 21180,
              39331: 21173,
              39332: 21185,
              39333: 21197,
              39334: 21207,
              39335: 21214,
              39336: 21219,
              39337: 21222,
              39338: 39149,
              39339: 21216,
              39340: 21235,
              39341: 21237,
              39342: 21240,
              39343: 21241,
              39344: 21254,
              39345: 21256,
              39346: 30008,
              39347: 21261,
              39348: 21264,
              39349: 21263,
              39350: 21269,
              39351: 21274,
              39352: 21283,
              39353: 21295,
              39354: 21297,
              39355: 21299,
              39356: 21304,
              39357: 21312,
              39358: 21318,
              39359: 21317,
              39360: 19991,
              39361: 21321,
              39362: 21325,
              39363: 20950,
              39364: 21342,
              39365: 21353,
              39366: 21358,
              39367: 22808,
              39368: 21371,
              39369: 21367,
              39370: 21378,
              39371: 21398,
              39372: 21408,
              39373: 21414,
              39374: 21413,
              39375: 21422,
              39376: 21424,
              39377: 21430,
              39378: 21443,
              39379: 31762,
              39380: 38617,
              39381: 21471,
              39382: 26364,
              39383: 29166,
              39384: 21486,
              39385: 21480,
              39386: 21485,
              39387: 21498,
              39388: 21505,
              39389: 21565,
              39390: 21568,
              39391: 21548,
              39392: 21549,
              39393: 21564,
              39394: 21550,
              39395: 21558,
              39396: 21545,
              39397: 21533,
              39398: 21582,
              39399: 21647,
              39400: 21621,
              39401: 21646,
              39402: 21599,
              39403: 21617,
              39404: 21623,
              39405: 21616,
              39406: 21650,
              39407: 21627,
              39408: 21632,
              39409: 21622,
              39410: 21636,
              39411: 21648,
              39412: 21638,
              39413: 21703,
              39414: 21666,
              39415: 21688,
              39416: 21669,
              39417: 21676,
              39418: 21700,
              39419: 21704,
              39420: 21672,
              39488: 21675,
              39489: 21698,
              39490: 21668,
              39491: 21694,
              39492: 21692,
              39493: 21720,
              39494: 21733,
              39495: 21734,
              39496: 21775,
              39497: 21780,
              39498: 21757,
              39499: 21742,
              39500: 21741,
              39501: 21754,
              39502: 21730,
              39503: 21817,
              39504: 21824,
              39505: 21859,
              39506: 21836,
              39507: 21806,
              39508: 21852,
              39509: 21829,
              39510: 21846,
              39511: 21847,
              39512: 21816,
              39513: 21811,
              39514: 21853,
              39515: 21913,
              39516: 21888,
              39517: 21679,
              39518: 21898,
              39519: 21919,
              39520: 21883,
              39521: 21886,
              39522: 21912,
              39523: 21918,
              39524: 21934,
              39525: 21884,
              39526: 21891,
              39527: 21929,
              39528: 21895,
              39529: 21928,
              39530: 21978,
              39531: 21957,
              39532: 21983,
              39533: 21956,
              39534: 21980,
              39535: 21988,
              39536: 21972,
              39537: 22036,
              39538: 22007,
              39539: 22038,
              39540: 22014,
              39541: 22013,
              39542: 22043,
              39543: 22009,
              39544: 22094,
              39545: 22096,
              39546: 29151,
              39547: 22068,
              39548: 22070,
              39549: 22066,
              39550: 22072,
              39552: 22123,
              39553: 22116,
              39554: 22063,
              39555: 22124,
              39556: 22122,
              39557: 22150,
              39558: 22144,
              39559: 22154,
              39560: 22176,
              39561: 22164,
              39562: 22159,
              39563: 22181,
              39564: 22190,
              39565: 22198,
              39566: 22196,
              39567: 22210,
              39568: 22204,
              39569: 22209,
              39570: 22211,
              39571: 22208,
              39572: 22216,
              39573: 22222,
              39574: 22225,
              39575: 22227,
              39576: 22231,
              39577: 22254,
              39578: 22265,
              39579: 22272,
              39580: 22271,
              39581: 22276,
              39582: 22281,
              39583: 22280,
              39584: 22283,
              39585: 22285,
              39586: 22291,
              39587: 22296,
              39588: 22294,
              39589: 21959,
              39590: 22300,
              39591: 22310,
              39592: 22327,
              39593: 22328,
              39594: 22350,
              39595: 22331,
              39596: 22336,
              39597: 22351,
              39598: 22377,
              39599: 22464,
              39600: 22408,
              39601: 22369,
              39602: 22399,
              39603: 22409,
              39604: 22419,
              39605: 22432,
              39606: 22451,
              39607: 22436,
              39608: 22442,
              39609: 22448,
              39610: 22467,
              39611: 22470,
              39612: 22484,
              39613: 22482,
              39614: 22483,
              39615: 22538,
              39616: 22486,
              39617: 22499,
              39618: 22539,
              39619: 22553,
              39620: 22557,
              39621: 22642,
              39622: 22561,
              39623: 22626,
              39624: 22603,
              39625: 22640,
              39626: 27584,
              39627: 22610,
              39628: 22589,
              39629: 22649,
              39630: 22661,
              39631: 22713,
              39632: 22687,
              39633: 22699,
              39634: 22714,
              39635: 22750,
              39636: 22715,
              39637: 22712,
              39638: 22702,
              39639: 22725,
              39640: 22739,
              39641: 22737,
              39642: 22743,
              39643: 22745,
              39644: 22744,
              39645: 22757,
              39646: 22748,
              39647: 22756,
              39648: 22751,
              39649: 22767,
              39650: 22778,
              39651: 22777,
              39652: 22779,
              39653: 22780,
              39654: 22781,
              39655: 22786,
              39656: 22794,
              39657: 22800,
              39658: 22811,
              39659: 26790,
              39660: 22821,
              39661: 22828,
              39662: 22829,
              39663: 22834,
              39664: 22840,
              39665: 22846,
              39666: 31442,
              39667: 22869,
              39668: 22864,
              39669: 22862,
              39670: 22874,
              39671: 22872,
              39672: 22882,
              39673: 22880,
              39674: 22887,
              39675: 22892,
              39676: 22889,
              39744: 22904,
              39745: 22913,
              39746: 22941,
              39747: 20318,
              39748: 20395,
              39749: 22947,
              39750: 22962,
              39751: 22982,
              39752: 23016,
              39753: 23004,
              39754: 22925,
              39755: 23001,
              39756: 23002,
              39757: 23077,
              39758: 23071,
              39759: 23057,
              39760: 23068,
              39761: 23049,
              39762: 23066,
              39763: 23104,
              39764: 23148,
              39765: 23113,
              39766: 23093,
              39767: 23094,
              39768: 23138,
              39769: 23146,
              39770: 23194,
              39771: 23228,
              39772: 23230,
              39773: 23243,
              39774: 23234,
              39775: 23229,
              39776: 23267,
              39777: 23255,
              39778: 23270,
              39779: 23273,
              39780: 23254,
              39781: 23290,
              39782: 23291,
              39783: 23308,
              39784: 23307,
              39785: 23318,
              39786: 23346,
              39787: 23248,
              39788: 23338,
              39789: 23350,
              39790: 23358,
              39791: 23363,
              39792: 23365,
              39793: 23360,
              39794: 23377,
              39795: 23381,
              39796: 23386,
              39797: 23387,
              39798: 23397,
              39799: 23401,
              39800: 23408,
              39801: 23411,
              39802: 23413,
              39803: 23416,
              39804: 25992,
              39805: 23418,
              39806: 23424,
              39808: 23427,
              39809: 23462,
              39810: 23480,
              39811: 23491,
              39812: 23495,
              39813: 23497,
              39814: 23508,
              39815: 23504,
              39816: 23524,
              39817: 23526,
              39818: 23522,
              39819: 23518,
              39820: 23525,
              39821: 23531,
              39822: 23536,
              39823: 23542,
              39824: 23539,
              39825: 23557,
              39826: 23559,
              39827: 23560,
              39828: 23565,
              39829: 23571,
              39830: 23584,
              39831: 23586,
              39832: 23592,
              39833: 23608,
              39834: 23609,
              39835: 23617,
              39836: 23622,
              39837: 23630,
              39838: 23635,
              39839: 23632,
              39840: 23631,
              39841: 23409,
              39842: 23660,
              39843: 23662,
              39844: 20066,
              39845: 23670,
              39846: 23673,
              39847: 23692,
              39848: 23697,
              39849: 23700,
              39850: 22939,
              39851: 23723,
              39852: 23739,
              39853: 23734,
              39854: 23740,
              39855: 23735,
              39856: 23749,
              39857: 23742,
              39858: 23751,
              39859: 23769,
              39860: 23785,
              39861: 23805,
              39862: 23802,
              39863: 23789,
              39864: 23948,
              39865: 23786,
              39866: 23819,
              39867: 23829,
              39868: 23831,
              39869: 23900,
              39870: 23839,
              39871: 23835,
              39872: 23825,
              39873: 23828,
              39874: 23842,
              39875: 23834,
              39876: 23833,
              39877: 23832,
              39878: 23884,
              39879: 23890,
              39880: 23886,
              39881: 23883,
              39882: 23916,
              39883: 23923,
              39884: 23926,
              39885: 23943,
              39886: 23940,
              39887: 23938,
              39888: 23970,
              39889: 23965,
              39890: 23980,
              39891: 23982,
              39892: 23997,
              39893: 23952,
              39894: 23991,
              39895: 23996,
              39896: 24009,
              39897: 24013,
              39898: 24019,
              39899: 24018,
              39900: 24022,
              39901: 24027,
              39902: 24043,
              39903: 24050,
              39904: 24053,
              39905: 24075,
              39906: 24090,
              39907: 24089,
              39908: 24081,
              39909: 24091,
              39910: 24118,
              39911: 24119,
              39912: 24132,
              39913: 24131,
              39914: 24128,
              39915: 24142,
              39916: 24151,
              39917: 24148,
              39918: 24159,
              39919: 24162,
              39920: 24164,
              39921: 24135,
              39922: 24181,
              39923: 24182,
              39924: 24186,
              39925: 40636,
              39926: 24191,
              39927: 24224,
              39928: 24257,
              39929: 24258,
              39930: 24264,
              39931: 24272,
              39932: 24271,
              4e4: 24278,
              40001: 24291,
              40002: 24285,
              40003: 24282,
              40004: 24283,
              40005: 24290,
              40006: 24289,
              40007: 24296,
              40008: 24297,
              40009: 24300,
              40010: 24305,
              40011: 24307,
              40012: 24304,
              40013: 24308,
              40014: 24312,
              40015: 24318,
              40016: 24323,
              40017: 24329,
              40018: 24413,
              40019: 24412,
              40020: 24331,
              40021: 24337,
              40022: 24342,
              40023: 24361,
              40024: 24365,
              40025: 24376,
              40026: 24385,
              40027: 24392,
              40028: 24396,
              40029: 24398,
              40030: 24367,
              40031: 24401,
              40032: 24406,
              40033: 24407,
              40034: 24409,
              40035: 24417,
              40036: 24429,
              40037: 24435,
              40038: 24439,
              40039: 24451,
              40040: 24450,
              40041: 24447,
              40042: 24458,
              40043: 24456,
              40044: 24465,
              40045: 24455,
              40046: 24478,
              40047: 24473,
              40048: 24472,
              40049: 24480,
              40050: 24488,
              40051: 24493,
              40052: 24508,
              40053: 24534,
              40054: 24571,
              40055: 24548,
              40056: 24568,
              40057: 24561,
              40058: 24541,
              40059: 24755,
              40060: 24575,
              40061: 24609,
              40062: 24672,
              40064: 24601,
              40065: 24592,
              40066: 24617,
              40067: 24590,
              40068: 24625,
              40069: 24603,
              40070: 24597,
              40071: 24619,
              40072: 24614,
              40073: 24591,
              40074: 24634,
              40075: 24666,
              40076: 24641,
              40077: 24682,
              40078: 24695,
              40079: 24671,
              40080: 24650,
              40081: 24646,
              40082: 24653,
              40083: 24675,
              40084: 24643,
              40085: 24676,
              40086: 24642,
              40087: 24684,
              40088: 24683,
              40089: 24665,
              40090: 24705,
              40091: 24717,
              40092: 24807,
              40093: 24707,
              40094: 24730,
              40095: 24708,
              40096: 24731,
              40097: 24726,
              40098: 24727,
              40099: 24722,
              40100: 24743,
              40101: 24715,
              40102: 24801,
              40103: 24760,
              40104: 24800,
              40105: 24787,
              40106: 24756,
              40107: 24560,
              40108: 24765,
              40109: 24774,
              40110: 24757,
              40111: 24792,
              40112: 24909,
              40113: 24853,
              40114: 24838,
              40115: 24822,
              40116: 24823,
              40117: 24832,
              40118: 24820,
              40119: 24826,
              40120: 24835,
              40121: 24865,
              40122: 24827,
              40123: 24817,
              40124: 24845,
              40125: 24846,
              40126: 24903,
              40127: 24894,
              40128: 24872,
              40129: 24871,
              40130: 24906,
              40131: 24895,
              40132: 24892,
              40133: 24876,
              40134: 24884,
              40135: 24893,
              40136: 24898,
              40137: 24900,
              40138: 24947,
              40139: 24951,
              40140: 24920,
              40141: 24921,
              40142: 24922,
              40143: 24939,
              40144: 24948,
              40145: 24943,
              40146: 24933,
              40147: 24945,
              40148: 24927,
              40149: 24925,
              40150: 24915,
              40151: 24949,
              40152: 24985,
              40153: 24982,
              40154: 24967,
              40155: 25004,
              40156: 24980,
              40157: 24986,
              40158: 24970,
              40159: 24977,
              40160: 25003,
              40161: 25006,
              40162: 25036,
              40163: 25034,
              40164: 25033,
              40165: 25079,
              40166: 25032,
              40167: 25027,
              40168: 25030,
              40169: 25018,
              40170: 25035,
              40171: 32633,
              40172: 25037,
              40173: 25062,
              40174: 25059,
              40175: 25078,
              40176: 25082,
              40177: 25076,
              40178: 25087,
              40179: 25085,
              40180: 25084,
              40181: 25086,
              40182: 25088,
              40183: 25096,
              40184: 25097,
              40185: 25101,
              40186: 25100,
              40187: 25108,
              40188: 25115,
              40256: 25118,
              40257: 25121,
              40258: 25130,
              40259: 25134,
              40260: 25136,
              40261: 25138,
              40262: 25139,
              40263: 25153,
              40264: 25166,
              40265: 25182,
              40266: 25187,
              40267: 25179,
              40268: 25184,
              40269: 25192,
              40270: 25212,
              40271: 25218,
              40272: 25225,
              40273: 25214,
              40274: 25234,
              40275: 25235,
              40276: 25238,
              40277: 25300,
              40278: 25219,
              40279: 25236,
              40280: 25303,
              40281: 25297,
              40282: 25275,
              40283: 25295,
              40284: 25343,
              40285: 25286,
              40286: 25812,
              40287: 25288,
              40288: 25308,
              40289: 25292,
              40290: 25290,
              40291: 25282,
              40292: 25287,
              40293: 25243,
              40294: 25289,
              40295: 25356,
              40296: 25326,
              40297: 25329,
              40298: 25383,
              40299: 25346,
              40300: 25352,
              40301: 25327,
              40302: 25333,
              40303: 25424,
              40304: 25406,
              40305: 25421,
              40306: 25628,
              40307: 25423,
              40308: 25494,
              40309: 25486,
              40310: 25472,
              40311: 25515,
              40312: 25462,
              40313: 25507,
              40314: 25487,
              40315: 25481,
              40316: 25503,
              40317: 25525,
              40318: 25451,
              40320: 25449,
              40321: 25534,
              40322: 25577,
              40323: 25536,
              40324: 25542,
              40325: 25571,
              40326: 25545,
              40327: 25554,
              40328: 25590,
              40329: 25540,
              40330: 25622,
              40331: 25652,
              40332: 25606,
              40333: 25619,
              40334: 25638,
              40335: 25654,
              40336: 25885,
              40337: 25623,
              40338: 25640,
              40339: 25615,
              40340: 25703,
              40341: 25711,
              40342: 25718,
              40343: 25678,
              40344: 25898,
              40345: 25749,
              40346: 25747,
              40347: 25765,
              40348: 25769,
              40349: 25736,
              40350: 25788,
              40351: 25818,
              40352: 25810,
              40353: 25797,
              40354: 25799,
              40355: 25787,
              40356: 25816,
              40357: 25794,
              40358: 25841,
              40359: 25831,
              40360: 33289,
              40361: 25824,
              40362: 25825,
              40363: 25260,
              40364: 25827,
              40365: 25839,
              40366: 25900,
              40367: 25846,
              40368: 25844,
              40369: 25842,
              40370: 25850,
              40371: 25856,
              40372: 25853,
              40373: 25880,
              40374: 25884,
              40375: 25861,
              40376: 25892,
              40377: 25891,
              40378: 25899,
              40379: 25908,
              40380: 25909,
              40381: 25911,
              40382: 25910,
              40383: 25912,
              40384: 30027,
              40385: 25928,
              40386: 25942,
              40387: 25941,
              40388: 25933,
              40389: 25944,
              40390: 25950,
              40391: 25949,
              40392: 25970,
              40393: 25976,
              40394: 25986,
              40395: 25987,
              40396: 35722,
              40397: 26011,
              40398: 26015,
              40399: 26027,
              40400: 26039,
              40401: 26051,
              40402: 26054,
              40403: 26049,
              40404: 26052,
              40405: 26060,
              40406: 26066,
              40407: 26075,
              40408: 26073,
              40409: 26080,
              40410: 26081,
              40411: 26097,
              40412: 26482,
              40413: 26122,
              40414: 26115,
              40415: 26107,
              40416: 26483,
              40417: 26165,
              40418: 26166,
              40419: 26164,
              40420: 26140,
              40421: 26191,
              40422: 26180,
              40423: 26185,
              40424: 26177,
              40425: 26206,
              40426: 26205,
              40427: 26212,
              40428: 26215,
              40429: 26216,
              40430: 26207,
              40431: 26210,
              40432: 26224,
              40433: 26243,
              40434: 26248,
              40435: 26254,
              40436: 26249,
              40437: 26244,
              40438: 26264,
              40439: 26269,
              40440: 26305,
              40441: 26297,
              40442: 26313,
              40443: 26302,
              40444: 26300,
              40512: 26308,
              40513: 26296,
              40514: 26326,
              40515: 26330,
              40516: 26336,
              40517: 26175,
              40518: 26342,
              40519: 26345,
              40520: 26352,
              40521: 26357,
              40522: 26359,
              40523: 26383,
              40524: 26390,
              40525: 26398,
              40526: 26406,
              40527: 26407,
              40528: 38712,
              40529: 26414,
              40530: 26431,
              40531: 26422,
              40532: 26433,
              40533: 26424,
              40534: 26423,
              40535: 26438,
              40536: 26462,
              40537: 26464,
              40538: 26457,
              40539: 26467,
              40540: 26468,
              40541: 26505,
              40542: 26480,
              40543: 26537,
              40544: 26492,
              40545: 26474,
              40546: 26508,
              40547: 26507,
              40548: 26534,
              40549: 26529,
              40550: 26501,
              40551: 26551,
              40552: 26607,
              40553: 26548,
              40554: 26604,
              40555: 26547,
              40556: 26601,
              40557: 26552,
              40558: 26596,
              40559: 26590,
              40560: 26589,
              40561: 26594,
              40562: 26606,
              40563: 26553,
              40564: 26574,
              40565: 26566,
              40566: 26599,
              40567: 27292,
              40568: 26654,
              40569: 26694,
              40570: 26665,
              40571: 26688,
              40572: 26701,
              40573: 26674,
              40574: 26702,
              40576: 26803,
              40577: 26667,
              40578: 26713,
              40579: 26723,
              40580: 26743,
              40581: 26751,
              40582: 26783,
              40583: 26767,
              40584: 26797,
              40585: 26772,
              40586: 26781,
              40587: 26779,
              40588: 26755,
              40589: 27310,
              40590: 26809,
              40591: 26740,
              40592: 26805,
              40593: 26784,
              40594: 26810,
              40595: 26895,
              40596: 26765,
              40597: 26750,
              40598: 26881,
              40599: 26826,
              40600: 26888,
              40601: 26840,
              40602: 26914,
              40603: 26918,
              40604: 26849,
              40605: 26892,
              40606: 26829,
              40607: 26836,
              40608: 26855,
              40609: 26837,
              40610: 26934,
              40611: 26898,
              40612: 26884,
              40613: 26839,
              40614: 26851,
              40615: 26917,
              40616: 26873,
              40617: 26848,
              40618: 26863,
              40619: 26920,
              40620: 26922,
              40621: 26906,
              40622: 26915,
              40623: 26913,
              40624: 26822,
              40625: 27001,
              40626: 26999,
              40627: 26972,
              40628: 27e3,
              40629: 26987,
              40630: 26964,
              40631: 27006,
              40632: 26990,
              40633: 26937,
              40634: 26996,
              40635: 26941,
              40636: 26969,
              40637: 26928,
              40638: 26977,
              40639: 26974,
              40640: 26973,
              40641: 27009,
              40642: 26986,
              40643: 27058,
              40644: 27054,
              40645: 27088,
              40646: 27071,
              40647: 27073,
              40648: 27091,
              40649: 27070,
              40650: 27086,
              40651: 23528,
              40652: 27082,
              40653: 27101,
              40654: 27067,
              40655: 27075,
              40656: 27047,
              40657: 27182,
              40658: 27025,
              40659: 27040,
              40660: 27036,
              40661: 27029,
              40662: 27060,
              40663: 27102,
              40664: 27112,
              40665: 27138,
              40666: 27163,
              40667: 27135,
              40668: 27402,
              40669: 27129,
              40670: 27122,
              40671: 27111,
              40672: 27141,
              40673: 27057,
              40674: 27166,
              40675: 27117,
              40676: 27156,
              40677: 27115,
              40678: 27146,
              40679: 27154,
              40680: 27329,
              40681: 27171,
              40682: 27155,
              40683: 27204,
              40684: 27148,
              40685: 27250,
              40686: 27190,
              40687: 27256,
              40688: 27207,
              40689: 27234,
              40690: 27225,
              40691: 27238,
              40692: 27208,
              40693: 27192,
              40694: 27170,
              40695: 27280,
              40696: 27277,
              40697: 27296,
              40698: 27268,
              40699: 27298,
              40700: 27299,
              40768: 27287,
              40769: 34327,
              40770: 27323,
              40771: 27331,
              40772: 27330,
              40773: 27320,
              40774: 27315,
              40775: 27308,
              40776: 27358,
              40777: 27345,
              40778: 27359,
              40779: 27306,
              40780: 27354,
              40781: 27370,
              40782: 27387,
              40783: 27397,
              40784: 34326,
              40785: 27386,
              40786: 27410,
              40787: 27414,
              40788: 39729,
              40789: 27423,
              40790: 27448,
              40791: 27447,
              40792: 30428,
              40793: 27449,
              40794: 39150,
              40795: 27463,
              40796: 27459,
              40797: 27465,
              40798: 27472,
              40799: 27481,
              40800: 27476,
              40801: 27483,
              40802: 27487,
              40803: 27489,
              40804: 27512,
              40805: 27513,
              40806: 27519,
              40807: 27520,
              40808: 27524,
              40809: 27523,
              40810: 27533,
              40811: 27544,
              40812: 27541,
              40813: 27550,
              40814: 27556,
              40815: 27562,
              40816: 27563,
              40817: 27567,
              40818: 27570,
              40819: 27569,
              40820: 27571,
              40821: 27575,
              40822: 27580,
              40823: 27590,
              40824: 27595,
              40825: 27603,
              40826: 27615,
              40827: 27628,
              40828: 27627,
              40829: 27635,
              40830: 27631,
              40832: 40638,
              40833: 27656,
              40834: 27667,
              40835: 27668,
              40836: 27675,
              40837: 27684,
              40838: 27683,
              40839: 27742,
              40840: 27733,
              40841: 27746,
              40842: 27754,
              40843: 27778,
              40844: 27789,
              40845: 27802,
              40846: 27777,
              40847: 27803,
              40848: 27774,
              40849: 27752,
              40850: 27763,
              40851: 27794,
              40852: 27792,
              40853: 27844,
              40854: 27889,
              40855: 27859,
              40856: 27837,
              40857: 27863,
              40858: 27845,
              40859: 27869,
              40860: 27822,
              40861: 27825,
              40862: 27838,
              40863: 27834,
              40864: 27867,
              40865: 27887,
              40866: 27865,
              40867: 27882,
              40868: 27935,
              40869: 34893,
              40870: 27958,
              40871: 27947,
              40872: 27965,
              40873: 27960,
              40874: 27929,
              40875: 27957,
              40876: 27955,
              40877: 27922,
              40878: 27916,
              40879: 28003,
              40880: 28051,
              40881: 28004,
              40882: 27994,
              40883: 28025,
              40884: 27993,
              40885: 28046,
              40886: 28053,
              40887: 28644,
              40888: 28037,
              40889: 28153,
              40890: 28181,
              40891: 28170,
              40892: 28085,
              40893: 28103,
              40894: 28134,
              40895: 28088,
              40896: 28102,
              40897: 28140,
              40898: 28126,
              40899: 28108,
              40900: 28136,
              40901: 28114,
              40902: 28101,
              40903: 28154,
              40904: 28121,
              40905: 28132,
              40906: 28117,
              40907: 28138,
              40908: 28142,
              40909: 28205,
              40910: 28270,
              40911: 28206,
              40912: 28185,
              40913: 28274,
              40914: 28255,
              40915: 28222,
              40916: 28195,
              40917: 28267,
              40918: 28203,
              40919: 28278,
              40920: 28237,
              40921: 28191,
              40922: 28227,
              40923: 28218,
              40924: 28238,
              40925: 28196,
              40926: 28415,
              40927: 28189,
              40928: 28216,
              40929: 28290,
              40930: 28330,
              40931: 28312,
              40932: 28361,
              40933: 28343,
              40934: 28371,
              40935: 28349,
              40936: 28335,
              40937: 28356,
              40938: 28338,
              40939: 28372,
              40940: 28373,
              40941: 28303,
              40942: 28325,
              40943: 28354,
              40944: 28319,
              40945: 28481,
              40946: 28433,
              40947: 28748,
              40948: 28396,
              40949: 28408,
              40950: 28414,
              40951: 28479,
              40952: 28402,
              40953: 28465,
              40954: 28399,
              40955: 28466,
              40956: 28364,
              161: 65377,
              162: 65378,
              163: 65379,
              164: 65380,
              165: 65381,
              166: 65382,
              167: 65383,
              168: 65384,
              169: 65385,
              170: 65386,
              171: 65387,
              172: 65388,
              173: 65389,
              174: 65390,
              175: 65391,
              176: 65392,
              177: 65393,
              178: 65394,
              179: 65395,
              180: 65396,
              181: 65397,
              182: 65398,
              183: 65399,
              184: 65400,
              185: 65401,
              186: 65402,
              187: 65403,
              188: 65404,
              189: 65405,
              190: 65406,
              191: 65407,
              192: 65408,
              193: 65409,
              194: 65410,
              195: 65411,
              196: 65412,
              197: 65413,
              198: 65414,
              199: 65415,
              200: 65416,
              201: 65417,
              202: 65418,
              203: 65419,
              204: 65420,
              205: 65421,
              206: 65422,
              207: 65423,
              208: 65424,
              209: 65425,
              210: 65426,
              211: 65427,
              212: 65428,
              213: 65429,
              214: 65430,
              215: 65431,
              216: 65432,
              217: 65433,
              218: 65434,
              219: 65435,
              220: 65436,
              221: 65437,
              222: 65438,
              223: 65439,
              57408: 28478,
              57409: 28435,
              57410: 28407,
              57411: 28550,
              57412: 28538,
              57413: 28536,
              57414: 28545,
              57415: 28544,
              57416: 28527,
              57417: 28507,
              57418: 28659,
              57419: 28525,
              57420: 28546,
              57421: 28540,
              57422: 28504,
              57423: 28558,
              57424: 28561,
              57425: 28610,
              57426: 28518,
              57427: 28595,
              57428: 28579,
              57429: 28577,
              57430: 28580,
              57431: 28601,
              57432: 28614,
              57433: 28586,
              57434: 28639,
              57435: 28629,
              57436: 28652,
              57437: 28628,
              57438: 28632,
              57439: 28657,
              57440: 28654,
              57441: 28635,
              57442: 28681,
              57443: 28683,
              57444: 28666,
              57445: 28689,
              57446: 28673,
              57447: 28687,
              57448: 28670,
              57449: 28699,
              57450: 28698,
              57451: 28532,
              57452: 28701,
              57453: 28696,
              57454: 28703,
              57455: 28720,
              57456: 28734,
              57457: 28722,
              57458: 28753,
              57459: 28771,
              57460: 28825,
              57461: 28818,
              57462: 28847,
              57463: 28913,
              57464: 28844,
              57465: 28856,
              57466: 28851,
              57467: 28846,
              57468: 28895,
              57469: 28875,
              57470: 28893,
              57472: 28889,
              57473: 28937,
              57474: 28925,
              57475: 28956,
              57476: 28953,
              57477: 29029,
              57478: 29013,
              57479: 29064,
              57480: 29030,
              57481: 29026,
              57482: 29004,
              57483: 29014,
              57484: 29036,
              57485: 29071,
              57486: 29179,
              57487: 29060,
              57488: 29077,
              57489: 29096,
              57490: 29100,
              57491: 29143,
              57492: 29113,
              57493: 29118,
              57494: 29138,
              57495: 29129,
              57496: 29140,
              57497: 29134,
              57498: 29152,
              57499: 29164,
              57500: 29159,
              57501: 29173,
              57502: 29180,
              57503: 29177,
              57504: 29183,
              57505: 29197,
              57506: 29200,
              57507: 29211,
              57508: 29224,
              57509: 29229,
              57510: 29228,
              57511: 29232,
              57512: 29234,
              57513: 29243,
              57514: 29244,
              57515: 29247,
              57516: 29248,
              57517: 29254,
              57518: 29259,
              57519: 29272,
              57520: 29300,
              57521: 29310,
              57522: 29314,
              57523: 29313,
              57524: 29319,
              57525: 29330,
              57526: 29334,
              57527: 29346,
              57528: 29351,
              57529: 29369,
              57530: 29362,
              57531: 29379,
              57532: 29382,
              57533: 29380,
              57534: 29390,
              57535: 29394,
              57536: 29410,
              57537: 29408,
              57538: 29409,
              57539: 29433,
              57540: 29431,
              57541: 20495,
              57542: 29463,
              57543: 29450,
              57544: 29468,
              57545: 29462,
              57546: 29469,
              57547: 29492,
              57548: 29487,
              57549: 29481,
              57550: 29477,
              57551: 29502,
              57552: 29518,
              57553: 29519,
              57554: 40664,
              57555: 29527,
              57556: 29546,
              57557: 29544,
              57558: 29552,
              57559: 29560,
              57560: 29557,
              57561: 29563,
              57562: 29562,
              57563: 29640,
              57564: 29619,
              57565: 29646,
              57566: 29627,
              57567: 29632,
              57568: 29669,
              57569: 29678,
              57570: 29662,
              57571: 29858,
              57572: 29701,
              57573: 29807,
              57574: 29733,
              57575: 29688,
              57576: 29746,
              57577: 29754,
              57578: 29781,
              57579: 29759,
              57580: 29791,
              57581: 29785,
              57582: 29761,
              57583: 29788,
              57584: 29801,
              57585: 29808,
              57586: 29795,
              57587: 29802,
              57588: 29814,
              57589: 29822,
              57590: 29835,
              57591: 29854,
              57592: 29863,
              57593: 29898,
              57594: 29903,
              57595: 29908,
              57596: 29681,
              57664: 29920,
              57665: 29923,
              57666: 29927,
              57667: 29929,
              57668: 29934,
              57669: 29938,
              57670: 29936,
              57671: 29937,
              57672: 29944,
              57673: 29943,
              57674: 29956,
              57675: 29955,
              57676: 29957,
              57677: 29964,
              57678: 29966,
              57679: 29965,
              57680: 29973,
              57681: 29971,
              57682: 29982,
              57683: 29990,
              57684: 29996,
              57685: 30012,
              57686: 30020,
              57687: 30029,
              57688: 30026,
              57689: 30025,
              57690: 30043,
              57691: 30022,
              57692: 30042,
              57693: 30057,
              57694: 30052,
              57695: 30055,
              57696: 30059,
              57697: 30061,
              57698: 30072,
              57699: 30070,
              57700: 30086,
              57701: 30087,
              57702: 30068,
              57703: 30090,
              57704: 30089,
              57705: 30082,
              57706: 30100,
              57707: 30106,
              57708: 30109,
              57709: 30117,
              57710: 30115,
              57711: 30146,
              57712: 30131,
              57713: 30147,
              57714: 30133,
              57715: 30141,
              57716: 30136,
              57717: 30140,
              57718: 30129,
              57719: 30157,
              57720: 30154,
              57721: 30162,
              57722: 30169,
              57723: 30179,
              57724: 30174,
              57725: 30206,
              57726: 30207,
              57728: 30204,
              57729: 30209,
              57730: 30192,
              57731: 30202,
              57732: 30194,
              57733: 30195,
              57734: 30219,
              57735: 30221,
              57736: 30217,
              57737: 30239,
              57738: 30247,
              57739: 30240,
              57740: 30241,
              57741: 30242,
              57742: 30244,
              57743: 30260,
              57744: 30256,
              57745: 30267,
              57746: 30279,
              57747: 30280,
              57748: 30278,
              57749: 30300,
              57750: 30296,
              57751: 30305,
              57752: 30306,
              57753: 30312,
              57754: 30313,
              57755: 30314,
              57756: 30311,
              57757: 30316,
              57758: 30320,
              57759: 30322,
              57760: 30326,
              57761: 30328,
              57762: 30332,
              57763: 30336,
              57764: 30339,
              57765: 30344,
              57766: 30347,
              57767: 30350,
              57768: 30358,
              57769: 30355,
              57770: 30361,
              57771: 30362,
              57772: 30384,
              57773: 30388,
              57774: 30392,
              57775: 30393,
              57776: 30394,
              57777: 30402,
              57778: 30413,
              57779: 30422,
              57780: 30418,
              57781: 30430,
              57782: 30433,
              57783: 30437,
              57784: 30439,
              57785: 30442,
              57786: 34351,
              57787: 30459,
              57788: 30472,
              57789: 30471,
              57790: 30468,
              57791: 30505,
              57792: 30500,
              57793: 30494,
              57794: 30501,
              57795: 30502,
              57796: 30491,
              57797: 30519,
              57798: 30520,
              57799: 30535,
              57800: 30554,
              57801: 30568,
              57802: 30571,
              57803: 30555,
              57804: 30565,
              57805: 30591,
              57806: 30590,
              57807: 30585,
              57808: 30606,
              57809: 30603,
              57810: 30609,
              57811: 30624,
              57812: 30622,
              57813: 30640,
              57814: 30646,
              57815: 30649,
              57816: 30655,
              57817: 30652,
              57818: 30653,
              57819: 30651,
              57820: 30663,
              57821: 30669,
              57822: 30679,
              57823: 30682,
              57824: 30684,
              57825: 30691,
              57826: 30702,
              57827: 30716,
              57828: 30732,
              57829: 30738,
              57830: 31014,
              57831: 30752,
              57832: 31018,
              57833: 30789,
              57834: 30862,
              57835: 30836,
              57836: 30854,
              57837: 30844,
              57838: 30874,
              57839: 30860,
              57840: 30883,
              57841: 30901,
              57842: 30890,
              57843: 30895,
              57844: 30929,
              57845: 30918,
              57846: 30923,
              57847: 30932,
              57848: 30910,
              57849: 30908,
              57850: 30917,
              57851: 30922,
              57852: 30956,
              57920: 30951,
              57921: 30938,
              57922: 30973,
              57923: 30964,
              57924: 30983,
              57925: 30994,
              57926: 30993,
              57927: 31001,
              57928: 31020,
              57929: 31019,
              57930: 31040,
              57931: 31072,
              57932: 31063,
              57933: 31071,
              57934: 31066,
              57935: 31061,
              57936: 31059,
              57937: 31098,
              57938: 31103,
              57939: 31114,
              57940: 31133,
              57941: 31143,
              57942: 40779,
              57943: 31146,
              57944: 31150,
              57945: 31155,
              57946: 31161,
              57947: 31162,
              57948: 31177,
              57949: 31189,
              57950: 31207,
              57951: 31212,
              57952: 31201,
              57953: 31203,
              57954: 31240,
              57955: 31245,
              57956: 31256,
              57957: 31257,
              57958: 31264,
              57959: 31263,
              57960: 31104,
              57961: 31281,
              57962: 31291,
              57963: 31294,
              57964: 31287,
              57965: 31299,
              57966: 31319,
              57967: 31305,
              57968: 31329,
              57969: 31330,
              57970: 31337,
              57971: 40861,
              57972: 31344,
              57973: 31353,
              57974: 31357,
              57975: 31368,
              57976: 31383,
              57977: 31381,
              57978: 31384,
              57979: 31382,
              57980: 31401,
              57981: 31432,
              57982: 31408,
              57984: 31414,
              57985: 31429,
              57986: 31428,
              57987: 31423,
              57988: 36995,
              57989: 31431,
              57990: 31434,
              57991: 31437,
              57992: 31439,
              57993: 31445,
              57994: 31443,
              57995: 31449,
              57996: 31450,
              57997: 31453,
              57998: 31457,
              57999: 31458,
              58e3: 31462,
              58001: 31469,
              58002: 31472,
              58003: 31490,
              58004: 31503,
              58005: 31498,
              58006: 31494,
              58007: 31539,
              58008: 31512,
              58009: 31513,
              58010: 31518,
              58011: 31541,
              58012: 31528,
              58013: 31542,
              58014: 31568,
              58015: 31610,
              58016: 31492,
              58017: 31565,
              58018: 31499,
              58019: 31564,
              58020: 31557,
              58021: 31605,
              58022: 31589,
              58023: 31604,
              58024: 31591,
              58025: 31600,
              58026: 31601,
              58027: 31596,
              58028: 31598,
              58029: 31645,
              58030: 31640,
              58031: 31647,
              58032: 31629,
              58033: 31644,
              58034: 31642,
              58035: 31627,
              58036: 31634,
              58037: 31631,
              58038: 31581,
              58039: 31641,
              58040: 31691,
              58041: 31681,
              58042: 31692,
              58043: 31695,
              58044: 31668,
              58045: 31686,
              58046: 31709,
              58047: 31721,
              58048: 31761,
              58049: 31764,
              58050: 31718,
              58051: 31717,
              58052: 31840,
              58053: 31744,
              58054: 31751,
              58055: 31763,
              58056: 31731,
              58057: 31735,
              58058: 31767,
              58059: 31757,
              58060: 31734,
              58061: 31779,
              58062: 31783,
              58063: 31786,
              58064: 31775,
              58065: 31799,
              58066: 31787,
              58067: 31805,
              58068: 31820,
              58069: 31811,
              58070: 31828,
              58071: 31823,
              58072: 31808,
              58073: 31824,
              58074: 31832,
              58075: 31839,
              58076: 31844,
              58077: 31830,
              58078: 31845,
              58079: 31852,
              58080: 31861,
              58081: 31875,
              58082: 31888,
              58083: 31908,
              58084: 31917,
              58085: 31906,
              58086: 31915,
              58087: 31905,
              58088: 31912,
              58089: 31923,
              58090: 31922,
              58091: 31921,
              58092: 31918,
              58093: 31929,
              58094: 31933,
              58095: 31936,
              58096: 31941,
              58097: 31938,
              58098: 31960,
              58099: 31954,
              58100: 31964,
              58101: 31970,
              58102: 39739,
              58103: 31983,
              58104: 31986,
              58105: 31988,
              58106: 31990,
              58107: 31994,
              58108: 32006,
              58176: 32002,
              58177: 32028,
              58178: 32021,
              58179: 32010,
              58180: 32069,
              58181: 32075,
              58182: 32046,
              58183: 32050,
              58184: 32063,
              58185: 32053,
              58186: 32070,
              58187: 32115,
              58188: 32086,
              58189: 32078,
              58190: 32114,
              58191: 32104,
              58192: 32110,
              58193: 32079,
              58194: 32099,
              58195: 32147,
              58196: 32137,
              58197: 32091,
              58198: 32143,
              58199: 32125,
              58200: 32155,
              58201: 32186,
              58202: 32174,
              58203: 32163,
              58204: 32181,
              58205: 32199,
              58206: 32189,
              58207: 32171,
              58208: 32317,
              58209: 32162,
              58210: 32175,
              58211: 32220,
              58212: 32184,
              58213: 32159,
              58214: 32176,
              58215: 32216,
              58216: 32221,
              58217: 32228,
              58218: 32222,
              58219: 32251,
              58220: 32242,
              58221: 32225,
              58222: 32261,
              58223: 32266,
              58224: 32291,
              58225: 32289,
              58226: 32274,
              58227: 32305,
              58228: 32287,
              58229: 32265,
              58230: 32267,
              58231: 32290,
              58232: 32326,
              58233: 32358,
              58234: 32315,
              58235: 32309,
              58236: 32313,
              58237: 32323,
              58238: 32311,
              58240: 32306,
              58241: 32314,
              58242: 32359,
              58243: 32349,
              58244: 32342,
              58245: 32350,
              58246: 32345,
              58247: 32346,
              58248: 32377,
              58249: 32362,
              58250: 32361,
              58251: 32380,
              58252: 32379,
              58253: 32387,
              58254: 32213,
              58255: 32381,
              58256: 36782,
              58257: 32383,
              58258: 32392,
              58259: 32393,
              58260: 32396,
              58261: 32402,
              58262: 32400,
              58263: 32403,
              58264: 32404,
              58265: 32406,
              58266: 32398,
              58267: 32411,
              58268: 32412,
              58269: 32568,
              58270: 32570,
              58271: 32581,
              58272: 32588,
              58273: 32589,
              58274: 32590,
              58275: 32592,
              58276: 32593,
              58277: 32597,
              58278: 32596,
              58279: 32600,
              58280: 32607,
              58281: 32608,
              58282: 32616,
              58283: 32617,
              58284: 32615,
              58285: 32632,
              58286: 32642,
              58287: 32646,
              58288: 32643,
              58289: 32648,
              58290: 32647,
              58291: 32652,
              58292: 32660,
              58293: 32670,
              58294: 32669,
              58295: 32666,
              58296: 32675,
              58297: 32687,
              58298: 32690,
              58299: 32697,
              58300: 32686,
              58301: 32694,
              58302: 32696,
              58303: 35697,
              58304: 32709,
              58305: 32710,
              58306: 32714,
              58307: 32725,
              58308: 32724,
              58309: 32737,
              58310: 32742,
              58311: 32745,
              58312: 32755,
              58313: 32761,
              58314: 39132,
              58315: 32774,
              58316: 32772,
              58317: 32779,
              58318: 32786,
              58319: 32792,
              58320: 32793,
              58321: 32796,
              58322: 32801,
              58323: 32808,
              58324: 32831,
              58325: 32827,
              58326: 32842,
              58327: 32838,
              58328: 32850,
              58329: 32856,
              58330: 32858,
              58331: 32863,
              58332: 32866,
              58333: 32872,
              58334: 32883,
              58335: 32882,
              58336: 32880,
              58337: 32886,
              58338: 32889,
              58339: 32893,
              58340: 32895,
              58341: 32900,
              58342: 32902,
              58343: 32901,
              58344: 32923,
              58345: 32915,
              58346: 32922,
              58347: 32941,
              58348: 20880,
              58349: 32940,
              58350: 32987,
              58351: 32997,
              58352: 32985,
              58353: 32989,
              58354: 32964,
              58355: 32986,
              58356: 32982,
              58357: 33033,
              58358: 33007,
              58359: 33009,
              58360: 33051,
              58361: 33065,
              58362: 33059,
              58363: 33071,
              58364: 33099,
              58432: 38539,
              58433: 33094,
              58434: 33086,
              58435: 33107,
              58436: 33105,
              58437: 33020,
              58438: 33137,
              58439: 33134,
              58440: 33125,
              58441: 33126,
              58442: 33140,
              58443: 33155,
              58444: 33160,
              58445: 33162,
              58446: 33152,
              58447: 33154,
              58448: 33184,
              58449: 33173,
              58450: 33188,
              58451: 33187,
              58452: 33119,
              58453: 33171,
              58454: 33193,
              58455: 33200,
              58456: 33205,
              58457: 33214,
              58458: 33208,
              58459: 33213,
              58460: 33216,
              58461: 33218,
              58462: 33210,
              58463: 33225,
              58464: 33229,
              58465: 33233,
              58466: 33241,
              58467: 33240,
              58468: 33224,
              58469: 33242,
              58470: 33247,
              58471: 33248,
              58472: 33255,
              58473: 33274,
              58474: 33275,
              58475: 33278,
              58476: 33281,
              58477: 33282,
              58478: 33285,
              58479: 33287,
              58480: 33290,
              58481: 33293,
              58482: 33296,
              58483: 33302,
              58484: 33321,
              58485: 33323,
              58486: 33336,
              58487: 33331,
              58488: 33344,
              58489: 33369,
              58490: 33368,
              58491: 33373,
              58492: 33370,
              58493: 33375,
              58494: 33380,
              58496: 33378,
              58497: 33384,
              58498: 33386,
              58499: 33387,
              58500: 33326,
              58501: 33393,
              58502: 33399,
              58503: 33400,
              58504: 33406,
              58505: 33421,
              58506: 33426,
              58507: 33451,
              58508: 33439,
              58509: 33467,
              58510: 33452,
              58511: 33505,
              58512: 33507,
              58513: 33503,
              58514: 33490,
              58515: 33524,
              58516: 33523,
              58517: 33530,
              58518: 33683,
              58519: 33539,
              58520: 33531,
              58521: 33529,
              58522: 33502,
              58523: 33542,
              58524: 33500,
              58525: 33545,
              58526: 33497,
              58527: 33589,
              58528: 33588,
              58529: 33558,
              58530: 33586,
              58531: 33585,
              58532: 33600,
              58533: 33593,
              58534: 33616,
              58535: 33605,
              58536: 33583,
              58537: 33579,
              58538: 33559,
              58539: 33560,
              58540: 33669,
              58541: 33690,
              58542: 33706,
              58543: 33695,
              58544: 33698,
              58545: 33686,
              58546: 33571,
              58547: 33678,
              58548: 33671,
              58549: 33674,
              58550: 33660,
              58551: 33717,
              58552: 33651,
              58553: 33653,
              58554: 33696,
              58555: 33673,
              58556: 33704,
              58557: 33780,
              58558: 33811,
              58559: 33771,
              58560: 33742,
              58561: 33789,
              58562: 33795,
              58563: 33752,
              58564: 33803,
              58565: 33729,
              58566: 33783,
              58567: 33799,
              58568: 33760,
              58569: 33778,
              58570: 33805,
              58571: 33826,
              58572: 33824,
              58573: 33725,
              58574: 33848,
              58575: 34054,
              58576: 33787,
              58577: 33901,
              58578: 33834,
              58579: 33852,
              58580: 34138,
              58581: 33924,
              58582: 33911,
              58583: 33899,
              58584: 33965,
              58585: 33902,
              58586: 33922,
              58587: 33897,
              58588: 33862,
              58589: 33836,
              58590: 33903,
              58591: 33913,
              58592: 33845,
              58593: 33994,
              58594: 33890,
              58595: 33977,
              58596: 33983,
              58597: 33951,
              58598: 34009,
              58599: 33997,
              58600: 33979,
              58601: 34010,
              58602: 34e3,
              58603: 33985,
              58604: 33990,
              58605: 34006,
              58606: 33953,
              58607: 34081,
              58608: 34047,
              58609: 34036,
              58610: 34071,
              58611: 34072,
              58612: 34092,
              58613: 34079,
              58614: 34069,
              58615: 34068,
              58616: 34044,
              58617: 34112,
              58618: 34147,
              58619: 34136,
              58620: 34120,
              58688: 34113,
              58689: 34306,
              58690: 34123,
              58691: 34133,
              58692: 34176,
              58693: 34212,
              58694: 34184,
              58695: 34193,
              58696: 34186,
              58697: 34216,
              58698: 34157,
              58699: 34196,
              58700: 34203,
              58701: 34282,
              58702: 34183,
              58703: 34204,
              58704: 34167,
              58705: 34174,
              58706: 34192,
              58707: 34249,
              58708: 34234,
              58709: 34255,
              58710: 34233,
              58711: 34256,
              58712: 34261,
              58713: 34269,
              58714: 34277,
              58715: 34268,
              58716: 34297,
              58717: 34314,
              58718: 34323,
              58719: 34315,
              58720: 34302,
              58721: 34298,
              58722: 34310,
              58723: 34338,
              58724: 34330,
              58725: 34352,
              58726: 34367,
              58727: 34381,
              58728: 20053,
              58729: 34388,
              58730: 34399,
              58731: 34407,
              58732: 34417,
              58733: 34451,
              58734: 34467,
              58735: 34473,
              58736: 34474,
              58737: 34443,
              58738: 34444,
              58739: 34486,
              58740: 34479,
              58741: 34500,
              58742: 34502,
              58743: 34480,
              58744: 34505,
              58745: 34851,
              58746: 34475,
              58747: 34516,
              58748: 34526,
              58749: 34537,
              58750: 34540,
              58752: 34527,
              58753: 34523,
              58754: 34543,
              58755: 34578,
              58756: 34566,
              58757: 34568,
              58758: 34560,
              58759: 34563,
              58760: 34555,
              58761: 34577,
              58762: 34569,
              58763: 34573,
              58764: 34553,
              58765: 34570,
              58766: 34612,
              58767: 34623,
              58768: 34615,
              58769: 34619,
              58770: 34597,
              58771: 34601,
              58772: 34586,
              58773: 34656,
              58774: 34655,
              58775: 34680,
              58776: 34636,
              58777: 34638,
              58778: 34676,
              58779: 34647,
              58780: 34664,
              58781: 34670,
              58782: 34649,
              58783: 34643,
              58784: 34659,
              58785: 34666,
              58786: 34821,
              58787: 34722,
              58788: 34719,
              58789: 34690,
              58790: 34735,
              58791: 34763,
              58792: 34749,
              58793: 34752,
              58794: 34768,
              58795: 38614,
              58796: 34731,
              58797: 34756,
              58798: 34739,
              58799: 34759,
              58800: 34758,
              58801: 34747,
              58802: 34799,
              58803: 34802,
              58804: 34784,
              58805: 34831,
              58806: 34829,
              58807: 34814,
              58808: 34806,
              58809: 34807,
              58810: 34830,
              58811: 34770,
              58812: 34833,
              58813: 34838,
              58814: 34837,
              58815: 34850,
              58816: 34849,
              58817: 34865,
              58818: 34870,
              58819: 34873,
              58820: 34855,
              58821: 34875,
              58822: 34884,
              58823: 34882,
              58824: 34898,
              58825: 34905,
              58826: 34910,
              58827: 34914,
              58828: 34923,
              58829: 34945,
              58830: 34942,
              58831: 34974,
              58832: 34933,
              58833: 34941,
              58834: 34997,
              58835: 34930,
              58836: 34946,
              58837: 34967,
              58838: 34962,
              58839: 34990,
              58840: 34969,
              58841: 34978,
              58842: 34957,
              58843: 34980,
              58844: 34992,
              58845: 35007,
              58846: 34993,
              58847: 35011,
              58848: 35012,
              58849: 35028,
              58850: 35032,
              58851: 35033,
              58852: 35037,
              58853: 35065,
              58854: 35074,
              58855: 35068,
              58856: 35060,
              58857: 35048,
              58858: 35058,
              58859: 35076,
              58860: 35084,
              58861: 35082,
              58862: 35091,
              58863: 35139,
              58864: 35102,
              58865: 35109,
              58866: 35114,
              58867: 35115,
              58868: 35137,
              58869: 35140,
              58870: 35131,
              58871: 35126,
              58872: 35128,
              58873: 35148,
              58874: 35101,
              58875: 35168,
              58876: 35166,
              58944: 35174,
              58945: 35172,
              58946: 35181,
              58947: 35178,
              58948: 35183,
              58949: 35188,
              58950: 35191,
              58951: 35198,
              58952: 35203,
              58953: 35208,
              58954: 35210,
              58955: 35219,
              58956: 35224,
              58957: 35233,
              58958: 35241,
              58959: 35238,
              58960: 35244,
              58961: 35247,
              58962: 35250,
              58963: 35258,
              58964: 35261,
              58965: 35263,
              58966: 35264,
              58967: 35290,
              58968: 35292,
              58969: 35293,
              58970: 35303,
              58971: 35316,
              58972: 35320,
              58973: 35331,
              58974: 35350,
              58975: 35344,
              58976: 35340,
              58977: 35355,
              58978: 35357,
              58979: 35365,
              58980: 35382,
              58981: 35393,
              58982: 35419,
              58983: 35410,
              58984: 35398,
              58985: 35400,
              58986: 35452,
              58987: 35437,
              58988: 35436,
              58989: 35426,
              58990: 35461,
              58991: 35458,
              58992: 35460,
              58993: 35496,
              58994: 35489,
              58995: 35473,
              58996: 35493,
              58997: 35494,
              58998: 35482,
              58999: 35491,
              59e3: 35524,
              59001: 35533,
              59002: 35522,
              59003: 35546,
              59004: 35563,
              59005: 35571,
              59006: 35559,
              59008: 35556,
              59009: 35569,
              59010: 35604,
              59011: 35552,
              59012: 35554,
              59013: 35575,
              59014: 35550,
              59015: 35547,
              59016: 35596,
              59017: 35591,
              59018: 35610,
              59019: 35553,
              59020: 35606,
              59021: 35600,
              59022: 35607,
              59023: 35616,
              59024: 35635,
              59025: 38827,
              59026: 35622,
              59027: 35627,
              59028: 35646,
              59029: 35624,
              59030: 35649,
              59031: 35660,
              59032: 35663,
              59033: 35662,
              59034: 35657,
              59035: 35670,
              59036: 35675,
              59037: 35674,
              59038: 35691,
              59039: 35679,
              59040: 35692,
              59041: 35695,
              59042: 35700,
              59043: 35709,
              59044: 35712,
              59045: 35724,
              59046: 35726,
              59047: 35730,
              59048: 35731,
              59049: 35734,
              59050: 35737,
              59051: 35738,
              59052: 35898,
              59053: 35905,
              59054: 35903,
              59055: 35912,
              59056: 35916,
              59057: 35918,
              59058: 35920,
              59059: 35925,
              59060: 35938,
              59061: 35948,
              59062: 35960,
              59063: 35962,
              59064: 35970,
              59065: 35977,
              59066: 35973,
              59067: 35978,
              59068: 35981,
              59069: 35982,
              59070: 35988,
              59071: 35964,
              59072: 35992,
              59073: 25117,
              59074: 36013,
              59075: 36010,
              59076: 36029,
              59077: 36018,
              59078: 36019,
              59079: 36014,
              59080: 36022,
              59081: 36040,
              59082: 36033,
              59083: 36068,
              59084: 36067,
              59085: 36058,
              59086: 36093,
              59087: 36090,
              59088: 36091,
              59089: 36100,
              59090: 36101,
              59091: 36106,
              59092: 36103,
              59093: 36111,
              59094: 36109,
              59095: 36112,
              59096: 40782,
              59097: 36115,
              59098: 36045,
              59099: 36116,
              59100: 36118,
              59101: 36199,
              59102: 36205,
              59103: 36209,
              59104: 36211,
              59105: 36225,
              59106: 36249,
              59107: 36290,
              59108: 36286,
              59109: 36282,
              59110: 36303,
              59111: 36314,
              59112: 36310,
              59113: 36300,
              59114: 36315,
              59115: 36299,
              59116: 36330,
              59117: 36331,
              59118: 36319,
              59119: 36323,
              59120: 36348,
              59121: 36360,
              59122: 36361,
              59123: 36351,
              59124: 36381,
              59125: 36382,
              59126: 36368,
              59127: 36383,
              59128: 36418,
              59129: 36405,
              59130: 36400,
              59131: 36404,
              59132: 36426,
              59200: 36423,
              59201: 36425,
              59202: 36428,
              59203: 36432,
              59204: 36424,
              59205: 36441,
              59206: 36452,
              59207: 36448,
              59208: 36394,
              59209: 36451,
              59210: 36437,
              59211: 36470,
              59212: 36466,
              59213: 36476,
              59214: 36481,
              59215: 36487,
              59216: 36485,
              59217: 36484,
              59218: 36491,
              59219: 36490,
              59220: 36499,
              59221: 36497,
              59222: 36500,
              59223: 36505,
              59224: 36522,
              59225: 36513,
              59226: 36524,
              59227: 36528,
              59228: 36550,
              59229: 36529,
              59230: 36542,
              59231: 36549,
              59232: 36552,
              59233: 36555,
              59234: 36571,
              59235: 36579,
              59236: 36604,
              59237: 36603,
              59238: 36587,
              59239: 36606,
              59240: 36618,
              59241: 36613,
              59242: 36629,
              59243: 36626,
              59244: 36633,
              59245: 36627,
              59246: 36636,
              59247: 36639,
              59248: 36635,
              59249: 36620,
              59250: 36646,
              59251: 36659,
              59252: 36667,
              59253: 36665,
              59254: 36677,
              59255: 36674,
              59256: 36670,
              59257: 36684,
              59258: 36681,
              59259: 36678,
              59260: 36686,
              59261: 36695,
              59262: 36700,
              59264: 36706,
              59265: 36707,
              59266: 36708,
              59267: 36764,
              59268: 36767,
              59269: 36771,
              59270: 36781,
              59271: 36783,
              59272: 36791,
              59273: 36826,
              59274: 36837,
              59275: 36834,
              59276: 36842,
              59277: 36847,
              59278: 36999,
              59279: 36852,
              59280: 36869,
              59281: 36857,
              59282: 36858,
              59283: 36881,
              59284: 36885,
              59285: 36897,
              59286: 36877,
              59287: 36894,
              59288: 36886,
              59289: 36875,
              59290: 36903,
              59291: 36918,
              59292: 36917,
              59293: 36921,
              59294: 36856,
              59295: 36943,
              59296: 36944,
              59297: 36945,
              59298: 36946,
              59299: 36878,
              59300: 36937,
              59301: 36926,
              59302: 36950,
              59303: 36952,
              59304: 36958,
              59305: 36968,
              59306: 36975,
              59307: 36982,
              59308: 38568,
              59309: 36978,
              59310: 36994,
              59311: 36989,
              59312: 36993,
              59313: 36992,
              59314: 37002,
              59315: 37001,
              59316: 37007,
              59317: 37032,
              59318: 37039,
              59319: 37041,
              59320: 37045,
              59321: 37090,
              59322: 37092,
              59323: 25160,
              59324: 37083,
              59325: 37122,
              59326: 37138,
              59327: 37145,
              59328: 37170,
              59329: 37168,
              59330: 37194,
              59331: 37206,
              59332: 37208,
              59333: 37219,
              59334: 37221,
              59335: 37225,
              59336: 37235,
              59337: 37234,
              59338: 37259,
              59339: 37257,
              59340: 37250,
              59341: 37282,
              59342: 37291,
              59343: 37295,
              59344: 37290,
              59345: 37301,
              59346: 37300,
              59347: 37306,
              59348: 37312,
              59349: 37313,
              59350: 37321,
              59351: 37323,
              59352: 37328,
              59353: 37334,
              59354: 37343,
              59355: 37345,
              59356: 37339,
              59357: 37372,
              59358: 37365,
              59359: 37366,
              59360: 37406,
              59361: 37375,
              59362: 37396,
              59363: 37420,
              59364: 37397,
              59365: 37393,
              59366: 37470,
              59367: 37463,
              59368: 37445,
              59369: 37449,
              59370: 37476,
              59371: 37448,
              59372: 37525,
              59373: 37439,
              59374: 37451,
              59375: 37456,
              59376: 37532,
              59377: 37526,
              59378: 37523,
              59379: 37531,
              59380: 37466,
              59381: 37583,
              59382: 37561,
              59383: 37559,
              59384: 37609,
              59385: 37647,
              59386: 37626,
              59387: 37700,
              59388: 37678,
              59456: 37657,
              59457: 37666,
              59458: 37658,
              59459: 37667,
              59460: 37690,
              59461: 37685,
              59462: 37691,
              59463: 37724,
              59464: 37728,
              59465: 37756,
              59466: 37742,
              59467: 37718,
              59468: 37808,
              59469: 37804,
              59470: 37805,
              59471: 37780,
              59472: 37817,
              59473: 37846,
              59474: 37847,
              59475: 37864,
              59476: 37861,
              59477: 37848,
              59478: 37827,
              59479: 37853,
              59480: 37840,
              59481: 37832,
              59482: 37860,
              59483: 37914,
              59484: 37908,
              59485: 37907,
              59486: 37891,
              59487: 37895,
              59488: 37904,
              59489: 37942,
              59490: 37931,
              59491: 37941,
              59492: 37921,
              59493: 37946,
              59494: 37953,
              59495: 37970,
              59496: 37956,
              59497: 37979,
              59498: 37984,
              59499: 37986,
              59500: 37982,
              59501: 37994,
              59502: 37417,
              59503: 38e3,
              59504: 38005,
              59505: 38007,
              59506: 38013,
              59507: 37978,
              59508: 38012,
              59509: 38014,
              59510: 38017,
              59511: 38015,
              59512: 38274,
              59513: 38279,
              59514: 38282,
              59515: 38292,
              59516: 38294,
              59517: 38296,
              59518: 38297,
              59520: 38304,
              59521: 38312,
              59522: 38311,
              59523: 38317,
              59524: 38332,
              59525: 38331,
              59526: 38329,
              59527: 38334,
              59528: 38346,
              59529: 28662,
              59530: 38339,
              59531: 38349,
              59532: 38348,
              59533: 38357,
              59534: 38356,
              59535: 38358,
              59536: 38364,
              59537: 38369,
              59538: 38373,
              59539: 38370,
              59540: 38433,
              59541: 38440,
              59542: 38446,
              59543: 38447,
              59544: 38466,
              59545: 38476,
              59546: 38479,
              59547: 38475,
              59548: 38519,
              59549: 38492,
              59550: 38494,
              59551: 38493,
              59552: 38495,
              59553: 38502,
              59554: 38514,
              59555: 38508,
              59556: 38541,
              59557: 38552,
              59558: 38549,
              59559: 38551,
              59560: 38570,
              59561: 38567,
              59562: 38577,
              59563: 38578,
              59564: 38576,
              59565: 38580,
              59566: 38582,
              59567: 38584,
              59568: 38585,
              59569: 38606,
              59570: 38603,
              59571: 38601,
              59572: 38605,
              59573: 35149,
              59574: 38620,
              59575: 38669,
              59576: 38613,
              59577: 38649,
              59578: 38660,
              59579: 38662,
              59580: 38664,
              59581: 38675,
              59582: 38670,
              59583: 38673,
              59584: 38671,
              59585: 38678,
              59586: 38681,
              59587: 38692,
              59588: 38698,
              59589: 38704,
              59590: 38713,
              59591: 38717,
              59592: 38718,
              59593: 38724,
              59594: 38726,
              59595: 38728,
              59596: 38722,
              59597: 38729,
              59598: 38748,
              59599: 38752,
              59600: 38756,
              59601: 38758,
              59602: 38760,
              59603: 21202,
              59604: 38763,
              59605: 38769,
              59606: 38777,
              59607: 38789,
              59608: 38780,
              59609: 38785,
              59610: 38778,
              59611: 38790,
              59612: 38795,
              59613: 38799,
              59614: 38800,
              59615: 38812,
              59616: 38824,
              59617: 38822,
              59618: 38819,
              59619: 38835,
              59620: 38836,
              59621: 38851,
              59622: 38854,
              59623: 38856,
              59624: 38859,
              59625: 38876,
              59626: 38893,
              59627: 40783,
              59628: 38898,
              59629: 31455,
              59630: 38902,
              59631: 38901,
              59632: 38927,
              59633: 38924,
              59634: 38968,
              59635: 38948,
              59636: 38945,
              59637: 38967,
              59638: 38973,
              59639: 38982,
              59640: 38991,
              59641: 38987,
              59642: 39019,
              59643: 39023,
              59644: 39024,
              59712: 39025,
              59713: 39028,
              59714: 39027,
              59715: 39082,
              59716: 39087,
              59717: 39089,
              59718: 39094,
              59719: 39108,
              59720: 39107,
              59721: 39110,
              59722: 39145,
              59723: 39147,
              59724: 39171,
              59725: 39177,
              59726: 39186,
              59727: 39188,
              59728: 39192,
              59729: 39201,
              59730: 39197,
              59731: 39198,
              59732: 39204,
              59733: 39200,
              59734: 39212,
              59735: 39214,
              59736: 39229,
              59737: 39230,
              59738: 39234,
              59739: 39241,
              59740: 39237,
              59741: 39248,
              59742: 39243,
              59743: 39249,
              59744: 39250,
              59745: 39244,
              59746: 39253,
              59747: 39319,
              59748: 39320,
              59749: 39333,
              59750: 39341,
              59751: 39342,
              59752: 39356,
              59753: 39391,
              59754: 39387,
              59755: 39389,
              59756: 39384,
              59757: 39377,
              59758: 39405,
              59759: 39406,
              59760: 39409,
              59761: 39410,
              59762: 39419,
              59763: 39416,
              59764: 39425,
              59765: 39439,
              59766: 39429,
              59767: 39394,
              59768: 39449,
              59769: 39467,
              59770: 39479,
              59771: 39493,
              59772: 39490,
              59773: 39488,
              59774: 39491,
              59776: 39486,
              59777: 39509,
              59778: 39501,
              59779: 39515,
              59780: 39511,
              59781: 39519,
              59782: 39522,
              59783: 39525,
              59784: 39524,
              59785: 39529,
              59786: 39531,
              59787: 39530,
              59788: 39597,
              59789: 39600,
              59790: 39612,
              59791: 39616,
              59792: 39631,
              59793: 39633,
              59794: 39635,
              59795: 39636,
              59796: 39646,
              59797: 39647,
              59798: 39650,
              59799: 39651,
              59800: 39654,
              59801: 39663,
              59802: 39659,
              59803: 39662,
              59804: 39668,
              59805: 39665,
              59806: 39671,
              59807: 39675,
              59808: 39686,
              59809: 39704,
              59810: 39706,
              59811: 39711,
              59812: 39714,
              59813: 39715,
              59814: 39717,
              59815: 39719,
              59816: 39720,
              59817: 39721,
              59818: 39722,
              59819: 39726,
              59820: 39727,
              59821: 39730,
              59822: 39748,
              59823: 39747,
              59824: 39759,
              59825: 39757,
              59826: 39758,
              59827: 39761,
              59828: 39768,
              59829: 39796,
              59830: 39827,
              59831: 39811,
              59832: 39825,
              59833: 39830,
              59834: 39831,
              59835: 39839,
              59836: 39840,
              59837: 39848,
              59838: 39860,
              59839: 39872,
              59840: 39882,
              59841: 39865,
              59842: 39878,
              59843: 39887,
              59844: 39889,
              59845: 39890,
              59846: 39907,
              59847: 39906,
              59848: 39908,
              59849: 39892,
              59850: 39905,
              59851: 39994,
              59852: 39922,
              59853: 39921,
              59854: 39920,
              59855: 39957,
              59856: 39956,
              59857: 39945,
              59858: 39955,
              59859: 39948,
              59860: 39942,
              59861: 39944,
              59862: 39954,
              59863: 39946,
              59864: 39940,
              59865: 39982,
              59866: 39963,
              59867: 39973,
              59868: 39972,
              59869: 39969,
              59870: 39984,
              59871: 40007,
              59872: 39986,
              59873: 40006,
              59874: 39998,
              59875: 40026,
              59876: 40032,
              59877: 40039,
              59878: 40054,
              59879: 40056,
              59880: 40167,
              59881: 40172,
              59882: 40176,
              59883: 40201,
              59884: 40200,
              59885: 40171,
              59886: 40195,
              59887: 40198,
              59888: 40234,
              59889: 40230,
              59890: 40367,
              59891: 40227,
              59892: 40223,
              59893: 40260,
              59894: 40213,
              59895: 40210,
              59896: 40257,
              59897: 40255,
              59898: 40254,
              59899: 40262,
              59900: 40264,
              59968: 40285,
              59969: 40286,
              59970: 40292,
              59971: 40273,
              59972: 40272,
              59973: 40281,
              59974: 40306,
              59975: 40329,
              59976: 40327,
              59977: 40363,
              59978: 40303,
              59979: 40314,
              59980: 40346,
              59981: 40356,
              59982: 40361,
              59983: 40370,
              59984: 40388,
              59985: 40385,
              59986: 40379,
              59987: 40376,
              59988: 40378,
              59989: 40390,
              59990: 40399,
              59991: 40386,
              59992: 40409,
              59993: 40403,
              59994: 40440,
              59995: 40422,
              59996: 40429,
              59997: 40431,
              59998: 40445,
              59999: 40474,
              6e4: 40475,
              60001: 40478,
              60002: 40565,
              60003: 40569,
              60004: 40573,
              60005: 40577,
              60006: 40584,
              60007: 40587,
              60008: 40588,
              60009: 40594,
              60010: 40597,
              60011: 40593,
              60012: 40605,
              60013: 40613,
              60014: 40617,
              60015: 40632,
              60016: 40618,
              60017: 40621,
              60018: 38753,
              60019: 40652,
              60020: 40654,
              60021: 40655,
              60022: 40656,
              60023: 40660,
              60024: 40668,
              60025: 40670,
              60026: 40669,
              60027: 40672,
              60028: 40677,
              60029: 40680,
              60030: 40687,
              60032: 40692,
              60033: 40694,
              60034: 40695,
              60035: 40697,
              60036: 40699,
              60037: 40700,
              60038: 40701,
              60039: 40711,
              60040: 40712,
              60041: 30391,
              60042: 40725,
              60043: 40737,
              60044: 40748,
              60045: 40766,
              60046: 40778,
              60047: 40786,
              60048: 40788,
              60049: 40803,
              60050: 40799,
              60051: 40800,
              60052: 40801,
              60053: 40806,
              60054: 40807,
              60055: 40812,
              60056: 40810,
              60057: 40823,
              60058: 40818,
              60059: 40822,
              60060: 40853,
              60061: 40860,
              60062: 40864,
              60063: 22575,
              60064: 27079,
              60065: 36953,
              60066: 29796,
              60067: 20956,
              60068: 29081
            };
          }),
          /* 9 */
          /***/
          (function(module3, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var GenericGF_1 = __webpack_require__(1);
            var GenericGFPoly_1 = __webpack_require__(2);
            function runEuclideanAlgorithm(field, a, b, R) {
              var _a2;
              if (a.degree() < b.degree()) {
                _a2 = [b, a], a = _a2[0], b = _a2[1];
              }
              var rLast = a;
              var r = b;
              var tLast = field.zero;
              var t = field.one;
              while (r.degree() >= R / 2) {
                var rLastLast = rLast;
                var tLastLast = tLast;
                rLast = r;
                tLast = t;
                if (rLast.isZero()) {
                  return null;
                }
                r = rLastLast;
                var q = field.zero;
                var denominatorLeadingTerm = rLast.getCoefficient(rLast.degree());
                var dltInverse = field.inverse(denominatorLeadingTerm);
                while (r.degree() >= rLast.degree() && !r.isZero()) {
                  var degreeDiff = r.degree() - rLast.degree();
                  var scale = field.multiply(r.getCoefficient(r.degree()), dltInverse);
                  q = q.addOrSubtract(field.buildMonomial(degreeDiff, scale));
                  r = r.addOrSubtract(rLast.multiplyByMonomial(degreeDiff, scale));
                }
                t = q.multiplyPoly(tLast).addOrSubtract(tLastLast);
                if (r.degree() >= rLast.degree()) {
                  return null;
                }
              }
              var sigmaTildeAtZero = t.getCoefficient(0);
              if (sigmaTildeAtZero === 0) {
                return null;
              }
              var inverse = field.inverse(sigmaTildeAtZero);
              return [t.multiply(inverse), r.multiply(inverse)];
            }
            function findErrorLocations(field, errorLocator) {
              var numErrors = errorLocator.degree();
              if (numErrors === 1) {
                return [errorLocator.getCoefficient(1)];
              }
              var result = new Array(numErrors);
              var errorCount = 0;
              for (var i2 = 1; i2 < field.size && errorCount < numErrors; i2++) {
                if (errorLocator.evaluateAt(i2) === 0) {
                  result[errorCount] = field.inverse(i2);
                  errorCount++;
                }
              }
              if (errorCount !== numErrors) {
                return null;
              }
              return result;
            }
            function findErrorMagnitudes(field, errorEvaluator, errorLocations) {
              var s = errorLocations.length;
              var result = new Array(s);
              for (var i2 = 0; i2 < s; i2++) {
                var xiInverse = field.inverse(errorLocations[i2]);
                var denominator = 1;
                for (var j = 0; j < s; j++) {
                  if (i2 !== j) {
                    denominator = field.multiply(denominator, GenericGF_1.addOrSubtractGF(1, field.multiply(errorLocations[j], xiInverse)));
                  }
                }
                result[i2] = field.multiply(errorEvaluator.evaluateAt(xiInverse), field.inverse(denominator));
                if (field.generatorBase !== 0) {
                  result[i2] = field.multiply(result[i2], xiInverse);
                }
              }
              return result;
            }
            function decode(bytes, twoS) {
              var outputBytes = new Uint8ClampedArray(bytes.length);
              outputBytes.set(bytes);
              var field = new GenericGF_1.default(285, 256, 0);
              var poly = new GenericGFPoly_1.default(field, outputBytes);
              var syndromeCoefficients = new Uint8ClampedArray(twoS);
              var error = false;
              for (var s = 0; s < twoS; s++) {
                var evaluation = poly.evaluateAt(field.exp(s + field.generatorBase));
                syndromeCoefficients[syndromeCoefficients.length - 1 - s] = evaluation;
                if (evaluation !== 0) {
                  error = true;
                }
              }
              if (!error) {
                return outputBytes;
              }
              var syndrome = new GenericGFPoly_1.default(field, syndromeCoefficients);
              var sigmaOmega = runEuclideanAlgorithm(field, field.buildMonomial(twoS, 1), syndrome, twoS);
              if (sigmaOmega === null) {
                return null;
              }
              var errorLocations = findErrorLocations(field, sigmaOmega[0]);
              if (errorLocations == null) {
                return null;
              }
              var errorMagnitudes = findErrorMagnitudes(field, sigmaOmega[1], errorLocations);
              for (var i2 = 0; i2 < errorLocations.length; i2++) {
                var position = outputBytes.length - 1 - field.log(errorLocations[i2]);
                if (position < 0) {
                  return null;
                }
                outputBytes[position] = GenericGF_1.addOrSubtractGF(outputBytes[position], errorMagnitudes[i2]);
              }
              return outputBytes;
            }
            exports2.decode = decode;
          }),
          /* 10 */
          /***/
          (function(module3, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            exports2.VERSIONS = [
              {
                infoBits: null,
                versionNumber: 1,
                alignmentPatternCenters: [],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 7,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 19 }]
                  },
                  {
                    ecCodewordsPerBlock: 10,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 16 }]
                  },
                  {
                    ecCodewordsPerBlock: 13,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 13 }]
                  },
                  {
                    ecCodewordsPerBlock: 17,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 9 }]
                  }
                ]
              },
              {
                infoBits: null,
                versionNumber: 2,
                alignmentPatternCenters: [6, 18],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 10,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 34 }]
                  },
                  {
                    ecCodewordsPerBlock: 16,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 28 }]
                  },
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 22 }]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 16 }]
                  }
                ]
              },
              {
                infoBits: null,
                versionNumber: 3,
                alignmentPatternCenters: [6, 22],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 15,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 55 }]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 44 }]
                  },
                  {
                    ecCodewordsPerBlock: 18,
                    ecBlocks: [{ numBlocks: 2, dataCodewordsPerBlock: 17 }]
                  },
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [{ numBlocks: 2, dataCodewordsPerBlock: 13 }]
                  }
                ]
              },
              {
                infoBits: null,
                versionNumber: 4,
                alignmentPatternCenters: [6, 26],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 20,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 80 }]
                  },
                  {
                    ecCodewordsPerBlock: 18,
                    ecBlocks: [{ numBlocks: 2, dataCodewordsPerBlock: 32 }]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [{ numBlocks: 2, dataCodewordsPerBlock: 24 }]
                  },
                  {
                    ecCodewordsPerBlock: 16,
                    ecBlocks: [{ numBlocks: 4, dataCodewordsPerBlock: 9 }]
                  }
                ]
              },
              {
                infoBits: null,
                versionNumber: 5,
                alignmentPatternCenters: [6, 30],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [{ numBlocks: 1, dataCodewordsPerBlock: 108 }]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [{ numBlocks: 2, dataCodewordsPerBlock: 43 }]
                  },
                  {
                    ecCodewordsPerBlock: 18,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 15 },
                      { numBlocks: 2, dataCodewordsPerBlock: 16 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 11 },
                      { numBlocks: 2, dataCodewordsPerBlock: 12 }
                    ]
                  }
                ]
              },
              {
                infoBits: null,
                versionNumber: 6,
                alignmentPatternCenters: [6, 34],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 18,
                    ecBlocks: [{ numBlocks: 2, dataCodewordsPerBlock: 68 }]
                  },
                  {
                    ecCodewordsPerBlock: 16,
                    ecBlocks: [{ numBlocks: 4, dataCodewordsPerBlock: 27 }]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [{ numBlocks: 4, dataCodewordsPerBlock: 19 }]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [{ numBlocks: 4, dataCodewordsPerBlock: 15 }]
                  }
                ]
              },
              {
                infoBits: 31892,
                versionNumber: 7,
                alignmentPatternCenters: [6, 22, 38],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 20,
                    ecBlocks: [{ numBlocks: 2, dataCodewordsPerBlock: 78 }]
                  },
                  {
                    ecCodewordsPerBlock: 18,
                    ecBlocks: [{ numBlocks: 4, dataCodewordsPerBlock: 31 }]
                  },
                  {
                    ecCodewordsPerBlock: 18,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 14 },
                      { numBlocks: 4, dataCodewordsPerBlock: 15 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 13 },
                      { numBlocks: 1, dataCodewordsPerBlock: 14 }
                    ]
                  }
                ]
              },
              {
                infoBits: 34236,
                versionNumber: 8,
                alignmentPatternCenters: [6, 24, 42],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [{ numBlocks: 2, dataCodewordsPerBlock: 97 }]
                  },
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 38 },
                      { numBlocks: 2, dataCodewordsPerBlock: 39 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 18 },
                      { numBlocks: 2, dataCodewordsPerBlock: 19 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 14 },
                      { numBlocks: 2, dataCodewordsPerBlock: 15 }
                    ]
                  }
                ]
              },
              {
                infoBits: 39577,
                versionNumber: 9,
                alignmentPatternCenters: [6, 26, 46],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [{ numBlocks: 2, dataCodewordsPerBlock: 116 }]
                  },
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 36 },
                      { numBlocks: 2, dataCodewordsPerBlock: 37 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 20,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 16 },
                      { numBlocks: 4, dataCodewordsPerBlock: 17 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 12 },
                      { numBlocks: 4, dataCodewordsPerBlock: 13 }
                    ]
                  }
                ]
              },
              {
                infoBits: 42195,
                versionNumber: 10,
                alignmentPatternCenters: [6, 28, 50],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 18,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 68 },
                      { numBlocks: 2, dataCodewordsPerBlock: 69 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 43 },
                      { numBlocks: 1, dataCodewordsPerBlock: 44 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 6, dataCodewordsPerBlock: 19 },
                      { numBlocks: 2, dataCodewordsPerBlock: 20 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 6, dataCodewordsPerBlock: 15 },
                      { numBlocks: 2, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 48118,
                versionNumber: 11,
                alignmentPatternCenters: [6, 30, 54],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 20,
                    ecBlocks: [{ numBlocks: 4, dataCodewordsPerBlock: 81 }]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 1, dataCodewordsPerBlock: 50 },
                      { numBlocks: 4, dataCodewordsPerBlock: 51 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 22 },
                      { numBlocks: 4, dataCodewordsPerBlock: 23 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 12 },
                      { numBlocks: 8, dataCodewordsPerBlock: 13 }
                    ]
                  }
                ]
              },
              {
                infoBits: 51042,
                versionNumber: 12,
                alignmentPatternCenters: [6, 32, 58],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 92 },
                      { numBlocks: 2, dataCodewordsPerBlock: 93 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [
                      { numBlocks: 6, dataCodewordsPerBlock: 36 },
                      { numBlocks: 2, dataCodewordsPerBlock: 37 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 20 },
                      { numBlocks: 6, dataCodewordsPerBlock: 21 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 7, dataCodewordsPerBlock: 14 },
                      { numBlocks: 4, dataCodewordsPerBlock: 15 }
                    ]
                  }
                ]
              },
              {
                infoBits: 55367,
                versionNumber: 13,
                alignmentPatternCenters: [6, 34, 62],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [{ numBlocks: 4, dataCodewordsPerBlock: 107 }]
                  },
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [
                      { numBlocks: 8, dataCodewordsPerBlock: 37 },
                      { numBlocks: 1, dataCodewordsPerBlock: 38 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 8, dataCodewordsPerBlock: 20 },
                      { numBlocks: 4, dataCodewordsPerBlock: 21 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [
                      { numBlocks: 12, dataCodewordsPerBlock: 11 },
                      { numBlocks: 4, dataCodewordsPerBlock: 12 }
                    ]
                  }
                ]
              },
              {
                infoBits: 58893,
                versionNumber: 14,
                alignmentPatternCenters: [6, 26, 46, 66],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 115 },
                      { numBlocks: 1, dataCodewordsPerBlock: 116 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 40 },
                      { numBlocks: 5, dataCodewordsPerBlock: 41 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 20,
                    ecBlocks: [
                      { numBlocks: 11, dataCodewordsPerBlock: 16 },
                      { numBlocks: 5, dataCodewordsPerBlock: 17 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 11, dataCodewordsPerBlock: 12 },
                      { numBlocks: 5, dataCodewordsPerBlock: 13 }
                    ]
                  }
                ]
              },
              {
                infoBits: 63784,
                versionNumber: 15,
                alignmentPatternCenters: [6, 26, 48, 70],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 22,
                    ecBlocks: [
                      { numBlocks: 5, dataCodewordsPerBlock: 87 },
                      { numBlocks: 1, dataCodewordsPerBlock: 88 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 5, dataCodewordsPerBlock: 41 },
                      { numBlocks: 5, dataCodewordsPerBlock: 42 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 5, dataCodewordsPerBlock: 24 },
                      { numBlocks: 7, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 11, dataCodewordsPerBlock: 12 },
                      { numBlocks: 7, dataCodewordsPerBlock: 13 }
                    ]
                  }
                ]
              },
              {
                infoBits: 68472,
                versionNumber: 16,
                alignmentPatternCenters: [6, 26, 50, 74],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 5, dataCodewordsPerBlock: 98 },
                      { numBlocks: 1, dataCodewordsPerBlock: 99 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 7, dataCodewordsPerBlock: 45 },
                      { numBlocks: 3, dataCodewordsPerBlock: 46 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [
                      { numBlocks: 15, dataCodewordsPerBlock: 19 },
                      { numBlocks: 2, dataCodewordsPerBlock: 20 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 15 },
                      { numBlocks: 13, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 70749,
                versionNumber: 17,
                alignmentPatternCenters: [6, 30, 54, 78],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 1, dataCodewordsPerBlock: 107 },
                      { numBlocks: 5, dataCodewordsPerBlock: 108 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 10, dataCodewordsPerBlock: 46 },
                      { numBlocks: 1, dataCodewordsPerBlock: 47 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 1, dataCodewordsPerBlock: 22 },
                      { numBlocks: 15, dataCodewordsPerBlock: 23 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 14 },
                      { numBlocks: 17, dataCodewordsPerBlock: 15 }
                    ]
                  }
                ]
              },
              {
                infoBits: 76311,
                versionNumber: 18,
                alignmentPatternCenters: [6, 30, 56, 82],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 5, dataCodewordsPerBlock: 120 },
                      { numBlocks: 1, dataCodewordsPerBlock: 121 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 9, dataCodewordsPerBlock: 43 },
                      { numBlocks: 4, dataCodewordsPerBlock: 44 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 17, dataCodewordsPerBlock: 22 },
                      { numBlocks: 1, dataCodewordsPerBlock: 23 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 14 },
                      { numBlocks: 19, dataCodewordsPerBlock: 15 }
                    ]
                  }
                ]
              },
              {
                infoBits: 79154,
                versionNumber: 19,
                alignmentPatternCenters: [6, 30, 58, 86],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 113 },
                      { numBlocks: 4, dataCodewordsPerBlock: 114 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 44 },
                      { numBlocks: 11, dataCodewordsPerBlock: 45 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 17, dataCodewordsPerBlock: 21 },
                      { numBlocks: 4, dataCodewordsPerBlock: 22 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 9, dataCodewordsPerBlock: 13 },
                      { numBlocks: 16, dataCodewordsPerBlock: 14 }
                    ]
                  }
                ]
              },
              {
                infoBits: 84390,
                versionNumber: 20,
                alignmentPatternCenters: [6, 34, 62, 90],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 107 },
                      { numBlocks: 5, dataCodewordsPerBlock: 108 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 41 },
                      { numBlocks: 13, dataCodewordsPerBlock: 42 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 15, dataCodewordsPerBlock: 24 },
                      { numBlocks: 5, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 15, dataCodewordsPerBlock: 15 },
                      { numBlocks: 10, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 87683,
                versionNumber: 21,
                alignmentPatternCenters: [6, 28, 50, 72, 94],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 116 },
                      { numBlocks: 4, dataCodewordsPerBlock: 117 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [{ numBlocks: 17, dataCodewordsPerBlock: 42 }]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 17, dataCodewordsPerBlock: 22 },
                      { numBlocks: 6, dataCodewordsPerBlock: 23 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 19, dataCodewordsPerBlock: 16 },
                      { numBlocks: 6, dataCodewordsPerBlock: 17 }
                    ]
                  }
                ]
              },
              {
                infoBits: 92361,
                versionNumber: 22,
                alignmentPatternCenters: [6, 26, 50, 74, 98],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 111 },
                      { numBlocks: 7, dataCodewordsPerBlock: 112 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [{ numBlocks: 17, dataCodewordsPerBlock: 46 }]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 7, dataCodewordsPerBlock: 24 },
                      { numBlocks: 16, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 24,
                    ecBlocks: [{ numBlocks: 34, dataCodewordsPerBlock: 13 }]
                  }
                ]
              },
              {
                infoBits: 96236,
                versionNumber: 23,
                alignmentPatternCenters: [6, 30, 54, 74, 102],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 121 },
                      { numBlocks: 5, dataCodewordsPerBlock: 122 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 47 },
                      { numBlocks: 14, dataCodewordsPerBlock: 48 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 11, dataCodewordsPerBlock: 24 },
                      { numBlocks: 14, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 16, dataCodewordsPerBlock: 15 },
                      { numBlocks: 14, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 102084,
                versionNumber: 24,
                alignmentPatternCenters: [6, 28, 54, 80, 106],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 6, dataCodewordsPerBlock: 117 },
                      { numBlocks: 4, dataCodewordsPerBlock: 118 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 6, dataCodewordsPerBlock: 45 },
                      { numBlocks: 14, dataCodewordsPerBlock: 46 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 11, dataCodewordsPerBlock: 24 },
                      { numBlocks: 16, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 30, dataCodewordsPerBlock: 16 },
                      { numBlocks: 2, dataCodewordsPerBlock: 17 }
                    ]
                  }
                ]
              },
              {
                infoBits: 102881,
                versionNumber: 25,
                alignmentPatternCenters: [6, 32, 58, 84, 110],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 26,
                    ecBlocks: [
                      { numBlocks: 8, dataCodewordsPerBlock: 106 },
                      { numBlocks: 4, dataCodewordsPerBlock: 107 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 8, dataCodewordsPerBlock: 47 },
                      { numBlocks: 13, dataCodewordsPerBlock: 48 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 7, dataCodewordsPerBlock: 24 },
                      { numBlocks: 22, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 22, dataCodewordsPerBlock: 15 },
                      { numBlocks: 13, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 110507,
                versionNumber: 26,
                alignmentPatternCenters: [6, 30, 58, 86, 114],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 10, dataCodewordsPerBlock: 114 },
                      { numBlocks: 2, dataCodewordsPerBlock: 115 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 19, dataCodewordsPerBlock: 46 },
                      { numBlocks: 4, dataCodewordsPerBlock: 47 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 28, dataCodewordsPerBlock: 22 },
                      { numBlocks: 6, dataCodewordsPerBlock: 23 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 33, dataCodewordsPerBlock: 16 },
                      { numBlocks: 4, dataCodewordsPerBlock: 17 }
                    ]
                  }
                ]
              },
              {
                infoBits: 110734,
                versionNumber: 27,
                alignmentPatternCenters: [6, 34, 62, 90, 118],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 8, dataCodewordsPerBlock: 122 },
                      { numBlocks: 4, dataCodewordsPerBlock: 123 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 22, dataCodewordsPerBlock: 45 },
                      { numBlocks: 3, dataCodewordsPerBlock: 46 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 8, dataCodewordsPerBlock: 23 },
                      { numBlocks: 26, dataCodewordsPerBlock: 24 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 12, dataCodewordsPerBlock: 15 },
                      { numBlocks: 28, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 117786,
                versionNumber: 28,
                alignmentPatternCenters: [6, 26, 50, 74, 98, 122],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 117 },
                      { numBlocks: 10, dataCodewordsPerBlock: 118 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 3, dataCodewordsPerBlock: 45 },
                      { numBlocks: 23, dataCodewordsPerBlock: 46 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 24 },
                      { numBlocks: 31, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 11, dataCodewordsPerBlock: 15 },
                      { numBlocks: 31, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 119615,
                versionNumber: 29,
                alignmentPatternCenters: [6, 30, 54, 78, 102, 126],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 7, dataCodewordsPerBlock: 116 },
                      { numBlocks: 7, dataCodewordsPerBlock: 117 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 21, dataCodewordsPerBlock: 45 },
                      { numBlocks: 7, dataCodewordsPerBlock: 46 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 1, dataCodewordsPerBlock: 23 },
                      { numBlocks: 37, dataCodewordsPerBlock: 24 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 19, dataCodewordsPerBlock: 15 },
                      { numBlocks: 26, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 126325,
                versionNumber: 30,
                alignmentPatternCenters: [6, 26, 52, 78, 104, 130],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 5, dataCodewordsPerBlock: 115 },
                      { numBlocks: 10, dataCodewordsPerBlock: 116 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 19, dataCodewordsPerBlock: 47 },
                      { numBlocks: 10, dataCodewordsPerBlock: 48 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 15, dataCodewordsPerBlock: 24 },
                      { numBlocks: 25, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 23, dataCodewordsPerBlock: 15 },
                      { numBlocks: 25, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 127568,
                versionNumber: 31,
                alignmentPatternCenters: [6, 30, 56, 82, 108, 134],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 13, dataCodewordsPerBlock: 115 },
                      { numBlocks: 3, dataCodewordsPerBlock: 116 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 46 },
                      { numBlocks: 29, dataCodewordsPerBlock: 47 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 42, dataCodewordsPerBlock: 24 },
                      { numBlocks: 1, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 23, dataCodewordsPerBlock: 15 },
                      { numBlocks: 28, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 133589,
                versionNumber: 32,
                alignmentPatternCenters: [6, 34, 60, 86, 112, 138],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [{ numBlocks: 17, dataCodewordsPerBlock: 115 }]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 10, dataCodewordsPerBlock: 46 },
                      { numBlocks: 23, dataCodewordsPerBlock: 47 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 10, dataCodewordsPerBlock: 24 },
                      { numBlocks: 35, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 19, dataCodewordsPerBlock: 15 },
                      { numBlocks: 35, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 136944,
                versionNumber: 33,
                alignmentPatternCenters: [6, 30, 58, 86, 114, 142],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 17, dataCodewordsPerBlock: 115 },
                      { numBlocks: 1, dataCodewordsPerBlock: 116 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 14, dataCodewordsPerBlock: 46 },
                      { numBlocks: 21, dataCodewordsPerBlock: 47 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 29, dataCodewordsPerBlock: 24 },
                      { numBlocks: 19, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 11, dataCodewordsPerBlock: 15 },
                      { numBlocks: 46, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 141498,
                versionNumber: 34,
                alignmentPatternCenters: [6, 34, 62, 90, 118, 146],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 13, dataCodewordsPerBlock: 115 },
                      { numBlocks: 6, dataCodewordsPerBlock: 116 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 14, dataCodewordsPerBlock: 46 },
                      { numBlocks: 23, dataCodewordsPerBlock: 47 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 44, dataCodewordsPerBlock: 24 },
                      { numBlocks: 7, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 59, dataCodewordsPerBlock: 16 },
                      { numBlocks: 1, dataCodewordsPerBlock: 17 }
                    ]
                  }
                ]
              },
              {
                infoBits: 145311,
                versionNumber: 35,
                alignmentPatternCenters: [6, 30, 54, 78, 102, 126, 150],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 12, dataCodewordsPerBlock: 121 },
                      { numBlocks: 7, dataCodewordsPerBlock: 122 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 12, dataCodewordsPerBlock: 47 },
                      { numBlocks: 26, dataCodewordsPerBlock: 48 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 39, dataCodewordsPerBlock: 24 },
                      { numBlocks: 14, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 22, dataCodewordsPerBlock: 15 },
                      { numBlocks: 41, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 150283,
                versionNumber: 36,
                alignmentPatternCenters: [6, 24, 50, 76, 102, 128, 154],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 6, dataCodewordsPerBlock: 121 },
                      { numBlocks: 14, dataCodewordsPerBlock: 122 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 6, dataCodewordsPerBlock: 47 },
                      { numBlocks: 34, dataCodewordsPerBlock: 48 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 46, dataCodewordsPerBlock: 24 },
                      { numBlocks: 10, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 2, dataCodewordsPerBlock: 15 },
                      { numBlocks: 64, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 152622,
                versionNumber: 37,
                alignmentPatternCenters: [6, 28, 54, 80, 106, 132, 158],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 17, dataCodewordsPerBlock: 122 },
                      { numBlocks: 4, dataCodewordsPerBlock: 123 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 29, dataCodewordsPerBlock: 46 },
                      { numBlocks: 14, dataCodewordsPerBlock: 47 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 49, dataCodewordsPerBlock: 24 },
                      { numBlocks: 10, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 24, dataCodewordsPerBlock: 15 },
                      { numBlocks: 46, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 158308,
                versionNumber: 38,
                alignmentPatternCenters: [6, 32, 58, 84, 110, 136, 162],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 4, dataCodewordsPerBlock: 122 },
                      { numBlocks: 18, dataCodewordsPerBlock: 123 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 13, dataCodewordsPerBlock: 46 },
                      { numBlocks: 32, dataCodewordsPerBlock: 47 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 48, dataCodewordsPerBlock: 24 },
                      { numBlocks: 14, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 42, dataCodewordsPerBlock: 15 },
                      { numBlocks: 32, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 161089,
                versionNumber: 39,
                alignmentPatternCenters: [6, 26, 54, 82, 110, 138, 166],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 20, dataCodewordsPerBlock: 117 },
                      { numBlocks: 4, dataCodewordsPerBlock: 118 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 40, dataCodewordsPerBlock: 47 },
                      { numBlocks: 7, dataCodewordsPerBlock: 48 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 43, dataCodewordsPerBlock: 24 },
                      { numBlocks: 22, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 10, dataCodewordsPerBlock: 15 },
                      { numBlocks: 67, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              },
              {
                infoBits: 167017,
                versionNumber: 40,
                alignmentPatternCenters: [6, 30, 58, 86, 114, 142, 170],
                errorCorrectionLevels: [
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 19, dataCodewordsPerBlock: 118 },
                      { numBlocks: 6, dataCodewordsPerBlock: 119 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 28,
                    ecBlocks: [
                      { numBlocks: 18, dataCodewordsPerBlock: 47 },
                      { numBlocks: 31, dataCodewordsPerBlock: 48 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 34, dataCodewordsPerBlock: 24 },
                      { numBlocks: 34, dataCodewordsPerBlock: 25 }
                    ]
                  },
                  {
                    ecCodewordsPerBlock: 30,
                    ecBlocks: [
                      { numBlocks: 20, dataCodewordsPerBlock: 15 },
                      { numBlocks: 61, dataCodewordsPerBlock: 16 }
                    ]
                  }
                ]
              }
            ];
          }),
          /* 11 */
          /***/
          (function(module3, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var BitMatrix_1 = __webpack_require__(0);
            function squareToQuadrilateral(p1, p2, p3, p4) {
              var dx3 = p1.x - p2.x + p3.x - p4.x;
              var dy3 = p1.y - p2.y + p3.y - p4.y;
              if (dx3 === 0 && dy3 === 0) {
                return {
                  a11: p2.x - p1.x,
                  a12: p2.y - p1.y,
                  a13: 0,
                  a21: p3.x - p2.x,
                  a22: p3.y - p2.y,
                  a23: 0,
                  a31: p1.x,
                  a32: p1.y,
                  a33: 1
                };
              } else {
                var dx1 = p2.x - p3.x;
                var dx2 = p4.x - p3.x;
                var dy1 = p2.y - p3.y;
                var dy2 = p4.y - p3.y;
                var denominator = dx1 * dy2 - dx2 * dy1;
                var a13 = (dx3 * dy2 - dx2 * dy3) / denominator;
                var a23 = (dx1 * dy3 - dx3 * dy1) / denominator;
                return {
                  a11: p2.x - p1.x + a13 * p2.x,
                  a12: p2.y - p1.y + a13 * p2.y,
                  a13,
                  a21: p4.x - p1.x + a23 * p4.x,
                  a22: p4.y - p1.y + a23 * p4.y,
                  a23,
                  a31: p1.x,
                  a32: p1.y,
                  a33: 1
                };
              }
            }
            function quadrilateralToSquare(p1, p2, p3, p4) {
              var sToQ = squareToQuadrilateral(p1, p2, p3, p4);
              return {
                a11: sToQ.a22 * sToQ.a33 - sToQ.a23 * sToQ.a32,
                a12: sToQ.a13 * sToQ.a32 - sToQ.a12 * sToQ.a33,
                a13: sToQ.a12 * sToQ.a23 - sToQ.a13 * sToQ.a22,
                a21: sToQ.a23 * sToQ.a31 - sToQ.a21 * sToQ.a33,
                a22: sToQ.a11 * sToQ.a33 - sToQ.a13 * sToQ.a31,
                a23: sToQ.a13 * sToQ.a21 - sToQ.a11 * sToQ.a23,
                a31: sToQ.a21 * sToQ.a32 - sToQ.a22 * sToQ.a31,
                a32: sToQ.a12 * sToQ.a31 - sToQ.a11 * sToQ.a32,
                a33: sToQ.a11 * sToQ.a22 - sToQ.a12 * sToQ.a21
              };
            }
            function times(a, b) {
              return {
                a11: a.a11 * b.a11 + a.a21 * b.a12 + a.a31 * b.a13,
                a12: a.a12 * b.a11 + a.a22 * b.a12 + a.a32 * b.a13,
                a13: a.a13 * b.a11 + a.a23 * b.a12 + a.a33 * b.a13,
                a21: a.a11 * b.a21 + a.a21 * b.a22 + a.a31 * b.a23,
                a22: a.a12 * b.a21 + a.a22 * b.a22 + a.a32 * b.a23,
                a23: a.a13 * b.a21 + a.a23 * b.a22 + a.a33 * b.a23,
                a31: a.a11 * b.a31 + a.a21 * b.a32 + a.a31 * b.a33,
                a32: a.a12 * b.a31 + a.a22 * b.a32 + a.a32 * b.a33,
                a33: a.a13 * b.a31 + a.a23 * b.a32 + a.a33 * b.a33
              };
            }
            function extract(image, location2) {
              var qToS = quadrilateralToSquare({ x: 3.5, y: 3.5 }, { x: location2.dimension - 3.5, y: 3.5 }, { x: location2.dimension - 6.5, y: location2.dimension - 6.5 }, { x: 3.5, y: location2.dimension - 3.5 });
              var sToQ = squareToQuadrilateral(location2.topLeft, location2.topRight, location2.alignmentPattern, location2.bottomLeft);
              var transform = times(sToQ, qToS);
              var matrix = BitMatrix_1.BitMatrix.createEmpty(location2.dimension, location2.dimension);
              var mappingFunction = function(x3, y2) {
                var denominator = transform.a13 * x3 + transform.a23 * y2 + transform.a33;
                return {
                  x: (transform.a11 * x3 + transform.a21 * y2 + transform.a31) / denominator,
                  y: (transform.a12 * x3 + transform.a22 * y2 + transform.a32) / denominator
                };
              };
              for (var y = 0; y < location2.dimension; y++) {
                for (var x2 = 0; x2 < location2.dimension; x2++) {
                  var xValue = x2 + 0.5;
                  var yValue = y + 0.5;
                  var sourcePixel = mappingFunction(xValue, yValue);
                  matrix.set(x2, y, image.get(Math.floor(sourcePixel.x), Math.floor(sourcePixel.y)));
                }
              }
              return {
                matrix,
                mappingFunction
              };
            }
            exports2.extract = extract;
          }),
          /* 12 */
          /***/
          (function(module3, exports2, __webpack_require__) {
            "use strict";
            Object.defineProperty(exports2, "__esModule", { value: true });
            var MAX_FINDERPATTERNS_TO_SEARCH = 4;
            var MIN_QUAD_RATIO = 0.5;
            var MAX_QUAD_RATIO = 1.5;
            var distance = function(a, b) {
              return Math.sqrt(Math.pow(b.x - a.x, 2) + Math.pow(b.y - a.y, 2));
            };
            function sum(values) {
              return values.reduce(function(a, b) {
                return a + b;
              });
            }
            function reorderFinderPatterns(pattern1, pattern2, pattern3) {
              var _a2, _b2, _c, _d;
              var oneTwoDistance = distance(pattern1, pattern2);
              var twoThreeDistance = distance(pattern2, pattern3);
              var oneThreeDistance = distance(pattern1, pattern3);
              var bottomLeft;
              var topLeft;
              var topRight;
              if (twoThreeDistance >= oneTwoDistance && twoThreeDistance >= oneThreeDistance) {
                _a2 = [pattern2, pattern1, pattern3], bottomLeft = _a2[0], topLeft = _a2[1], topRight = _a2[2];
              } else if (oneThreeDistance >= twoThreeDistance && oneThreeDistance >= oneTwoDistance) {
                _b2 = [pattern1, pattern2, pattern3], bottomLeft = _b2[0], topLeft = _b2[1], topRight = _b2[2];
              } else {
                _c = [pattern1, pattern3, pattern2], bottomLeft = _c[0], topLeft = _c[1], topRight = _c[2];
              }
              if ((topRight.x - topLeft.x) * (bottomLeft.y - topLeft.y) - (topRight.y - topLeft.y) * (bottomLeft.x - topLeft.x) < 0) {
                _d = [topRight, bottomLeft], bottomLeft = _d[0], topRight = _d[1];
              }
              return { bottomLeft, topLeft, topRight };
            }
            function computeDimension(topLeft, topRight, bottomLeft, matrix) {
              var moduleSize = (sum(countBlackWhiteRun(topLeft, bottomLeft, matrix, 5)) / 7 + // Divide by 7 since the ratio is 1:1:3:1:1
              sum(countBlackWhiteRun(topLeft, topRight, matrix, 5)) / 7 + sum(countBlackWhiteRun(bottomLeft, topLeft, matrix, 5)) / 7 + sum(countBlackWhiteRun(topRight, topLeft, matrix, 5)) / 7) / 4;
              if (moduleSize < 1) {
                throw new Error("Invalid module size");
              }
              var topDimension = Math.round(distance(topLeft, topRight) / moduleSize);
              var sideDimension = Math.round(distance(topLeft, bottomLeft) / moduleSize);
              var dimension = Math.floor((topDimension + sideDimension) / 2) + 7;
              switch (dimension % 4) {
                case 0:
                  dimension++;
                  break;
                case 2:
                  dimension--;
                  break;
              }
              return { dimension, moduleSize };
            }
            function countBlackWhiteRunTowardsPoint(origin, end, matrix, length2) {
              var switchPoints = [{ x: Math.floor(origin.x), y: Math.floor(origin.y) }];
              var steep = Math.abs(end.y - origin.y) > Math.abs(end.x - origin.x);
              var fromX;
              var fromY;
              var toX;
              var toY;
              if (steep) {
                fromX = Math.floor(origin.y);
                fromY = Math.floor(origin.x);
                toX = Math.floor(end.y);
                toY = Math.floor(end.x);
              } else {
                fromX = Math.floor(origin.x);
                fromY = Math.floor(origin.y);
                toX = Math.floor(end.x);
                toY = Math.floor(end.y);
              }
              var dx = Math.abs(toX - fromX);
              var dy = Math.abs(toY - fromY);
              var error = Math.floor(-dx / 2);
              var xStep = fromX < toX ? 1 : -1;
              var yStep = fromY < toY ? 1 : -1;
              var currentPixel = true;
              for (var x2 = fromX, y = fromY; x2 !== toX + xStep; x2 += xStep) {
                var realX = steep ? y : x2;
                var realY = steep ? x2 : y;
                if (matrix.get(realX, realY) !== currentPixel) {
                  currentPixel = !currentPixel;
                  switchPoints.push({ x: realX, y: realY });
                  if (switchPoints.length === length2 + 1) {
                    break;
                  }
                }
                error += dy;
                if (error > 0) {
                  if (y === toY) {
                    break;
                  }
                  y += yStep;
                  error -= dx;
                }
              }
              var distances = [];
              for (var i2 = 0; i2 < length2; i2++) {
                if (switchPoints[i2] && switchPoints[i2 + 1]) {
                  distances.push(distance(switchPoints[i2], switchPoints[i2 + 1]));
                } else {
                  distances.push(0);
                }
              }
              return distances;
            }
            function countBlackWhiteRun(origin, end, matrix, length2) {
              var _a2;
              var rise = end.y - origin.y;
              var run = end.x - origin.x;
              var towardsEnd = countBlackWhiteRunTowardsPoint(origin, end, matrix, Math.ceil(length2 / 2));
              var awayFromEnd = countBlackWhiteRunTowardsPoint(origin, { x: origin.x - run, y: origin.y - rise }, matrix, Math.ceil(length2 / 2));
              var middleValue = towardsEnd.shift() + awayFromEnd.shift() - 1;
              return (_a2 = awayFromEnd.concat(middleValue)).concat.apply(_a2, towardsEnd);
            }
            function scoreBlackWhiteRun(sequence, ratios) {
              var averageSize = sum(sequence) / sum(ratios);
              var error = 0;
              ratios.forEach(function(ratio, i2) {
                error += Math.pow(sequence[i2] - ratio * averageSize, 2);
              });
              return { averageSize, error };
            }
            function scorePattern(point, ratios, matrix) {
              try {
                var horizontalRun = countBlackWhiteRun(point, { x: -1, y: point.y }, matrix, ratios.length);
                var verticalRun = countBlackWhiteRun(point, { x: point.x, y: -1 }, matrix, ratios.length);
                var topLeftPoint = {
                  x: Math.max(0, point.x - point.y) - 1,
                  y: Math.max(0, point.y - point.x) - 1
                };
                var topLeftBottomRightRun = countBlackWhiteRun(point, topLeftPoint, matrix, ratios.length);
                var bottomLeftPoint = {
                  x: Math.min(matrix.width, point.x + point.y) + 1,
                  y: Math.min(matrix.height, point.y + point.x) + 1
                };
                var bottomLeftTopRightRun = countBlackWhiteRun(point, bottomLeftPoint, matrix, ratios.length);
                var horzError = scoreBlackWhiteRun(horizontalRun, ratios);
                var vertError = scoreBlackWhiteRun(verticalRun, ratios);
                var diagDownError = scoreBlackWhiteRun(topLeftBottomRightRun, ratios);
                var diagUpError = scoreBlackWhiteRun(bottomLeftTopRightRun, ratios);
                var ratioError = Math.sqrt(horzError.error * horzError.error + vertError.error * vertError.error + diagDownError.error * diagDownError.error + diagUpError.error * diagUpError.error);
                var avgSize = (horzError.averageSize + vertError.averageSize + diagDownError.averageSize + diagUpError.averageSize) / 4;
                var sizeError = (Math.pow(horzError.averageSize - avgSize, 2) + Math.pow(vertError.averageSize - avgSize, 2) + Math.pow(diagDownError.averageSize - avgSize, 2) + Math.pow(diagUpError.averageSize - avgSize, 2)) / avgSize;
                return ratioError + sizeError;
              } catch (_a2) {
                return Infinity;
              }
            }
            function recenterLocation(matrix, p) {
              var leftX = Math.round(p.x);
              while (matrix.get(leftX, Math.round(p.y))) {
                leftX--;
              }
              var rightX = Math.round(p.x);
              while (matrix.get(rightX, Math.round(p.y))) {
                rightX++;
              }
              var x2 = (leftX + rightX) / 2;
              var topY = Math.round(p.y);
              while (matrix.get(Math.round(x2), topY)) {
                topY--;
              }
              var bottomY = Math.round(p.y);
              while (matrix.get(Math.round(x2), bottomY)) {
                bottomY++;
              }
              var y = (topY + bottomY) / 2;
              return { x: x2, y };
            }
            function locate(matrix) {
              var finderPatternQuads = [];
              var activeFinderPatternQuads = [];
              var alignmentPatternQuads = [];
              var activeAlignmentPatternQuads = [];
              var _loop_1 = function(y2) {
                var length_1 = 0;
                var lastBit = false;
                var scans = [0, 0, 0, 0, 0];
                var _loop_2 = function(x3) {
                  var v = matrix.get(x3, y2);
                  if (v === lastBit) {
                    length_1++;
                  } else {
                    scans = [scans[1], scans[2], scans[3], scans[4], length_1];
                    length_1 = 1;
                    lastBit = v;
                    var averageFinderPatternBlocksize = sum(scans) / 7;
                    var validFinderPattern = Math.abs(scans[0] - averageFinderPatternBlocksize) < averageFinderPatternBlocksize && Math.abs(scans[1] - averageFinderPatternBlocksize) < averageFinderPatternBlocksize && Math.abs(scans[2] - 3 * averageFinderPatternBlocksize) < 3 * averageFinderPatternBlocksize && Math.abs(scans[3] - averageFinderPatternBlocksize) < averageFinderPatternBlocksize && Math.abs(scans[4] - averageFinderPatternBlocksize) < averageFinderPatternBlocksize && !v;
                    var averageAlignmentPatternBlocksize = sum(scans.slice(-3)) / 3;
                    var validAlignmentPattern = Math.abs(scans[2] - averageAlignmentPatternBlocksize) < averageAlignmentPatternBlocksize && Math.abs(scans[3] - averageAlignmentPatternBlocksize) < averageAlignmentPatternBlocksize && Math.abs(scans[4] - averageAlignmentPatternBlocksize) < averageAlignmentPatternBlocksize && v;
                    if (validFinderPattern) {
                      var endX_1 = x3 - scans[3] - scans[4];
                      var startX_1 = endX_1 - scans[2];
                      var line = { startX: startX_1, endX: endX_1, y: y2 };
                      var matchingQuads = activeFinderPatternQuads.filter(function(q) {
                        return startX_1 >= q.bottom.startX && startX_1 <= q.bottom.endX || endX_1 >= q.bottom.startX && startX_1 <= q.bottom.endX || startX_1 <= q.bottom.startX && endX_1 >= q.bottom.endX && (scans[2] / (q.bottom.endX - q.bottom.startX) < MAX_QUAD_RATIO && scans[2] / (q.bottom.endX - q.bottom.startX) > MIN_QUAD_RATIO);
                      });
                      if (matchingQuads.length > 0) {
                        matchingQuads[0].bottom = line;
                      } else {
                        activeFinderPatternQuads.push({ top: line, bottom: line });
                      }
                    }
                    if (validAlignmentPattern) {
                      var endX_2 = x3 - scans[4];
                      var startX_2 = endX_2 - scans[3];
                      var line = { startX: startX_2, y: y2, endX: endX_2 };
                      var matchingQuads = activeAlignmentPatternQuads.filter(function(q) {
                        return startX_2 >= q.bottom.startX && startX_2 <= q.bottom.endX || endX_2 >= q.bottom.startX && startX_2 <= q.bottom.endX || startX_2 <= q.bottom.startX && endX_2 >= q.bottom.endX && (scans[2] / (q.bottom.endX - q.bottom.startX) < MAX_QUAD_RATIO && scans[2] / (q.bottom.endX - q.bottom.startX) > MIN_QUAD_RATIO);
                      });
                      if (matchingQuads.length > 0) {
                        matchingQuads[0].bottom = line;
                      } else {
                        activeAlignmentPatternQuads.push({ top: line, bottom: line });
                      }
                    }
                  }
                };
                for (var x2 = -1; x2 <= matrix.width; x2++) {
                  _loop_2(x2);
                }
                finderPatternQuads.push.apply(finderPatternQuads, activeFinderPatternQuads.filter(function(q) {
                  return q.bottom.y !== y2 && q.bottom.y - q.top.y >= 2;
                }));
                activeFinderPatternQuads = activeFinderPatternQuads.filter(function(q) {
                  return q.bottom.y === y2;
                });
                alignmentPatternQuads.push.apply(alignmentPatternQuads, activeAlignmentPatternQuads.filter(function(q) {
                  return q.bottom.y !== y2;
                }));
                activeAlignmentPatternQuads = activeAlignmentPatternQuads.filter(function(q) {
                  return q.bottom.y === y2;
                });
              };
              for (var y = 0; y <= matrix.height; y++) {
                _loop_1(y);
              }
              finderPatternQuads.push.apply(finderPatternQuads, activeFinderPatternQuads.filter(function(q) {
                return q.bottom.y - q.top.y >= 2;
              }));
              alignmentPatternQuads.push.apply(alignmentPatternQuads, activeAlignmentPatternQuads);
              var finderPatternGroups = finderPatternQuads.filter(function(q) {
                return q.bottom.y - q.top.y >= 2;
              }).map(function(q) {
                var x2 = (q.top.startX + q.top.endX + q.bottom.startX + q.bottom.endX) / 4;
                var y2 = (q.top.y + q.bottom.y + 1) / 2;
                if (!matrix.get(Math.round(x2), Math.round(y2))) {
                  return;
                }
                var lengths = [q.top.endX - q.top.startX, q.bottom.endX - q.bottom.startX, q.bottom.y - q.top.y + 1];
                var size2 = sum(lengths) / lengths.length;
                var score = scorePattern({ x: Math.round(x2), y: Math.round(y2) }, [1, 1, 3, 1, 1], matrix);
                return { score, x: x2, y: y2, size: size2 };
              }).filter(function(q) {
                return !!q;
              }).sort(function(a, b) {
                return a.score - b.score;
              }).map(function(point, i2, finderPatterns) {
                if (i2 > MAX_FINDERPATTERNS_TO_SEARCH) {
                  return null;
                }
                var otherPoints = finderPatterns.filter(function(p, ii) {
                  return i2 !== ii;
                }).map(function(p) {
                  return { x: p.x, y: p.y, score: p.score + Math.pow(p.size - point.size, 2) / point.size, size: p.size };
                }).sort(function(a, b) {
                  return a.score - b.score;
                });
                if (otherPoints.length < 2) {
                  return null;
                }
                var score = point.score + otherPoints[0].score + otherPoints[1].score;
                return { points: [point].concat(otherPoints.slice(0, 2)), score };
              }).filter(function(q) {
                return !!q;
              }).sort(function(a, b) {
                return a.score - b.score;
              });
              if (finderPatternGroups.length === 0) {
                return null;
              }
              var _a2 = reorderFinderPatterns(finderPatternGroups[0].points[0], finderPatternGroups[0].points[1], finderPatternGroups[0].points[2]), topRight = _a2.topRight, topLeft = _a2.topLeft, bottomLeft = _a2.bottomLeft;
              var alignment = findAlignmentPattern(matrix, alignmentPatternQuads, topRight, topLeft, bottomLeft);
              var result = [];
              if (alignment) {
                result.push({
                  alignmentPattern: { x: alignment.alignmentPattern.x, y: alignment.alignmentPattern.y },
                  bottomLeft: { x: bottomLeft.x, y: bottomLeft.y },
                  dimension: alignment.dimension,
                  topLeft: { x: topLeft.x, y: topLeft.y },
                  topRight: { x: topRight.x, y: topRight.y }
                });
              }
              var midTopRight = recenterLocation(matrix, topRight);
              var midTopLeft = recenterLocation(matrix, topLeft);
              var midBottomLeft = recenterLocation(matrix, bottomLeft);
              var centeredAlignment = findAlignmentPattern(matrix, alignmentPatternQuads, midTopRight, midTopLeft, midBottomLeft);
              if (centeredAlignment) {
                result.push({
                  alignmentPattern: { x: centeredAlignment.alignmentPattern.x, y: centeredAlignment.alignmentPattern.y },
                  bottomLeft: { x: midBottomLeft.x, y: midBottomLeft.y },
                  topLeft: { x: midTopLeft.x, y: midTopLeft.y },
                  topRight: { x: midTopRight.x, y: midTopRight.y },
                  dimension: centeredAlignment.dimension
                });
              }
              if (result.length === 0) {
                return null;
              }
              return result;
            }
            exports2.locate = locate;
            function findAlignmentPattern(matrix, alignmentPatternQuads, topRight, topLeft, bottomLeft) {
              var _a2;
              var dimension;
              var moduleSize;
              try {
                _a2 = computeDimension(topLeft, topRight, bottomLeft, matrix), dimension = _a2.dimension, moduleSize = _a2.moduleSize;
              } catch (e) {
                return null;
              }
              var bottomRightFinderPattern = {
                x: topRight.x - topLeft.x + bottomLeft.x,
                y: topRight.y - topLeft.y + bottomLeft.y
              };
              var modulesBetweenFinderPatterns = (distance(topLeft, bottomLeft) + distance(topLeft, topRight)) / 2 / moduleSize;
              var correctionToTopLeft = 1 - 3 / modulesBetweenFinderPatterns;
              var expectedAlignmentPattern = {
                x: topLeft.x + correctionToTopLeft * (bottomRightFinderPattern.x - topLeft.x),
                y: topLeft.y + correctionToTopLeft * (bottomRightFinderPattern.y - topLeft.y)
              };
              var alignmentPatterns = alignmentPatternQuads.map(function(q) {
                var x2 = (q.top.startX + q.top.endX + q.bottom.startX + q.bottom.endX) / 4;
                var y = (q.top.y + q.bottom.y + 1) / 2;
                if (!matrix.get(Math.floor(x2), Math.floor(y))) {
                  return;
                }
                var lengths = [q.top.endX - q.top.startX, q.bottom.endX - q.bottom.startX, q.bottom.y - q.top.y + 1];
                var size2 = sum(lengths) / lengths.length;
                var sizeScore = scorePattern({ x: Math.floor(x2), y: Math.floor(y) }, [1, 1, 1], matrix);
                var score = sizeScore + distance({ x: x2, y }, expectedAlignmentPattern);
                return { x: x2, y, score };
              }).filter(function(v) {
                return !!v;
              }).sort(function(a, b) {
                return a.score - b.score;
              });
              var alignmentPattern = modulesBetweenFinderPatterns >= 15 && alignmentPatterns.length ? alignmentPatterns[0] : expectedAlignmentPattern;
              return { alignmentPattern, dimension };
            }
          })
          /******/
        ])["default"]
      );
    });
  }
});

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => MyCloudSyncPlugin
});
module.exports = __toCommonJS(main_exports);

// src/distributed-provider.ts
var DISTRIBUTED_PREFIX = ".ocs-distributed/";
function identical(a, b) {
  const other = new Uint8Array(b);
  return a.byteLength === b.byteLength && new Uint8Array(a).every((byte, index) => byte === other[index]);
}
var DistributedProvider = class {
  constructor(primary, providers, distribute, includeExisting) {
    this.distribute = distribute;
    this.includeExisting = includeExisting;
    this.copies = /* @__PURE__ */ new Map();
    this.locations = [...providers].map(([kind, provider]) => ({
      kind,
      provider,
      prefix: kind === primary ? "" : `${DISTRIBUTED_PREFIX}${kind}/`
    })).sort((a, b) => a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : 0);
  }
  pin(path) {
    this.pinnedPath = path;
  }
  destination(path) {
    if (!this.distribute || path === this.pinnedPath) return this.locations.find((location2) => !location2.prefix);
    let hash = 2166136261;
    for (let index = 0; index < path.length; index++) hash = Math.imul(hash ^ path.charCodeAt(index), 16777619);
    return this.locations[(hash >>> 0) % this.locations.length];
  }
  owner(path) {
    const copies = this.copies.get(path);
    const destination = this.destination(path);
    return copies?.find((copy2) => copy2.location === destination)?.location ?? copies?.[0]?.location ?? destination;
  }
  async list() {
    const next = /* @__PURE__ */ new Map();
    for (const location2 of this.locations) {
      const originalFolder = { ...location2, prefix: "" };
      for (const entry of await location2.provider.list()) {
        let source = location2;
        if (entry.path.startsWith(DISTRIBUTED_PREFIX)) {
          if (!location2.prefix || !entry.path.startsWith(location2.prefix)) continue;
        } else if (location2.prefix) {
          if (!this.includeExisting || !await this.includeExisting(entry)) continue;
          source = originalFolder;
        }
        const path = entry.path.slice(source.prefix.length);
        const copy2 = { location: source, file: { ...entry, path } };
        const copies = next.get(path);
        if (copies) copies.push(copy2);
        else next.set(path, [copy2]);
      }
    }
    for (const [path, copies] of next) {
      if (copies.length < 2) continue;
      const [first, ...others] = copies;
      const data = await first.location.provider.read(first.location.prefix + path);
      for (const { location: location2 } of others) {
        if (!identical(data, await location2.provider.read(location2.prefix + path))) {
          throw new Error(`Different cloud copies of "${path}" exist on ${first.location.kind} and ${location2.kind}. Resolve them before redistributing.`);
        }
      }
    }
    this.copies.clear();
    const files = [];
    for (const [path, copies] of next) {
      this.copies.set(path, copies);
      files.push(copies.find((copy2) => copy2.location === this.owner(path)).file);
    }
    return files;
  }
  read(path) {
    const location2 = this.owner(path);
    return location2.provider.read(location2.prefix + path);
  }
  async write(path, data, mtime) {
    const owner = this.owner(path);
    const copies = this.copies.get(path);
    if (copies && copies.length > 1) {
      const current = await owner.provider.read(owner.prefix + path);
      for (const { location: location2 } of copies) {
        if (location2 === owner) continue;
        if (!identical(current, await location2.provider.read(location2.prefix + path))) {
          throw new Error(`The duplicate on ${location2.kind} changed during sync.`);
        }
        await location2.provider.delete(location2.prefix + path);
      }
    }
    await owner.provider.write(owner.prefix + path, data, mtime);
    this.copies.set(path, [{ location: owner, file: { path, size: data.byteLength, mtime, isFolder: false } }]);
  }
  async delete(path) {
    const copies = this.copies.get(path) ?? [];
    for (const { location: location2 } of copies) await location2.provider.delete(location2.prefix + path);
    this.copies.delete(path);
  }
  async commit() {
    for (const { provider } of this.locations) await provider.commit?.();
  }
  async rebalance(checkCancelled, canMove) {
    await this.list();
    const moved = /* @__PURE__ */ new Map();
    for (const [path, copies] of this.copies) {
      checkCancelled();
      if (path === this.pinnedPath) continue;
      const destination = this.destination(path);
      const source = copies.find((copy2) => copy2.location === this.owner(path));
      if (copies.length === 1 && source.location === destination || !await canMove(source.file)) continue;
      const data = await source.location.provider.read(source.location.prefix + path);
      if (!copies.some((copy2) => copy2.location === destination)) {
        await destination.provider.write(destination.prefix + path, data, source.file.mtime);
        await destination.provider.commit?.();
      }
      const saved = await destination.provider.read(destination.prefix + path);
      if (!identical(data, saved)) throw new Error(`Could not verify the copy on ${destination.kind}.`);
      for (const { location: location2 } of copies) {
        if (location2 === destination) continue;
        checkCancelled();
        if (!identical(saved, await location2.provider.read(location2.prefix + path))) {
          throw new Error(`The source file changed during redistribution on ${location2.kind}.`);
        }
        await location2.provider.delete(location2.prefix + path);
        await location2.provider.commit?.();
      }
      moved.set(path, source.file);
    }
    if (!moved.size) return [];
    return (await this.list()).flatMap((after) => {
      const before = moved.get(after.path);
      return before ? [{ before, after }] : [];
    });
  }
};

// src/main.ts
var import_obsidian4 = require("obsidian");

// src/providers.ts
var import_obsidian2 = require("obsidian");

// src/cloud-errors.ts
var CloudStorageFullError = class extends Error {
  constructor() {
    super("Cloud storage is full. Free up space or choose another cloud provider, then run Sync now.");
  }
};
function isStorageCapacityError(status, details = "") {
  if (status === 507) return true;
  if (status === 429) return false;
  return /(?:storageQuotaExceeded|quotaLimitReached|storage_limit_exceeded|insufficient_space|insufficient[ _-]storage|(?:disk|storage)[ _-]quota[ _-]exceeded|account storage limit reached|repository storage limit reached|no space left on device)/i.test(details);
}
function checkStorageCapacity(status, details) {
  if (isStorageCapacityError(status, details)) throw new CloudStorageFullError();
}
function networkIsOffline() {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}
function isTransientNetworkError(error) {
  const details = (value) => {
    if (!value || typeof value !== "object") return String(value);
    const { message, code, status } = value;
    return [message, code, typeof status === "number" ? `HTTP ${status}` : ""].join(" ");
  };
  const cause = error && typeof error === "object" ? error.cause : void 0;
  return /(?:\bHTTP (?:408|423|429|502|503|504)\b|\b(?:EAI_AGAIN|ENOTFOUND|ENETUNREACH|ENETDOWN|EHOSTUNREACH|ECONNRESET|ECONNREFUSED|ETIMEDOUT)\b|ERR_(?:INTERNET_DISCONNECTED|NETWORK_CHANGED|NETWORK_IO_SUSPENDED|NAME_NOT_RESOLVED|CONNECTION_(?:RESET|REFUSED|CLOSED|TIMED_OUT)|ADDRESS_UNREACHABLE|TIMED_OUT)\b|failed to fetch|fetch failed|network\s*error|could not resolve host|failed to connect|connection (?:timed out|reset|refused)|socket hang up)/i.test(`${details(error)} ${details(cause)}`);
}

// src/storage-usage.ts
function storageBytes(value) {
  if (typeof value !== "number" && (typeof value !== "string" || !/^\d+$/.test(value.trim()))) return void 0;
  const bytes = Number(value);
  return Number.isFinite(bytes) && bytes >= 0 ? bytes : void 0;
}
function quotaFromUsage(limit, used) {
  const total = storageBytes(limit);
  const bytesUsed = storageBytes(used);
  return { total, remaining: total === void 0 || bytesUsed === void 0 ? void 0 : Math.max(0, total - bytesUsed) };
}
function formatStorageBytes(bytes) {
  if (bytes === void 0) return "Unavailable";
  const units = ["B", "KiB", "MiB", "GiB", "TiB", "PiB"];
  let unit = 0;
  while (bytes >= 1024 && unit < units.length - 1) {
    bytes /= 1024;
    unit++;
  }
  return `${new Intl.NumberFormat(void 0, { maximumFractionDigits: 2 }).format(bytes)} ${units[unit]}`;
}
function formatShareOfFreeSpace(vault, free) {
  if (vault === void 0 || free === void 0) return "Unavailable";
  if (free === 0) return "No free space";
  const ratio = vault / free;
  if (ratio > 0 && ratio < 1e-4) return "<0.01%";
  return new Intl.NumberFormat(void 0, { style: "percent", maximumFractionDigits: 2 }).format(ratio);
}

// src/github.ts
var import_obsidian = require("obsidian");
var API = "https://api.github.com";
var GITHUB_MAX_FILE_BYTES = 100 * 1024 * 1024;
var GitBranchChangedError = class extends Error {
  constructor() {
    super("The GitHub branch changed during synchronization. Run sync again to fetch the latest changes.");
  }
};
function validateGitTreePaths(files) {
  for (const path of files.keys()) {
    let parent = path;
    while (parent.includes("/")) {
      parent = parent.slice(0, parent.lastIndexOf("/"));
      if (files.has(parent)) throw new Error(`The GitHub branch contains a file and folder named "${parent}".`);
    }
  }
}
function githubPathParts(path) {
  const parts = path.split("/").filter(Boolean);
  if (parts.some((part) => part === "." || part === ".." || part.includes("\\"))) {
    throw new Error("Invalid GitHub file or folder path.");
  }
  return parts;
}
function githubConnection(settings) {
  const repository = settings.githubRepository.trim();
  if (!/^[\w-]+\/[\w.-]+$/.test(repository) || /\/(?:\.|\.\.)$/.test(repository)) {
    throw new Error("Enter a GitHub repository as owner/repository.");
  }
  const token = settings.githubToken.trim();
  if (!token) throw new Error("Enter a GitHub personal access token.");
  return {
    repository,
    token,
    branch: settings.githubBranch.trim(),
    folder: githubPathParts(settings.remoteFolder).join("/")
  };
}
function encodeBase64(data) {
  const bytes = new Uint8Array(data);
  const chunks = [];
  const chunkSize = 24 * 1024;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    chunks.push(btoa(String.fromCharCode(...bytes.subarray(offset, offset + chunkSize))));
  }
  return chunks.join("");
}
var GitHubProvider = class {
  constructor(settings) {
    this.mutationQueue = Promise.resolve();
    const { repository, token, branch, folder } = githubConnection(settings);
    this.token = token;
    this.repositoryPath = `/repos/${repository}`;
    this.branch = branch;
    this.folderPrefix = folder ? `${folder}/` : "";
  }
  async request(path, method = "GET", body, accept = "application/vnd.github+json") {
    const response = await (0, import_obsidian.requestUrl)({
      url: `${API}${this.repositoryPath}${path}`,
      method,
      contentType: body ? "application/json" : void 0,
      body: body ? JSON.stringify(body) : void 0,
      headers: {
        Accept: accept,
        Authorization: `Bearer ${this.token}`,
        "X-GitHub-Api-Version": "2022-11-28"
      },
      throw: false
    });
    if (response.status < 200 || response.status >= 300) {
      checkStorageCapacity(response.status, response.text);
      const rateLimited = response.status === 429 || response.headers["x-ratelimit-remaining"] === "0";
      const reason = rateLimited ? "API rate limit reached" : `HTTP ${response.status}`;
      throw new Error(`GitHub ${method} failed (${reason}).`);
    }
    return response;
  }
  async getBranch() {
    if (!this.branch) {
      const { json } = await this.request("");
      this.branch = json.default_branch;
    }
    return this.branch;
  }
  fullPath(path) {
    return this.folderPrefix + githubPathParts(path).join("/");
  }
  async list(createMissingFolder = true) {
    const branch = await this.getBranch();
    const { json: headJson } = await this.request(`/commits/${encodeURIComponent(`heads/${branch}`)}`);
    const head = headJson;
    const { json } = await this.request(`/git/trees/${head.commit.tree.sha}?recursive=1`);
    const tree = json;
    if (tree.truncated) {
      throw new Error("GitHub returned an incomplete file listing. Use a smaller repository for this vault.");
    }
    const entries = [];
    for (const entry of tree.tree) {
      if (entry.type === "tree") continue;
      if (this.folderPrefix.startsWith(`${entry.path}/`)) throw new Error("The GitHub remote folder points to a file.");
      if (!entry.path.startsWith(this.folderPrefix)) continue;
      if (entry.type !== "blob" || entry.mode === "120000") {
        throw new Error("The GitHub remote folder contains a symbolic link or submodule.");
      }
      entries.push(entry);
    }
    const previousFiles = this.files;
    if (previousFiles && (entries.length !== previousFiles.size || entries.some((entry) => previousFiles.get(entry.path.slice(this.folderPrefix.length))?.revision !== entry.sha))) {
      throw new GitBranchChangedError();
    }
    const files = /* @__PURE__ */ new Map();
    for (const entry of entries) {
      const path = entry.path.slice(this.folderPrefix.length);
      const cached = previousFiles?.get(path);
      if (cached) {
        files.set(path, cached);
        continue;
      }
      if (!createMissingFolder) {
        files.set(path, { path, mtime: 0, size: entry.size ?? 0, revision: entry.sha, mode: entry.mode, isFolder: false });
        continue;
      }
      const params2 = new URLSearchParams({ sha: head.sha, path: entry.path, per_page: "1" });
      const { json: history } = await this.request(`/commits?${params2}`);
      const latest = history[0];
      const mtime = Date.parse(latest?.commit.committer.date ?? "");
      if (!Number.isFinite(mtime) || entry.size === void 0) {
        throw new Error("GitHub returned incomplete file metadata.");
      }
      files.set(path, { path, mtime, size: entry.size, revision: entry.sha, mode: entry.mode, isFolder: false });
    }
    this.files = files;
    this.snapshotHead = head;
    return [...files.values()];
  }
  async read(path) {
    const file = (await this.getFiles()).get(path);
    if (!file) throw new Error(`GitHub file not found: ${path}`);
    const response = await this.request(`/git/blobs/${file.revision}`, "GET", void 0, "application/vnd.github.raw+json");
    return response.arrayBuffer;
  }
  async getFiles() {
    if (!this.files) await this.list();
    return this.files;
  }
  mutate(operation) {
    const mutation = this.mutationQueue.then(operation);
    this.mutationQueue = mutation;
    return mutation;
  }
  write(path, data) {
    return this.mutate(async () => {
      if (data.byteLength > GITHUB_MAX_FILE_BYTES) {
        throw new Error(`GitHub files must be at most 100 MiB: ${path}`);
      }
      const files = await this.getFiles();
      const branch = await this.getBranch();
      const fullPath = this.fullPath(path).split("/").map(encodeURIComponent).join("/");
      const previous = files.get(path);
      const { json } = await this.request(`/contents/${fullPath}`, "PUT", {
        branch,
        message: "OCloudSync: update vault file",
        content: encodeBase64(data),
        sha: previous?.revision
      });
      const { content, commit } = json;
      const mtime = Date.parse(commit.committer.date);
      if (!Number.isFinite(mtime) || !content.sha) {
        throw new Error("GitHub returned incomplete metadata for the uploaded file.");
      }
      files.set(path, {
        path,
        size: data.byteLength,
        mtime,
        revision: content.sha,
        mode: previous?.mode ?? "100644",
        isFolder: false
      });
    });
  }
  delete(path) {
    return this.mutate(async () => {
      const files = await this.getFiles();
      const file = files.get(path);
      if (!file) return;
      const branch = await this.getBranch();
      const fullPath = this.fullPath(path).split("/").map(encodeURIComponent).join("/");
      await this.request(`/contents/${fullPath}`, "DELETE", {
        branch,
        message: "OCloudSync: delete vault file",
        sha: file.revision
      });
      files.delete(path);
    });
  }
};
var GitHubMobileGitProvider = class extends GitHubProvider {
  constructor() {
    super(...arguments);
    this.original = /* @__PURE__ */ new Map();
    this.changedPaths = /* @__PURE__ */ new Set();
    this.timestamp = Math.floor(Date.now() / 1e3) * 1e3;
  }
  async list() {
    this.snapshot ?? (this.snapshot = super.list().then((files) => {
      for (const file of files) this.original.set(file.path, file);
      return files;
    }));
    await this.snapshot;
    return [...(await this.getFiles()).values()];
  }
  write(path, data) {
    return this.mutate(async () => {
      if (data.byteLength > GITHUB_MAX_FILE_BYTES) {
        throw new Error(`GitHub files must be at most 100 MiB: ${path}`);
      }
      const files = await this.getFiles();
      const previous = files.get(path);
      const { json } = await this.request("/git/blobs", "POST", {
        content: encodeBase64(data),
        encoding: "base64"
      });
      const { sha } = json;
      if (!sha) throw new Error("GitHub did not return an ID for the uploaded blob.");
      if (previous?.revision === sha) return;
      const original = this.original.get(path);
      files.set(path, original?.revision === sha ? original : {
        path,
        revision: sha,
        size: data.byteLength,
        mtime: this.timestamp,
        mode: previous?.mode ?? original?.mode ?? "100644",
        isFolder: false
      });
      this.changedPaths.add(path);
    });
  }
  delete(path) {
    return this.mutate(async () => {
      if ((await this.getFiles()).delete(path)) this.changedPaths.add(path);
    });
  }
  async commit() {
    if (this.changedPaths.size === 0) return;
    const files = await this.getFiles();
    validateGitTreePaths(files);
    const tree = [...this.changedPaths].flatMap((path) => {
      const current = files.get(path);
      const previous = this.original.get(path);
      if (current?.revision === previous?.revision) return [];
      return [{
        path: this.fullPath(path),
        mode: current?.mode ?? previous?.mode ?? "100644",
        type: "blob",
        sha: current?.revision ?? null
      }];
    });
    if (tree.length === 0) return;
    const head = this.snapshotHead;
    if (!head) throw new Error("GitHub did not return a branch commit.");
    const branch = (await this.getBranch()).split("/").map(encodeURIComponent).join("/");
    const branchHead = async () => {
      const { json } = await this.request(`/git/ref/heads/${branch}`);
      return json.object.sha;
    };
    const { json: treeResult } = await this.request("/git/trees", "POST", {
      base_tree: head.commit.tree.sha,
      tree
    });
    const { sha: treeSha } = treeResult;
    if (!treeSha) throw new Error("GitHub did not return an ID for the new tree.");
    const author = {
      name: "OCloudSync",
      email: "ocloudsync@users.noreply.github.com",
      date: new Date(this.timestamp).toISOString()
    };
    const { json: commitResult } = await this.request("/git/commits", "POST", {
      message: "OCloudSync: synchronize vault",
      tree: treeSha,
      parents: [head.sha],
      author,
      committer: author
    });
    const { sha } = commitResult;
    if (!sha) throw new Error("GitHub did not return an ID for the new commit.");
    if (await branchHead() !== head.sha) throw new GitBranchChangedError();
    try {
      await this.request(`/git/refs/heads/${branch}`, "PATCH", { sha, force: false });
    } catch (error) {
      const current = await branchHead().catch(() => void 0);
      if (current !== sha) {
        if (current && current !== head.sha) throw new GitBranchChangedError();
        throw error;
      }
    }
    this.snapshotHead = { sha, commit: { tree: { sha: treeSha }, committer: { date: author.date } } };
    this.original.clear();
    for (const [path, file] of files) this.original.set(path, file);
    this.changedPaths.clear();
  }
};

// src/types.ts
var NAMED_WEBDAV_PROVIDERS = ["koofr", "kdrive", "opendrive", "folderfort", "filen"];
var PROVIDER_KINDS = ["webdav", "google-drive", "s3", "azure-blob", "dropbox", "onedrive", "yandex-disk", "pcloud", "webdis", "box", "github", ...NAMED_WEBDAV_PROVIDERS];
var DEFAULT_SETTINGS = {
  provider: "webdav",
  remoteFolder: "",
  webdavUrl: "",
  webdavUsername: "",
  webdavPassword: "",
  koofrUrl: "",
  koofrUsername: "",
  koofrPassword: "",
  kdriveUrl: "",
  kdriveUsername: "",
  kdrivePassword: "",
  opendriveUrl: "",
  opendriveUsername: "",
  opendrivePassword: "",
  folderfortUrl: "",
  folderfortUsername: "",
  folderfortPassword: "",
  filenUrl: "",
  filenUsername: "",
  filenPassword: "",
  s3Endpoint: "",
  s3Region: "us-east-1",
  s3Bucket: "",
  s3AccessKey: "",
  s3SecretKey: "",
  azureSasUrl: "",
  dropboxAppKey: "",
  dropboxRefreshToken: "",
  dropboxAccessToken: "",
  dropboxAccessTokenExpiresAt: 0,
  oneDriveClientId: "",
  oneDriveRefreshToken: "",
  oneDriveAccessToken: "",
  oneDriveAccessTokenExpiresAt: 0,
  oneDriveFullAccess: false,
  yandexDiskToken: "",
  yandexDiskClientId: "",
  pcloudToken: "",
  pcloudRegion: "us",
  webdisUrl: "",
  webdisUsername: "",
  webdisPassword: "",
  githubRepository: "",
  githubBranch: "",
  githubToken: "",
  githubSyncMode: "api",
  boxClientId: "",
  boxClientSecret: "",
  boxRedirectUri: "http://localhost:53682/callback",
  boxAccessToken: "",
  boxRefreshToken: "",
  boxAccessTokenExpiresAt: 0,
  googleClientId: "",
  googleClientSecret: "",
  googleRefreshToken: "",
  googleAccessToken: "",
  googleAccessTokenExpiresAt: 0,
  autoSync: true,
  syncOnSave: true,
  noteEditIdleSeconds: 3,
  showStorageUsage: false,
  distributeFiles: false,
  distributionMembers: "",
  autoProviderFailover: false,
  scheduledSync: false,
  scheduledSyncMinutes: 30,
  backupIntervalDays: 0,
  backupBeforeLargeSync: false,
  lastScheduledBackupAt: 0,
  maxFileSizeMb: 0,
  ignorePatterns: "",
  includeUnderscorePaths: false,
  syncConfigFolder: false,
  syncBookmarks: false,
  syncPlugins: false,
  excludedPluginIds: "",
  conflictAction: "keep-newer",
  deviceId: "",
  encryptionPassword: "",
  encryptionMethod: "aes-gcm",
  encryptionMethodTarget: "aes-gcm",
  encryptionMigrationPending: false,
  encryptedFolderNameLimit: 0,
  syncDeletions: true,
  confirmMassDeletions: false,
  deletionConfirmationThreshold: 10,
  syncDeleteLocation: "obsidian",
  syncConcurrency: 5,
  syncRecoveryPending: false,
  ribbonAction: "sync",
  logText: "",
  baseline: {}
};

// src/named-webdav.ts
function isNamedWebDavProvider(kind) {
  return NAMED_WEBDAV_PROVIDERS.some((provider) => provider === kind);
}
var NAMED_WEBDAV_SETUP = {
  koofr: {
    name: "Koofr",
    defaultUrl: "https://app.koofr.net/dav/Koofr",
    instructions: "Open Account settings \u2192 Preferences \u2192 Password and generate an application password. Enter your Koofr email and the generated password.",
    links: [
      { label: "Open Koofr", url: "https://app.koofr.net/" },
      { label: "Koofr WebDAV guide", url: "https://koofr.eu/help/koofr_with_webdav/how-do-i-connect-a-service-to-koofr-through-webdav/" }
    ]
  },
  kdrive: {
    name: "kDrive",
    placeholder: "https://123456.connect.kdrive.infomaniak.com",
    instructions: "Find the numeric kDrive ID in the drive address and replace 123456 in the example URL. Enter your Infomaniak email and create an application password. Your plan must include WebDAV.",
    links: [
      { label: "Open kDrive", url: "https://ksuite.infomaniak.com/" },
      { label: "kDrive WebDAV guide", url: "https://www.infomaniak.com/en/support/faq/2409/kdrive-connect-via-the-webdav-protocol-to-access-files-remotely" }
    ]
  },
  opendrive: {
    name: "OpenDrive",
    defaultUrl: "https://webdav.opendrive.com",
    instructions: "Use the username and password of an OpenDrive account with WebDAV access.",
    links: [{ label: "OpenDrive WebDAV guide", url: "https://www.opendrive.com/webdav" }]
  },
  folderfort: {
    name: "Folder Fort",
    placeholder: "https://connect.<region>.folderfort.com/",
    instructions: "Enable FF Connect for your storage account. Copy the assigned HTTPS WebDAV address, then enter your account email and API token.",
    links: [{ label: "Enable and configure FF Connect", url: "https://www.folderfort.com/ff-connect-beta/" }]
  },
  filen: {
    name: "Filen (local WebDAV)",
    placeholder: "http://127.0.0.1:1900",
    instructions: "Start the WebDAV server in the Filen desktop app or CLI, bound to localhost. Enter its address and the WebDAV credentials you set in Filen. For access from another device, you need an independently configured HTTPS gateway.",
    links: [
      { label: "Filen desktop WebDAV guide", url: "https://docs.filen.io/docs/desktop/webdav/" },
      { label: "Filen CLI WebDAV guide", url: "https://docs.filen.io/docs/cli-rs/managed-rclone/" }
    ]
  }
};

// src/providers.ts
function loadDesktopHttp() {
  return require("http");
}
function singleSignIn(connect, reopen) {
  let pending;
  const start = (...args2) => {
    pending ?? (pending = connect(...args2).finally(() => {
      pending = void 0;
    }));
    return pending;
  };
  return Object.assign(start, {
    resume(notify = (message) => {
      new import_obsidian2.Notice(message);
    }) {
      if (!pending) return false;
      reopen?.(notify);
      return true;
    }
  });
}
var DRIVE_API = "https://www.googleapis.com/drive/v3";
var DRIVE_UPLOAD_API = "https://www.googleapis.com/upload/drive/v3";
var DRIVE_FOLDER_MIME = "application/vnd.google-apps.folder";
var encoder = new TextEncoder();
function toArrayBuffer(bytes) {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}
function cleanPath(path) {
  const parts = path.replace(/\\/g, "/").split("/").filter(Boolean);
  if (parts.some((part) => part === "." || part === "..")) {
    throw new Error(`Invalid cloud path: ${path}`);
  }
  return parts.join("/");
}
function encodePath(path) {
  return cleanPath(path).split("/").map(encodeURIComponent).join("/");
}
function assertSuccess(status, message, details) {
  if (status < 200 || status >= 300) {
    checkStorageCapacity(status, details);
    throw new Error(`${message} (HTTP ${status})`);
  }
}
function encodeBasicAuth(username, password) {
  const bytes = encoder.encode(`${username}:${password}`);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return `Basic ${btoa(binary)}`;
}
function findDescendant(element2, localName) {
  for (const child of Array.from(element2.getElementsByTagName("*"))) {
    if (child.localName === localName) {
      return child;
    }
  }
  return null;
}
var WebDavProvider = class {
  constructor(settings) {
    this.folders = /* @__PURE__ */ new Map();
    this.folderCreation = Promise.resolve();
    if (!settings.webdavUrl.trim()) {
      throw new Error("Enter a WebDAV server URL in plugin settings.");
    }
    this.baseUrl = new URL(settings.webdavUrl);
    if (this.baseUrl.protocol !== "https:" && !(this.baseUrl.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(this.baseUrl.hostname))) {
      throw new Error("WebDAV must use HTTPS (HTTP is allowed only on localhost).");
    }
    if (this.baseUrl.username || this.baseUrl.password || this.baseUrl.hash) {
      throw new Error("Put WebDAV credentials in their own settings fields, not in the URL.");
    }
    this.baseUrl.pathname = `${this.baseUrl.pathname.replace(/\/+$/, "")}/`;
    this.rootPath = cleanPath(settings.remoteFolder);
    this.rootUrl = new URL(
      `${this.rootPath ? `${encodePath(this.rootPath)}/` : ""}`,
      this.baseUrl
    );
    this.headers = {};
    if (settings.webdavUsername || settings.webdavPassword) {
      this.headers.Authorization = encodeBasicAuth(
        settings.webdavUsername,
        settings.webdavPassword
      );
    }
  }
  url(path) {
    const encoded = encodePath(path);
    return new URL(encoded, this.rootUrl).toString();
  }
  async request(url, method, body, headers = {}) {
    return (0, import_obsidian2.requestUrl)({
      url,
      method,
      body,
      headers: { ...this.headers, ...headers },
      throw: false
    });
  }
  async requestWrite(url, method, body, headers) {
    let response = await this.request(url, method, body, headers);
    for (const delay of [300, 600, 1200, 2400]) {
      if (response.status !== 423) break;
      await new Promise((resolve) => setTimeout(resolve, delay));
      response = await this.request(url, method, body, headers);
    }
    return response;
  }
  ensureCollection(url, path) {
    const existing = this.folders.get(url);
    if (existing) return existing;
    const creation = this.folderCreation.then(async () => {
      const response = await this.requestWrite(url, "MKCOL");
      if (response.status !== 405 && response.status !== 301) {
        assertSuccess(response.status, `Could not create WebDAV folder "${path}"`, response.status >= 400 ? response.text : void 0);
      }
    });
    this.folders.set(url, creation);
    this.folderCreation = creation.catch(() => {
      this.folders.delete(url);
    });
    return creation;
  }
  async ensureFolder(path) {
    let current = "";
    for (const part of cleanPath(path).split("/").filter(Boolean)) {
      current = current ? `${current}/${part}` : part;
      await this.ensureCollection(`${this.url(current)}/`, current);
    }
  }
  async ensureRootFolder() {
    let current = this.baseUrl.pathname;
    for (const segment of this.rootPath.split("/").filter(Boolean)) {
      current = `${current.replace(/\/+$/, "")}/${encodeURIComponent(segment)}`;
      await this.ensureCollection(new URL(`${current}/`, this.baseUrl).toString(), segment);
    }
  }
  async storageQuota() {
    const url = new URL(this.rootUrl);
    const basePath = this.baseUrl.pathname;
    while (true) {
      const response = await this.request(
        url.toString(),
        "PROPFIND",
        '<d:propfind xmlns:d="DAV:"><d:prop><d:quota-available-bytes/><d:quota-used-bytes/></d:prop></d:propfind>',
        { Depth: "0", "Content-Type": "application/xml; charset=utf-8" }
      );
      if (response.status === 200 || response.status === 207) {
        const xml = new DOMParser().parseFromString(response.text, "application/xml");
        if (xml.getElementsByTagName("parsererror").length > 0) {
          throw new Error("The WebDAV server returned invalid quota XML.");
        }
        let remaining;
        let used;
        for (const propstat of Array.from(xml.getElementsByTagNameNS("DAV:", "propstat"))) {
          if (!/\s200(?:\s|$)/.test(findDescendant(propstat, "status")?.textContent ?? "")) continue;
          remaining ?? (remaining = storageBytes(findDescendant(propstat, "quota-available-bytes")?.textContent));
          used ?? (used = storageBytes(findDescendant(propstat, "quota-used-bytes")?.textContent));
        }
        if (remaining !== void 0) return { remaining, total: used === void 0 ? void 0 : remaining + used };
      } else if (![403, 404, 405, 501].includes(response.status) || url.pathname === basePath) {
        assertSuccess(response.status, "Could not read the WebDAV quota");
      }
      if (url.pathname === basePath) return {};
      url.pathname = url.pathname.slice(0, url.pathname.lastIndexOf("/", url.pathname.length - 2) + 1);
    }
  }
  async list(createMissingFolder = true) {
    if (createMissingFolder) await this.ensureRootFolder();
    const entries = [];
    const folders = [""];
    const visited = /* @__PURE__ */ new Set();
    while (folders.length > 0) {
      const folder = folders.shift();
      if (visited.has(folder)) {
        continue;
      }
      visited.add(folder);
      const response = await this.request(
        `${this.url(folder)}${folder ? "/" : ""}`,
        "PROPFIND",
        `<?xml version="1.0" encoding="utf-8" ?><d:propfind xmlns:d="DAV:"><d:prop><d:resourcetype/><d:getlastmodified/><d:getcontentlength/></d:prop></d:propfind>`,
        { Depth: "1", "Content-Type": "application/xml; charset=utf-8" }
      );
      if (!createMissingFolder && !folder && this.rootPath && response.status === 404) return [];
      if (response.status !== 207 && response.status !== 200) {
        assertSuccess(response.status, "Could not list WebDAV folder", response.status >= 400 ? response.text : void 0);
      }
      const document2 = new DOMParser().parseFromString(response.text, "application/xml");
      if (document2.getElementsByTagName("parsererror").length > 0) {
        throw new Error("The WebDAV server returned invalid XML.");
      }
      const responses = Array.from(document2.getElementsByTagName("*")).filter(
        (element2) => element2.localName === "response"
      );
      const currentUrl = new URL(`${this.url(folder)}${folder ? "/" : ""}`);
      for (const item of responses) {
        const href = findDescendant(item, "href")?.textContent;
        if (!href) {
          continue;
        }
        const itemUrl = new URL(href, this.baseUrl);
        if (itemUrl.origin !== this.baseUrl.origin) {
          continue;
        }
        const currentPath = decodeURIComponent(itemUrl.pathname).replace(/\/+$/, "");
        const parentPath = decodeURIComponent(currentUrl.pathname).replace(/\/+$/, "");
        if (currentPath === parentPath) {
          continue;
        }
        const rootPrefix = decodeURIComponent(this.rootUrl.pathname).replace(/\/+$/, "");
        if (!currentPath.startsWith(`${rootPrefix}/`)) {
          continue;
        }
        const relative = currentPath.slice(rootPrefix.length + 1);
        const path = cleanPath(relative);
        if (!path || path.includes("/../")) {
          continue;
        }
        const prop = findDescendant(item, "prop");
        const isFolder = !!prop && Array.from(prop.getElementsByTagName("*")).some(
          (element2) => element2.localName === "collection"
        );
        const modified = findDescendant(item, "getlastmodified")?.textContent;
        const size2 = findDescendant(item, "getcontentlength")?.textContent;
        if (isFolder) {
          folders.push(path);
        } else {
          entries.push({
            path,
            mtime: modified ? Date.parse(modified) || 0 : 0,
            size: size2 ? Number.parseInt(size2, 10) || 0 : 0,
            isFolder: false
          });
        }
      }
    }
    return entries;
  }
  async read(path) {
    const response = await this.request(this.url(path), "GET");
    assertSuccess(response.status, `Could not download "${path}" from WebDAV`, response.status >= 400 ? response.text : void 0);
    return response.arrayBuffer;
  }
  async write(path, data) {
    const clean = cleanPath(path);
    const parent = clean.split("/").slice(0, -1).join("/");
    if (parent) {
      await this.ensureFolder(parent);
    }
    const response = await this.requestWrite(this.url(clean), "PUT", data, {
      "Content-Type": "application/octet-stream"
    });
    assertSuccess(response.status, `Could not upload "${path}" to WebDAV`, response.status >= 400 ? response.text : void 0);
  }
  async delete(path) {
    const response = await this.requestWrite(this.url(path), "DELETE");
    if (response.status !== 404) assertSuccess(response.status, `Could not delete "${path}" from WebDAV`, response.status >= 400 ? response.text : void 0);
  }
};
function escapeDriveQuery(value) {
  return value.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}
function concatenate(parts) {
  const length2 = parts.reduce((total, part) => total + part.byteLength, 0);
  const result = new Uint8Array(length2);
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.byteLength;
  }
  return result.buffer;
}
var GoogleDriveProvider = class {
  constructor(settings) {
    this.folderIds = /* @__PURE__ */ new Map();
    this.rootFolderId = "";
    this.settings = settings;
    if (!settings.googleClientId.trim()) {
      throw new Error("Enter a Google OAuth desktop client ID in plugin settings.");
    }
    if (!settings.googleRefreshToken) {
      throw new Error("Connect a Google account in plugin settings first.");
    }
  }
  async accessToken() {
    if (this.settings.googleAccessToken && Date.now() < this.settings.googleAccessTokenExpiresAt - 6e4) {
      return this.settings.googleAccessToken;
    }
    const response = await (0, import_obsidian2.requestUrl)({
      url: "https://oauth2.googleapis.com/token",
      method: "POST",
      contentType: "application/x-www-form-urlencoded",
      body: new URLSearchParams({
        client_id: this.settings.googleClientId,
        ...this.settings.googleClientSecret.trim() ? { client_secret: this.settings.googleClientSecret.trim() } : {},
        grant_type: "refresh_token",
        refresh_token: this.settings.googleRefreshToken
      }).toString(),
      throw: false
    });
    const tokens = response.json;
    if (response.status < 200 || response.status >= 300 || !tokens.access_token) {
      throw new Error(
        `Google token refresh failed: ${tokens.error_description || tokens.error || response.status}`
      );
    }
    this.settings.googleAccessToken = tokens.access_token;
    this.settings.googleAccessTokenExpiresAt = Date.now() + (tokens.expires_in ?? 3600) * 1e3;
    return tokens.access_token;
  }
  async api(url, method = "GET", body, contentType) {
    const token = await this.accessToken();
    const response = await (0, import_obsidian2.requestUrl)({
      url,
      method,
      body,
      headers: { Authorization: `Bearer ${token}` },
      contentType,
      throw: false
    });
    if (response.status < 200 || response.status >= 300) {
      checkStorageCapacity(response.status, response.text);
      const detail = response.text.slice(0, 300);
      throw new Error(`Google Drive request failed (HTTP ${response.status}): ${detail}`);
    }
    return response;
  }
  async filesInFolder(parentId, name) {
    const clauses = [`'${escapeDriveQuery(parentId)}' in parents`, "trashed = false"];
    if (name !== void 0) {
      clauses.push(`name = '${escapeDriveQuery(name)}'`);
    }
    const found = [];
    let pageToken = "";
    do {
      const params2 = new URLSearchParams({
        q: clauses.join(" and "),
        pageSize: "1000",
        fields: "nextPageToken,files(id,name,mimeType,modifiedTime,size)",
        spaces: "drive"
      });
      if (pageToken) {
        params2.set("pageToken", pageToken);
      }
      const response = await this.api(`${DRIVE_API}/files?${params2.toString()}`);
      const page = response.json;
      found.push(...page.files ?? []);
      pageToken = page.nextPageToken ?? "";
    } while (pageToken);
    return found;
  }
  async findOrCreateFolder(parentId, name, create7 = true) {
    const existing = (await this.filesInFolder(parentId, name)).filter(
      (file) => file.mimeType === DRIVE_FOLDER_MIME
    );
    if (existing.length > 1) {
      throw new Error(`Google Drive contains multiple folders named "${name}".`);
    }
    if (existing.length === 1) {
      return existing[0].id;
    }
    if (!create7) return void 0;
    const response = await this.api(
      `${DRIVE_API}/files`,
      "POST",
      JSON.stringify({ name, mimeType: DRIVE_FOLDER_MIME, parents: [parentId] }),
      "application/json"
    );
    return response.json.id;
  }
  async ensureRootFolder(create7 = true) {
    if (this.rootFolderId) {
      return this.rootFolderId;
    }
    let parentId = "root";
    let path = "";
    for (const segment of cleanPath(this.settings.remoteFolder).split("/").filter(Boolean)) {
      path = path ? `${path}/${segment}` : segment;
      const folderId = await this.findOrCreateFolder(parentId, segment, create7);
      if (!folderId) return void 0;
      parentId = folderId;
      this.folderIds.set(path, parentId);
    }
    this.rootFolderId = parentId;
    return parentId;
  }
  async storageQuota() {
    const response = await this.api(`${DRIVE_API}/about?fields=storageQuota`);
    const { storageQuota } = response.json;
    return quotaFromUsage(storageQuota?.limit, storageQuota?.usage);
  }
  async list(createMissingFolder = true) {
    const rootId = await this.ensureRootFolder(createMissingFolder);
    if (!rootId) return [];
    const entries = [];
    const queue = [{ id: rootId, path: "" }];
    while (queue.length) {
      const folder = queue.shift();
      const children = await this.filesInFolder(folder.id);
      const pathsSeen = /* @__PURE__ */ new Set();
      for (const child of children) {
        const path = cleanPath(folder.path ? `${folder.path}/${child.name}` : child.name);
        if (pathsSeen.has(path)) {
          throw new Error(`Google Drive contains duplicate items at "${path}".`);
        }
        pathsSeen.add(path);
        if (child.mimeType === DRIVE_FOLDER_MIME) {
          this.folderIds.set(path, child.id);
          queue.push({ id: child.id, path });
        } else {
          if (child.mimeType.startsWith("application/vnd.google-apps.")) {
            throw new Error(
              `Google Drive item "${path}" is a native Google document or shortcut, which cannot be synchronized as a regular file.`
            );
          }
          entries.push({
            path,
            mtime: child.modifiedTime ? Date.parse(child.modifiedTime) || 0 : 0,
            size: Number.parseInt(child.size ?? "0", 10) || 0,
            isFolder: false
          });
        }
      }
    }
    return entries;
  }
  async read(path) {
    const file = (await this.findItem(path)).file;
    if (!file) {
      throw new Error(`Google Drive file not found: ${path}`);
    }
    const response = await this.api(`${DRIVE_API}/files/${encodeURIComponent(file.id)}?alt=media`);
    return response.arrayBuffer;
  }
  async findItem(path) {
    const clean = cleanPath(path);
    const parts = clean.split("/");
    let parentId = await this.ensureRootFolder();
    for (const [index, part] of parts.slice(0, -1).entries()) {
      const childPath = parts.slice(0, index + 1).join("/");
      const cachedId = this.folderIds.get(childPath);
      if (cachedId) {
        parentId = cachedId;
      } else {
        const folders = (await this.filesInFolder(parentId, part)).filter(
          (file) => file.mimeType === DRIVE_FOLDER_MIME
        );
        if (folders.length === 0) return { file: void 0, parentId };
        if (folders.length > 1) throw new Error(`Google Drive contains multiple folders named "${part}".`);
        parentId = folders[0].id;
        this.folderIds.set(childPath, parentId);
      }
    }
    const matches = (await this.filesInFolder(parentId, parts[parts.length - 1])).filter(
      (file) => file.mimeType !== DRIVE_FOLDER_MIME
    );
    if (matches.length > 1) {
      throw new Error(`Google Drive contains multiple files named "${clean}".`);
    }
    return { file: matches[0], parentId };
  }
  async write(path, data, mtime) {
    const clean = cleanPath(path);
    const parts = clean.split("/");
    let parentId = await this.ensureRootFolder();
    let parentPath = "";
    for (const segment of parts.slice(0, -1)) {
      parentPath = parentPath ? `${parentPath}/${segment}` : segment;
      let id2 = this.folderIds.get(parentPath);
      if (!id2) {
        id2 = await this.findOrCreateFolder(parentId, segment);
        this.folderIds.set(parentPath, id2);
      }
      parentId = id2;
    }
    const existing = (await this.filesInFolder(parentId, parts[parts.length - 1])).filter(
      (file) => file.mimeType !== DRIVE_FOLDER_MIME
    );
    if (existing.length > 1) {
      throw new Error(`Google Drive contains multiple files named "${clean}".`);
    }
    const boundary = `my-cloud-sync-${crypto.randomUUID()}`;
    const metadata = JSON.stringify({
      name: parts[parts.length - 1],
      ...existing.length ? {} : { parents: [parentId] },
      modifiedTime: new Date(mtime).toISOString()
    });
    const prefix = encoder.encode(
      `--${boundary}\r
Content-Type: application/json; charset=UTF-8\r
\r
${metadata}\r
--${boundary}\r
Content-Type: application/octet-stream\r
\r
`
    );
    const suffix = encoder.encode(`\r
--${boundary}--`);
    const method = existing.length ? "PATCH" : "POST";
    const url = existing.length ? `${DRIVE_UPLOAD_API}/files/${encodeURIComponent(existing[0].id)}?uploadType=multipart` : `${DRIVE_UPLOAD_API}/files?uploadType=multipart`;
    await this.api(url, method, concatenate([prefix, new Uint8Array(data), suffix]), `multipart/related; boundary=${boundary}`);
  }
  async delete(path) {
    const { file } = await this.findItem(path);
    if (file) await this.api(`${DRIVE_API}/files/${encodeURIComponent(file.id)}`, "DELETE");
  }
};
var S3Provider = class {
  constructor(settings) {
    if (!settings.s3Bucket.trim() || !settings.s3AccessKey.trim() || !settings.s3SecretKey) {
      throw new Error("Enter the S3 bucket, access key, and secret key in plugin settings.");
    }
    if (settings.s3Endpoint.trim()) {
      const endpoint = new URL(settings.s3Endpoint);
      if (endpoint.protocol !== "https:" && !(endpoint.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname))) {
        throw new Error("S3 endpoint must use HTTPS (HTTP is allowed only on localhost).");
      }
      if (endpoint.username || endpoint.password || endpoint.search || endpoint.hash) throw new Error("S3 endpoint must not contain credentials, query parameters, or a fragment.");
    }
    this.bucket = settings.s3Bucket.trim();
    this.prefix = cleanPath(settings.remoteFolder);
    this.region = settings.s3Region.trim() || "us-east-1";
    this.endpoint = settings.s3Endpoint.trim() ? new URL(settings.s3Endpoint) : void 0;
    this.accessKey = settings.s3AccessKey.trim();
    this.secretKey = settings.s3SecretKey;
  }
  key(path) {
    const relative = cleanPath(path);
    return [this.prefix, relative].filter(Boolean).join("/");
  }
  async signedRequest(method, key = "", query = {}, body) {
    const url = this.endpoint ? new URL(this.endpoint.toString()) : new URL(`https://${this.bucket}.s3.${this.region}.amazonaws.com`);
    const basePath = url.pathname.replace(/\/+$/, "");
    const pathStyle = !!this.endpoint || this.bucket.includes(".");
    if (!this.endpoint && pathStyle) url.hostname = `s3.${this.region}.amazonaws.com`;
    const objectPath = [pathStyle ? this.bucket : "", key].filter(Boolean).join("/");
    url.pathname = `${basePath}${objectPath ? `/${objectPath.split("/").map(awsEncode).join("/")}` : "/"}`;
    const queryParts = Object.entries(query).sort(([a], [b]) => a.localeCompare(b)).map(([name, value]) => `${awsEncode(name)}=${awsEncode(value)}`);
    url.search = queryParts.join("&");
    const timestamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[:-]|\.\d{3}/g, "");
    const day = timestamp.slice(0, 8);
    const payload = body ? new Uint8Array(body) : new Uint8Array();
    const payloadHash = await sha256Hex(payload);
    const headers = {
      "x-amz-date": timestamp,
      "x-amz-content-sha256": payloadHash
    };
    const signedHeaders = "host;x-amz-content-sha256;x-amz-date";
    const canonicalHeaders = `host:${url.host.toLowerCase()}
x-amz-content-sha256:${payloadHash}
x-amz-date:${timestamp}
`;
    const canonicalRequest = [method, url.pathname, url.search.slice(1), canonicalHeaders, signedHeaders, payloadHash].join("\n");
    const scope = `${day}/${this.region}/s3/aws4_request`;
    const stringToSign = `AWS4-HMAC-SHA256
${timestamp}
${scope}
${await sha256Hex(encoder.encode(canonicalRequest))}`;
    const dateKey = await hmacSha256(encoder.encode(`AWS4${this.secretKey}`), day);
    const regionKey = await hmacSha256(dateKey, this.region);
    const serviceKey = await hmacSha256(regionKey, "s3");
    const signingKey = await hmacSha256(serviceKey, "aws4_request");
    const signature2 = toHex(new Uint8Array(await hmacSha256(signingKey, stringToSign)));
    headers.Authorization = `AWS4-HMAC-SHA256 Credential=${this.accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature2}`;
    if (method === "PUT") headers["Content-Type"] = "application/octet-stream";
    const response = await (0, import_obsidian2.requestUrl)({ url: url.toString(), method, headers, body, throw: false });
    return response;
  }
  async list() {
    const result = [];
    let token;
    const prefix = this.prefix ? `${this.prefix}/` : "";
    do {
      const query = { "list-type": "2", prefix };
      if (token) query["continuation-token"] = token;
      const page = await this.signedRequest("GET", "", query);
      assertSuccess(page.status, "Could not list S3 bucket", page.status >= 400 ? page.text : void 0);
      const document2 = new DOMParser().parseFromString(page.text, "application/xml");
      if (document2.getElementsByTagName("parsererror").length) throw new Error("S3 returned invalid listing XML.");
      for (const item of Array.from(document2.getElementsByTagName("Contents"))) {
        const key = findDescendant(item, "Key")?.textContent ?? "";
        if (!key || key.endsWith("/")) continue;
        const path = this.prefix ? key.slice(prefix.length) : key;
        if (!path || path.startsWith("/") || path.split("/").some((part) => part === ".." || part === ".")) continue;
        const modified = findDescendant(item, "LastModified")?.textContent;
        const size2 = findDescendant(item, "Size")?.textContent;
        result.push({ path, mtime: modified ? Date.parse(modified) || 0 : 0, size: size2 ? Number.parseInt(size2, 10) || 0 : 0, isFolder: false });
      }
      const truncated = findDescendant(document2.documentElement, "IsTruncated")?.textContent === "true";
      token = truncated ? findDescendant(document2.documentElement, "NextContinuationToken")?.textContent ?? void 0 : void 0;
    } while (token);
    return result;
  }
  async read(path) {
    const response = await this.signedRequest("GET", this.key(path));
    assertSuccess(response.status, `Could not download S3 object "${path}"`, response.status >= 400 ? response.text : void 0);
    return response.arrayBuffer;
  }
  async write(path, data) {
    const response = await this.signedRequest("PUT", this.key(path), {}, data);
    assertSuccess(response.status, `Could not upload S3 object "${path}"`, response.status >= 400 ? response.text : void 0);
  }
  async delete(path) {
    const response = await this.signedRequest("DELETE", this.key(path));
    if (response.status !== 404) assertSuccess(response.status, `Could not delete S3 object "${path}"`, response.status >= 400 ? response.text : void 0);
  }
};
function awsEncode(value) {
  return encodeURIComponent(value).replace(/[!'()*]/g, (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`);
}
function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
async function sha256Hex(value) {
  return toHex(new Uint8Array(await crypto.subtle.digest("SHA-256", value)));
}
async function hmacSha256(keyBytes, value) {
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return crypto.subtle.sign("HMAC", key, encoder.encode(value));
}
var AzureBlobProvider = class {
  constructor(settings) {
    if (!settings.azureSasUrl.trim()) throw new Error("Enter an Azure Blob container SAS URL.");
    this.containerUrl = new URL(settings.azureSasUrl.trim());
    if (this.containerUrl.protocol !== "https:") throw new Error("Azure Blob requires an HTTPS SAS URL.");
    if (this.containerUrl.username || this.containerUrl.password || this.containerUrl.hash) throw new Error("Azure SAS URL must not contain embedded credentials or a fragment.");
    if (!this.containerUrl.searchParams.has("sig")) throw new Error("The Azure URL must include a container SAS token with a sig parameter.");
    this.prefix = cleanPath(settings.remoteFolder);
  }
  url(path, query, includePrefix = true) {
    const key = [includePrefix ? this.prefix : "", cleanPath(path)].filter(Boolean).join("/");
    const base = new URL(this.containerUrl.toString());
    base.pathname = `${base.pathname.replace(/\/+$/, "")}/${key.split("/").map(encodeURIComponent).join("/")}`;
    for (const [name, value] of Object.entries(query ?? {})) base.searchParams.set(name, value);
    return base.toString();
  }
  async request(url, method, body, headers = {}) {
    return (0, import_obsidian2.requestUrl)({ url, method, body, headers, throw: false });
  }
  async list() {
    const entries = [];
    let marker = "";
    const prefix = [this.prefix, ""].filter(Boolean).join("/");
    do {
      const query = { restype: "container", comp: "list", prefix: prefix ? `${prefix}/` : "" };
      if (marker) query.marker = marker;
      const response = await this.request(this.url("", query, false), "GET", void 0, { "x-ms-version": "2023-11-03" });
      assertSuccess(response.status, "Could not list Azure Blob container", response.status >= 400 ? response.text : void 0);
      const document2 = new DOMParser().parseFromString(response.text, "application/xml");
      if (document2.getElementsByTagName("parsererror").length) throw new Error("Azure returned invalid blob listing XML.");
      for (const blob of Array.from(document2.getElementsByTagName("Blob"))) {
        const name = blob.getElementsByTagName("Name")[0]?.textContent ?? "";
        if (!name.startsWith(prefix ? `${prefix}/` : "")) continue;
        const path = this.prefix ? name.slice(this.prefix.length + 1) : name;
        if (!path || path.split("/").some((part) => part === "." || part === "..")) continue;
        const properties = blob.getElementsByTagName("Properties")[0];
        const modified = properties?.getElementsByTagName("Last-Modified")[0]?.textContent;
        const size2 = properties?.getElementsByTagName("Content-Length")[0]?.textContent;
        entries.push({ path, mtime: modified ? Date.parse(modified) || 0 : 0, size: size2 ? Number.parseInt(size2, 10) || 0 : 0, isFolder: false });
      }
      marker = document2.getElementsByTagName("NextMarker")[0]?.textContent ?? "";
    } while (marker);
    return entries;
  }
  async read(path) {
    const response = await this.request(this.url(path), "GET", void 0, { "x-ms-version": "2023-11-03" });
    assertSuccess(response.status, `Could not download Azure blob "${path}"`, response.status >= 400 ? response.text : void 0);
    return response.arrayBuffer;
  }
  async write(path, data) {
    const response = await this.request(this.url(path), "PUT", data, {
      "x-ms-version": "2023-11-03",
      "x-ms-blob-type": "BlockBlob",
      "Content-Type": "application/octet-stream"
    });
    assertSuccess(response.status, `Could not upload Azure blob "${path}"`, response.status >= 400 ? response.text : void 0);
  }
  async delete(path) {
    const response = await this.request(this.url(path), "DELETE", void 0, { "x-ms-version": "2023-11-03" });
    if (response.status !== 404) assertSuccess(response.status, `Could not delete Azure blob "${path}"`, response.status >= 400 ? response.text : void 0);
  }
};
var DROPBOX_SCOPES = ["account_info.read", "files.metadata.read", "files.content.read", "files.content.write"];
function dropboxPermissionError(scopes) {
  return new Error(`Dropbox requires ${scopes}. Enable the permission in Dropbox App Console \u2192 Permissions, save it, then choose Reconnect Dropbox in OCloudSync.`);
}
function verifyDropboxScopes(scope) {
  if (typeof scope !== "string") return;
  const granted = new Set(scope.split(/\s+/));
  const missing = DROPBOX_SCOPES.filter((required) => !granted.has(required));
  if (missing.length) throw dropboxPermissionError(missing.join(", "));
}
var DropboxProvider = class {
  constructor(settings) {
    this.knownFolders = /* @__PURE__ */ new Set();
    this.writeQueue = Promise.resolve();
    if (!settings.dropboxAppKey.trim() || !settings.dropboxRefreshToken) {
      throw new Error("Set the Dropbox app key and connect your account in plugin settings.");
    }
    this.settings = settings;
    this.root = cleanPath(settings.remoteFolder);
  }
  serializeWrite(operation) {
    const next = this.writeQueue.then(operation);
    this.writeQueue = next.catch(() => {
    });
    return next;
  }
  async accessToken() {
    if (this.settings.dropboxAccessToken && Date.now() < this.settings.dropboxAccessTokenExpiresAt - 6e4) return this.settings.dropboxAccessToken;
    const response = await (0, import_obsidian2.requestUrl)({
      url: "https://api.dropbox.com/oauth2/token",
      method: "POST",
      contentType: "application/x-www-form-urlencoded",
      body: new URLSearchParams({
        client_id: this.settings.dropboxAppKey.trim(),
        grant_type: "refresh_token",
        refresh_token: this.settings.dropboxRefreshToken
      }).toString(),
      throw: false
    });
    const data = response.json;
    if (response.status < 200 || response.status >= 300 || !data.access_token) throw new Error(`Dropbox token refresh failed: ${data.error_description ?? response.status}`);
    verifyDropboxScopes(data.scope);
    this.settings.dropboxAccessToken = data.access_token;
    this.settings.dropboxAccessTokenExpiresAt = Date.now() + (data.expires_in ?? 14400) * 1e3;
    return data.access_token;
  }
  async api(endpoint, arg, body, contentEndpoint = false, allowConflict = false) {
    const token = await this.accessToken();
    const send = () => (0, import_obsidian2.requestUrl)({
      url: `${contentEndpoint ? "https://content.dropboxapi.com" : "https://api.dropboxapi.com"}/2/${endpoint}`,
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        ...contentEndpoint ? { "Dropbox-API-Arg": JSON.stringify(arg) } : {}
      },
      contentType: contentEndpoint ? body ? "application/octet-stream" : void 0 : "application/json",
      body: contentEndpoint ? body : JSON.stringify(arg),
      throw: false
    });
    let response = await send();
    for (let attempt = 0; response.status === 429 && attempt < 4; attempt++) {
      const header = Object.entries(response.headers ?? {}).find(([name]) => name.toLowerCase() === "retry-after")?.[1];
      let reportedSeconds = 0;
      try {
        const { error } = JSON.parse(response.text);
        reportedSeconds = Number(error?.retry_after) || 0;
      } catch {
      }
      const delay = Math.max(Number(header) * 1e3 || 0, reportedSeconds * 1e3, 500 * 2 ** attempt);
      if (delay > 6e4) break;
      await new Promise((resolve) => setTimeout(resolve, delay));
      response = await send();
    }
    if ([400, 401, 403].includes(response.status) && /missing_scope|required scope|not have the required scope/i.test(response.text)) {
      const scopes = DROPBOX_SCOPES.filter((scope) => response.text.includes(scope));
      throw dropboxPermissionError(scopes.length ? scopes.join(", ") : DROPBOX_SCOPES.join(", "));
    }
    if (response.status >= 400) checkStorageCapacity(response.status, response.text);
    if (allowConflict && response.status === 409) return response;
    if (response.status < 200 || response.status >= 300) throw new Error(`Dropbox ${endpoint} failed (HTTP ${response.status}): ${response.text.slice(0, 250)}`);
    return response;
  }
  path(path) {
    return `/${[this.root, cleanPath(path)].filter(Boolean).join("/")}`;
  }
  async ensureFolder(path) {
    let current = "";
    for (const segment of cleanPath(path).split("/").filter(Boolean)) {
      current = current ? `${current}/${segment}` : segment;
      if (this.knownFolders.has(current.toLowerCase())) continue;
      const response = await this.api("files/create_folder_v2", { path: `/${current}`, autorename: false }, void 0, false, true);
      if (response.status === 409 && !/path\/conflict\/folder(?:\/|$)/.test(response.text)) {
        throw new Error(`Dropbox could not create folder "/${current}": ${response.text.slice(0, 250)}`);
      }
      this.knownFolders.add(current.toLowerCase());
    }
  }
  async storageQuota() {
    const response = await this.api("users/get_space_usage", null);
    const { used, allocation } = response.json;
    if (allocation?.[".tag"] === "individual") return quotaFromUsage((allocation.individual ?? allocation).allocated, used);
    if (allocation?.[".tag"] !== "team") return {};
    const team = allocation.team ?? allocation;
    const shared = quotaFromUsage(team.allocated, team.used);
    const cap = storageBytes(team.user_within_team_space_allocated);
    if (!cap) return shared;
    const member = quotaFromUsage(cap, used);
    return {
      total: Math.min(cap, shared.total ?? cap),
      remaining: member.remaining !== void 0 && shared.remaining !== void 0 ? Math.min(member.remaining, shared.remaining) : void 0
    };
  }
  async list(createMissingFolder = true) {
    if (createMissingFolder) await this.serializeWrite(() => this.ensureFolder(this.root));
    const entries = [];
    let page = await this.api("files/list_folder", { path: this.root ? `/${this.root}` : "", recursive: true, include_deleted: false }, void 0, false, !createMissingFolder);
    if (!createMissingFolder && page.status === 409) {
      const { error_summary } = page.json;
      if (this.root && /^path\/not_found(?:\/|$)/.test(error_summary ?? "")) return [];
      throw new Error("Could not read the Dropbox sync folder.");
    }
    let data = page.json;
    const addEntries = (items) => {
      for (const item of items) {
        if (!item.path_display) continue;
        if (item[".tag"] === "folder") this.knownFolders.add(cleanPath(item.path_display).toLowerCase());
        if (item[".tag"] !== "file") continue;
        const rootPrefix = this.root ? `/${this.root}/` : "/";
        if (!item.path_display.startsWith(rootPrefix)) continue;
        const path = item.path_display.slice(rootPrefix.length);
        entries.push({ path, mtime: item.client_modified ? Date.parse(item.client_modified) || 0 : 0, size: item.size ?? 0, isFolder: false });
      }
    };
    addEntries(data.entries ?? []);
    while (data.has_more && data.cursor) {
      page = await this.api("files/list_folder/continue", { cursor: data.cursor });
      data = page.json;
      addEntries(data.entries ?? []);
    }
    return entries;
  }
  async read(path) {
    return (await this.api("files/download", { path: this.path(path) }, void 0, true)).arrayBuffer;
  }
  async write(path, data, mtime) {
    await this.serializeWrite(async () => {
      const parent = cleanPath(path).split("/").slice(0, -1).join("/");
      await this.ensureFolder([this.root, parent].filter(Boolean).join("/"));
      await this.api("files/upload", {
        path: this.path(path),
        mode: "overwrite",
        autorename: false,
        mute: true,
        strict_conflict: true,
        client_modified: new Date(mtime).toISOString()
      }, data, true);
    });
  }
  async delete(path) {
    await this.serializeWrite(async () => {
      await this.api("files/delete_v2", { path: this.path(path) });
    });
  }
};
var AuthorizationCodeModal = class extends import_obsidian2.Modal {
  constructor(app, provider, finish, notify) {
    super(app);
    this.provider = provider;
    this.finish = finish;
    this.notify = notify;
    this.code = "";
    this.settled = false;
  }
  onOpen() {
    this.contentEl.createEl("h2", { text: `Connect ${this.provider}` });
    this.contentEl.createEl("p", { text: "Complete sign-in in the browser, copy the authorization code, then paste it here." });
    new import_obsidian2.Setting(this.contentEl).setName("Authorization code").addText((text2) => {
      text2.setPlaceholder("Paste code").onChange((value) => {
        this.code = value.trim();
      });
    });
    new import_obsidian2.Setting(this.contentEl).addButton((button) => button.setButtonText("Connect").setCta().onClick(() => {
      if (!this.code) {
        this.notify("Paste the authorization code first.");
        return;
      }
      this.settled = true;
      this.finish(this.code);
      this.close();
    }));
  }
  onClose() {
    this.contentEl.empty();
    if (!this.settled) this.finish("");
  }
};
function requestDropboxCode(app, authUrl, notify) {
  return new Promise((resolve) => {
    const modal = new AuthorizationCodeModal(app, "Dropbox", resolve, notify);
    modal.open();
    window.open(authUrl);
  });
}
var connectDropbox = singleSignIn(async (settings, app, notify = (message) => {
  new import_obsidian2.Notice(message);
}) => {
  if (!settings.dropboxAppKey.trim()) throw new Error("Enter a Dropbox app key before connecting.");
  const verifierBytes = crypto.getRandomValues(new Uint8Array(48));
  const verifier = btoa(String.fromCharCode(...verifierBytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const challengeBytes = await crypto.subtle.digest("SHA-256", encoder.encode(verifier));
  const challenge = btoa(String.fromCharCode(...new Uint8Array(challengeBytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const authUrl = new URL("https://www.dropbox.com/oauth2/authorize");
  authUrl.search = new URLSearchParams({
    client_id: settings.dropboxAppKey.trim(),
    response_type: "code",
    code_challenge: challenge,
    code_challenge_method: "S256",
    token_access_type: "offline",
    scope: DROPBOX_SCOPES.join(" ")
  }).toString();
  const code = await requestDropboxCode(app, authUrl.toString(), notify);
  if (!code) throw new Error("Dropbox sign-in was cancelled.");
  const response = await (0, import_obsidian2.requestUrl)({
    url: "https://api.dropbox.com/oauth2/token",
    method: "POST",
    contentType: "application/x-www-form-urlencoded",
    body: new URLSearchParams({
      client_id: settings.dropboxAppKey.trim(),
      grant_type: "authorization_code",
      code,
      code_verifier: verifier
    }).toString(),
    throw: false
  });
  const data = response.json;
  if (response.status < 200 || response.status >= 300 || !data.refresh_token || !data.access_token) {
    throw new Error(`Dropbox connection failed: ${data.error_description ?? response.status}`);
  }
  verifyDropboxScopes(data.scope);
  settings.dropboxRefreshToken = data.refresh_token;
  settings.dropboxAccessToken = data.access_token;
  settings.dropboxAccessTokenExpiresAt = Date.now() + (data.expires_in ?? 14400) * 1e3;
});
var OneDriveProvider = class {
  constructor(settings) {
    this.rootId = "";
    if (!settings.oneDriveClientId.trim() || !settings.oneDriveRefreshToken) throw new Error("Set the Microsoft client ID and connect OneDrive in plugin settings.");
    this.settings = settings;
  }
  async accessToken() {
    if (this.settings.oneDriveAccessToken && Date.now() < this.settings.oneDriveAccessTokenExpiresAt - 6e4) return this.settings.oneDriveAccessToken;
    const response = await (0, import_obsidian2.requestUrl)({
      url: "https://login.microsoftonline.com/consumers/oauth2/v2.0/token",
      method: "POST",
      contentType: "application/x-www-form-urlencoded",
      body: new URLSearchParams({
        client_id: this.settings.oneDriveClientId.trim(),
        grant_type: "refresh_token",
        refresh_token: this.settings.oneDriveRefreshToken,
        scope: "Files.ReadWrite.AppFolder offline_access"
      }).toString(),
      throw: false
    });
    const data = response.json;
    if (response.status < 200 || response.status >= 300 || !data.access_token) throw new Error(`OneDrive token refresh failed: ${data.error_description ?? response.status}`);
    this.settings.oneDriveAccessToken = data.access_token;
    if (data.refresh_token) this.settings.oneDriveRefreshToken = data.refresh_token;
    this.settings.oneDriveAccessTokenExpiresAt = Date.now() + (data.expires_in ?? 3600) * 1e3;
    return data.access_token;
  }
  async graph(url, method = "GET", body, contentType) {
    const response = await (0, import_obsidian2.requestUrl)({
      url: url.startsWith("http") ? url : `https://graph.microsoft.com/v1.0${url}`,
      method,
      body,
      headers: { Authorization: `Bearer ${await this.accessToken()}` },
      contentType,
      throw: false
    });
    if (response.status >= 400) checkStorageCapacity(response.status, response.text);
    if (response.status < 200 || response.status >= 300) throw new Error(`Microsoft Graph request failed (HTTP ${response.status}): ${response.text.slice(0, 250)}`);
    return response;
  }
  async children(parentId) {
    const items = [];
    let next = `https://graph.microsoft.com/v1.0/me/drive/items/${encodeURIComponent(parentId)}/children?$top=999`;
    do {
      const page = (await this.graph(next)).json;
      items.push(...page.value ?? []);
      next = page["@odata.nextLink"] ?? "";
    } while (next);
    return items;
  }
  async rootFolder(create7 = true) {
    if (this.rootId) return this.rootId;
    const driveRoot = this.settings.oneDriveFullAccess ? "/me/drive/root?$select=id" : "/me/drive/special/approot?$select=id";
    let parent = (await this.graph(driveRoot)).json.id;
    for (const segment of cleanPath(this.settings.remoteFolder).split("/").filter(Boolean)) {
      const existing = (await this.children(parent)).filter((item) => item.name === segment && !!item.folder);
      if (existing.length > 1) throw new Error(`OneDrive has duplicate folders named "${segment}".`);
      if (existing.length) parent = existing[0].id;
      else {
        if (!create7) return void 0;
        const created = await this.graph(`/me/drive/items/${encodeURIComponent(parent)}/children`, "POST", JSON.stringify({ name: segment, folder: {}, "@microsoft.graph.conflictBehavior": "fail" }), "application/json");
        parent = created.json.id;
      }
    }
    this.rootId = parent;
    return parent;
  }
  async storageQuota() {
    const response = await this.graph("/me/drive?$select=quota");
    const { quota } = response.json;
    const reported = quotaFromUsage(quota?.total, quota?.used);
    return { total: reported.total, remaining: storageBytes(quota?.remaining) ?? reported.remaining };
  }
  async list(createMissingFolder = true) {
    const root = await this.rootFolder(createMissingFolder);
    if (!root) return [];
    const output = [];
    const queue = [{ id: root, path: "" }];
    while (queue.length) {
      const folder = queue.shift();
      for (const item of await this.children(folder.id)) {
        const path = cleanPath(folder.path ? `${folder.path}/${item.name}` : item.name);
        if (item.folder) queue.push({ id: item.id, path });
        else if (item.file) output.push({ path, mtime: item.lastModifiedDateTime ? Date.parse(item.lastModifiedDateTime) || 0 : 0, size: item.size ?? 0, isFolder: false });
      }
    }
    return output;
  }
  async read(path) {
    const pathInDrive = cleanPath([this.settings.remoteFolder, path].filter(Boolean).join("/")).split("/").map(encodeURIComponent).join("/");
    const root = this.settings.oneDriveFullAccess ? "root" : "special/approot";
    const item = (await this.graph(`/me/drive/${root}:/${pathInDrive}?$select=id,@microsoft.graph.downloadUrl`)).json;
    if (!item["@microsoft.graph.downloadUrl"]) throw new Error(`OneDrive did not return a download URL for "${path}".`);
    const response = await (0, import_obsidian2.requestUrl)({ url: item["@microsoft.graph.downloadUrl"], method: "GET", throw: false });
    assertSuccess(response.status, "OneDrive download failed", response.status >= 400 ? response.text : void 0);
    return response.arrayBuffer;
  }
  async write(path, data) {
    const parts = cleanPath(path).split("/");
    let parent = await this.rootFolder();
    for (const segment of parts.slice(0, -1)) {
      const matches = (await this.children(parent)).filter((item) => item.name === segment && !!item.folder);
      if (matches.length) parent = matches[0].id;
      else {
        const created = await this.graph(`/me/drive/items/${encodeURIComponent(parent)}/children`, "POST", JSON.stringify({ name: segment, folder: {}, "@microsoft.graph.conflictBehavior": "fail" }), "application/json");
        parent = created.json.id;
      }
    }
    const filename = encodeURIComponent(parts[parts.length - 1]);
    await this.graph(`/me/drive/items/${encodeURIComponent(parent)}:/${filename}:/content`, "PUT", data, "application/octet-stream");
  }
  async delete(path) {
    const pathInDrive = cleanPath([this.settings.remoteFolder, path].filter(Boolean).join("/")).split("/").map(encodeURIComponent).join("/");
    const root = this.settings.oneDriveFullAccess ? "root" : "special/approot";
    const item = (await this.graph(`/me/drive/${root}:/${pathInDrive}?$select=id`)).json;
    await this.graph(`/me/drive/items/${encodeURIComponent(item.id)}`, "DELETE");
  }
};
var DeviceCodeModal = class extends import_obsidian2.Modal {
  constructor(app, userCode, verificationUri) {
    super(app);
    this.userCode = userCode;
    this.verificationUri = verificationUri;
  }
  onOpen() {
    this.contentEl.createEl("h2", { text: "Connect OneDrive" });
    this.contentEl.createEl("p", { text: "Open Microsoft sign-in, enter this code, and approve access. Keep Obsidian open while it waits for confirmation." });
    this.contentEl.createEl("pre", { text: this.userCode, cls: "ocs-device-code" });
    new import_obsidian2.Setting(this.contentEl).addButton((button) => button.setButtonText("Open Microsoft sign-in").setCta().onClick(() => window.open(this.verificationUri)));
    new import_obsidian2.Setting(this.contentEl).addButton((button) => button.setButtonText("Close").onClick(() => this.close()));
  }
  onClose() {
    this.contentEl.empty();
  }
};
async function connectOneDriveMobile(settings, app) {
  const clientId = settings.oneDriveClientId.trim();
  const scope = `${settings.oneDriveFullAccess ? "Files.ReadWrite" : "Files.ReadWrite.AppFolder"} offline_access`;
  const deviceResponse = await (0, import_obsidian2.requestUrl)({
    url: "https://login.microsoftonline.com/consumers/oauth2/v2.0/devicecode",
    method: "POST",
    contentType: "application/x-www-form-urlencoded",
    body: new URLSearchParams({ client_id: clientId, scope }).toString(),
    throw: false
  });
  const device = deviceResponse.json;
  if (deviceResponse.status < 200 || deviceResponse.status >= 300 || !device.device_code || !device.user_code || !device.verification_uri) {
    throw new Error(device.error_description ?? device.error ?? `Microsoft device sign-in could not start (HTTP ${deviceResponse.status}). Confirm device code flow is enabled for a public client.`);
  }
  new DeviceCodeModal(app, device.user_code, device.verification_uri).open();
  const expiresAt = Date.now() + (device.expires_in ?? 900) * 1e3;
  let interval = Math.max(5, device.interval ?? 5);
  while (Date.now() < expiresAt) {
    await new Promise((resolve) => window.setTimeout(resolve, interval * 1e3));
    const response = await (0, import_obsidian2.requestUrl)({
      url: "https://login.microsoftonline.com/consumers/oauth2/v2.0/token",
      method: "POST",
      contentType: "application/x-www-form-urlencoded",
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:device_code",
        client_id: clientId,
        device_code: device.device_code
      }).toString(),
      throw: false
    });
    const token = response.json;
    if (response.status >= 200 && response.status < 300 && token.access_token && token.refresh_token) {
      settings.oneDriveAccessToken = token.access_token;
      settings.oneDriveRefreshToken = token.refresh_token;
      settings.oneDriveAccessTokenExpiresAt = Date.now() + (token.expires_in ?? 3600) * 1e3;
      return;
    }
    if (token.error === "authorization_pending") continue;
    if (token.error === "slow_down") {
      interval += 5;
      continue;
    }
    throw new Error(token.error_description ?? token.error ?? `Microsoft sign-in failed (HTTP ${response.status}).`);
  }
  throw new Error("Microsoft sign-in code expired. Start the connection again.");
}
var connectOneDrive = singleSignIn(async (settings, app) => {
  if (!settings.oneDriveClientId.trim()) throw new Error("Enter a Microsoft application client ID before connecting.");
  if (import_obsidian2.Platform.isMobile) return connectOneDriveMobile(settings, app);
  const http = loadDesktopHttp();
  const verifier = Array.from(crypto.getRandomValues(new Uint8Array(48))).map((value) => value.toString(16).padStart(2, "0")).join("");
  const challengeBytes = await crypto.subtle.digest("SHA-256", encoder.encode(verifier));
  const challenge = btoa(String.fromCharCode(...new Uint8Array(challengeBytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const state = Array.from(crypto.getRandomValues(new Uint8Array(24))).map((value) => value.toString(16).padStart(2, "0")).join("");
  const callback = new Promise((resolve, reject) => {
    let settled = false;
    const server = http.createServer((request, response2) => {
      const address = server.address();
      if (!address || typeof address === "string") return;
      const redirectUri2 = `http://localhost:${address.port}`;
      const url = new URL(request.url ?? "/", redirectUri2);
      if (url.pathname !== "/") {
        response2.writeHead(404).end("Not found.");
        return;
      }
      if (url.searchParams.get("state") !== state) {
        response2.writeHead(400).end("OAuth state mismatch.");
        settled = true;
        window.clearTimeout(timeout);
        server.close();
        reject(new Error("Microsoft sign-in state did not match."));
        return;
      }
      const oauthError = url.searchParams.get("error");
      if (oauthError) {
        response2.writeHead(400).end("Microsoft sign-in was cancelled or denied.");
        settled = true;
        window.clearTimeout(timeout);
        server.close();
        reject(new Error(url.searchParams.get("error_description") ?? `Microsoft sign-in failed: ${oauthError}`));
        return;
      }
      const code2 = url.searchParams.get("code");
      if (!code2) {
        response2.writeHead(400).end("Microsoft did not return a code.");
        settled = true;
        window.clearTimeout(timeout);
        server.close();
        reject(new Error("Microsoft did not return an authorization code."));
        return;
      }
      response2.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end("<p>OneDrive connected. Return to Obsidian.</p>");
      settled = true;
      window.clearTimeout(timeout);
      server.close();
      resolve({ code: code2, redirectUri: redirectUri2 });
    });
    const timeout = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        server.close();
        reject(new Error("Microsoft sign-in timed out."));
      }
    }, 5 * 6e4);
    server.once("error", (error) => {
      if (!settled) {
        settled = true;
        window.clearTimeout(timeout);
        reject(error);
      }
    });
    server.listen(0, "localhost", () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        window.clearTimeout(timeout);
        server.close();
        reject(new Error("Could not start the Microsoft sign-in callback."));
        return;
      }
      const redirectUri2 = `http://localhost:${address.port}`;
      const auth = new URL("https://login.microsoftonline.com/consumers/oauth2/v2.0/authorize");
      auth.search = new URLSearchParams({
        client_id: settings.oneDriveClientId.trim(),
        response_type: "code",
        redirect_uri: redirectUri2,
        response_mode: "query",
        scope: `${settings.oneDriveFullAccess ? "Files.ReadWrite" : "Files.ReadWrite.AppFolder"} offline_access`,
        code_challenge: challenge,
        code_challenge_method: "S256",
        state
      }).toString();
      window.open(auth.toString());
    });
  });
  const { code, redirectUri } = await callback;
  const response = await (0, import_obsidian2.requestUrl)({
    url: "https://login.microsoftonline.com/consumers/oauth2/v2.0/token",
    method: "POST",
    contentType: "application/x-www-form-urlencoded",
    body: new URLSearchParams({
      client_id: settings.oneDriveClientId.trim(),
      code,
      code_verifier: verifier,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
      scope: `${settings.oneDriveFullAccess ? "Files.ReadWrite" : "Files.ReadWrite.AppFolder"} offline_access`
    }).toString(),
    throw: false
  });
  const data = response.json;
  if (response.status < 200 || response.status >= 300 || !data.access_token || !data.refresh_token) throw new Error(`OneDrive sign-in failed: ${data.error_description ?? response.status}`);
  settings.oneDriveAccessToken = data.access_token;
  settings.oneDriveRefreshToken = data.refresh_token;
  settings.oneDriveAccessTokenExpiresAt = Date.now() + (data.expires_in ?? 3600) * 1e3;
});
var YandexDiskProvider = class {
  constructor(settings) {
    if (!settings.yandexDiskToken.trim()) throw new Error("Enter a Yandex Disk OAuth token in plugin settings.");
    this.token = settings.yandexDiskToken.trim();
    this.root = cleanPath(settings.remoteFolder);
  }
  remotePath(path) {
    const full = [this.root, cleanPath(path)].filter(Boolean).join("/");
    return full ? `disk:/${full}` : "disk:/";
  }
  async api(url, method = "GET", body) {
    return (0, import_obsidian2.requestUrl)({
      url,
      method,
      body,
      headers: { Authorization: `OAuth ${this.token}` },
      throw: false
    });
  }
  async ensureFolder(path) {
    let current = "";
    for (const segment of cleanPath(path).split("/").filter(Boolean)) {
      current = current ? `${current}/${segment}` : segment;
      const response = await this.api(`https://cloud-api.yandex.net/v1/disk/resources?${new URLSearchParams({ path: `disk:/${current}` })}`, "PUT");
      if (response.status !== 409) assertSuccess(response.status, `Could not create Yandex Disk folder "${current}"`, response.status >= 400 ? response.text : void 0);
    }
  }
  async storageQuota() {
    const response = await this.api("https://cloud-api.yandex.net/v1/disk?fields=total_space,used_space");
    assertSuccess(response.status, "Could not read the Yandex Disk quota");
    const { total_space, used_space } = response.json;
    return quotaFromUsage(total_space, used_space);
  }
  async list(createMissingFolder = true) {
    if (createMissingFolder) await this.ensureFolder(this.root);
    const output = [];
    const queue = [this.root ? `disk:/${this.root}` : "disk:/"];
    while (queue.length) {
      const folderPath = queue.shift();
      let offset = 0;
      let total = Number.POSITIVE_INFINITY;
      while (offset < total) {
        const params2 = new URLSearchParams({ path: folderPath, limit: "1000", offset: String(offset), fields: "_embedded.items.name,_embedded.items.path,_embedded.items.type,_embedded.items.modified,_embedded.items.size,_embedded.total" });
        const response = await this.api(`https://cloud-api.yandex.net/v1/disk/resources?${params2}`);
        if (!createMissingFolder && this.root && folderPath === `disk:/${this.root}` && response.status === 404) return [];
        assertSuccess(response.status, "Could not list Yandex Disk folder", response.status >= 400 ? response.text : void 0);
        const page = response.json;
        const items = page._embedded?.items ?? [];
        total = page._embedded?.total ?? items.length;
        for (const item of items) {
          if (item.type === "dir") queue.push(item.path);
          else if (item.type === "file") {
            const fullPrefix = this.root ? `disk:/${this.root}/` : "disk:/";
            if (!item.path.startsWith(fullPrefix)) continue;
            const path = item.path.slice(fullPrefix.length);
            output.push({ path, mtime: item.modified ? Date.parse(item.modified) || 0 : 0, size: item.size ?? 0, isFolder: false });
          }
        }
        offset += items.length;
        if (!items.length) break;
      }
    }
    return output;
  }
  async read(path) {
    const response = await this.api(`https://cloud-api.yandex.net/v1/disk/resources/download?${new URLSearchParams({ path: this.remotePath(path) })}`);
    assertSuccess(response.status, `Could not prepare Yandex Disk download for "${path}"`, response.status >= 400 ? response.text : void 0);
    const href = response.json.href;
    if (!href) throw new Error(`Yandex Disk did not return a download link for "${path}".`);
    const download = await (0, import_obsidian2.requestUrl)({ url: href, method: "GET", throw: false });
    assertSuccess(download.status, `Could not download Yandex Disk file "${path}"`, download.status >= 400 ? download.text : void 0);
    return download.arrayBuffer;
  }
  async write(path, data) {
    const parent = cleanPath(path).split("/").slice(0, -1).join("/");
    await this.ensureFolder([this.root, parent].filter(Boolean).join("/"));
    const response = await this.api(`https://cloud-api.yandex.net/v1/disk/resources/upload?${new URLSearchParams({ path: this.remotePath(path), overwrite: "true" })}`);
    assertSuccess(response.status, `Could not prepare Yandex Disk upload for "${path}"`, response.status >= 400 ? response.text : void 0);
    const href = response.json.href;
    if (!href) throw new Error(`Yandex Disk did not return an upload link for "${path}".`);
    const upload = await (0, import_obsidian2.requestUrl)({ url: href, method: "PUT", body: data, headers: { "Content-Type": "application/octet-stream" }, throw: false });
    assertSuccess(upload.status, `Could not upload Yandex Disk file "${path}"`, upload.status >= 400 ? upload.text : void 0);
  }
  async delete(path) {
    const response = await this.api(`https://cloud-api.yandex.net/v1/disk/resources?${new URLSearchParams({ path: this.remotePath(path), permanently: "true" })}`, "DELETE");
    if (response.status !== 404) assertSuccess(response.status, `Could not delete Yandex Disk file "${path}"`, response.status >= 400 ? response.text : void 0);
  }
};
var PCloudProvider = class {
  constructor(settings) {
    this.fileIds = /* @__PURE__ */ new Map();
    if (!settings.pcloudToken.trim()) throw new Error("Enter a pCloud OAuth token in plugin settings.");
    this.settings = settings;
    this.apiHost = settings.pcloudRegion === "eu" ? "https://eapi.pcloud.com" : "https://api.pcloud.com";
    this.root = cleanPath(settings.remoteFolder);
  }
  async api(method, params2 = {}) {
    const query = new URLSearchParams({ ...params2, access_token: this.settings.pcloudToken.trim() });
    const response = await (0, import_obsidian2.requestUrl)({ url: `${this.apiHost}/${method}?${query}`, method: "GET", throw: false });
    if (response.status >= 400) checkStorageCapacity(response.status, response.text);
    const data = response.json;
    if (data.result === 2008) throw new CloudStorageFullError();
    if (response.status < 200 || response.status >= 300 || data.result !== 0) throw new Error(`pCloud ${method} failed: ${data.error ?? `result ${data.result}`}`);
    return data;
  }
  path(path) {
    return `/${[this.root, cleanPath(path)].filter(Boolean).join("/")}`;
  }
  flatten(items, parent, output) {
    for (const item of items) {
      const path = cleanPath(parent ? `${parent}/${item.name}` : item.name);
      if (item.isfolder) this.flatten(item.contents ?? [], path, output);
      else {
        if (item.fileid) this.fileIds.set(path, item.fileid);
        output.push({ path, mtime: item.modified ? Date.parse(item.modified) || 0 : 0, size: item.size ?? 0, isFolder: false });
      }
    }
  }
  async storageQuota() {
    const { quota, usedquota } = await this.api("userinfo");
    return quotaFromUsage(quota, usedquota);
  }
  async list() {
    this.fileIds.clear();
    const response = await this.api("listfolder", { path: this.root ? `/${this.root}` : "/", recursive: "1" });
    const output = [];
    this.flatten(response.metadata?.contents ?? response.contents ?? [], "", output);
    return output;
  }
  async read(path) {
    let fileId = this.fileIds.get(cleanPath(path));
    if (!fileId) {
      const stat = await this.api("stat", { path: this.path(path) });
      fileId = stat.metadata?.fileid;
    }
    if (!fileId) throw new Error(`pCloud file not found: ${path}`);
    const link = await this.api("getfilelink", { fileid: String(fileId) });
    if (!link.hosts?.length || !link.path) throw new Error(`pCloud did not return a download link for "${path}".`);
    const response = await (0, import_obsidian2.requestUrl)({ url: `https://${link.hosts[0]}${link.path}`, method: "GET", throw: false });
    assertSuccess(response.status, `Could not download pCloud file "${path}"`, response.status >= 400 ? response.text : void 0);
    return response.arrayBuffer;
  }
  async ensureFolder(path) {
    if (!cleanPath(path)) return 0;
    const params2 = new URLSearchParams({ path: path ? `/${path}` : "/", access_token: this.settings.pcloudToken.trim() });
    const response = await (0, import_obsidian2.requestUrl)({ url: `${this.apiHost}/createfolderifnotexists?${params2}`, method: "GET", throw: false });
    if (response.status >= 400) checkStorageCapacity(response.status, response.text);
    const data = response.json;
    if (data.result === 2008) throw new CloudStorageFullError();
    if (response.status < 200 || response.status >= 300 || data.result !== 0 || !data.metadata?.folderid) throw new Error(`Could not create pCloud folder "${path}": ${data.error ?? data.result}`);
    return data.metadata.folderid;
  }
  async write(path, data, mtime) {
    const parent = cleanPath(path).split("/").slice(0, -1).join("/");
    const folderId = await this.ensureFolder([this.root, parent].filter(Boolean).join("/"));
    const filename = cleanPath(path).split("/").pop();
    const boundary = `my-cloud-sync-${crypto.randomUUID()}`;
    const query = new URLSearchParams({ folderid: String(folderId), filename, mtime: String(Math.floor(mtime / 1e3)), nopartial: "1", access_token: this.settings.pcloudToken.trim() });
    const prefix = encoder.encode(`--${boundary}\r
Content-Disposition: form-data; name="file"; filename="${filename.replace(/["\\\r\n]/g, "_")}"\r
Content-Type: application/octet-stream\r
\r
`);
    const suffix = encoder.encode(`\r
--${boundary}--\r
`);
    const body = concatenate([prefix, new Uint8Array(data), suffix]);
    const response = await (0, import_obsidian2.requestUrl)({ url: `${this.apiHost}/uploadfile?${query}`, method: "POST", body, headers: { "Content-Type": `multipart/form-data; boundary=${boundary}` }, throw: false });
    if (response.status >= 400) checkStorageCapacity(response.status, response.text);
    const result = response.json;
    if (result.result === 2008) throw new CloudStorageFullError();
    if (response.status < 200 || response.status >= 300 || result.result !== 0) throw new Error(`pCloud upload failed: ${result.error ?? `result ${result.result}`}`);
  }
  async delete(path) {
    const fileId = this.fileIds.get(cleanPath(path));
    const params2 = fileId ? { fileid: String(fileId) } : { path: this.path(path) };
    await this.api("deletefile", params2);
  }
};
var WebdisProvider = class {
  constructor(settings) {
    if (!settings.webdisUrl.trim()) throw new Error("Enter the Webdis server URL in plugin settings.");
    this.baseUrl = new URL(settings.webdisUrl.trim());
    if (this.baseUrl.protocol !== "https:" && !(this.baseUrl.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(this.baseUrl.hostname))) throw new Error("Webdis must use HTTPS (HTTP is allowed only on localhost).");
    if (this.baseUrl.username || this.baseUrl.password || this.baseUrl.hash) throw new Error("Enter Webdis credentials in their settings fields, not in the URL.");
    this.baseUrl.pathname = `${this.baseUrl.pathname.replace(/\/+$/, "")}/`;
    this.prefix = `my-cloud-sync:${encodeURIComponent(cleanPath(settings.remoteFolder))}/`;
    this.headers = {};
    if (settings.webdisUsername || settings.webdisPassword) this.headers.Authorization = encodeBasicAuth(settings.webdisUsername, settings.webdisPassword);
  }
  key(path, metadata = false) {
    return `${this.prefix}${metadata ? "m:" : "f:"}${encodeURIComponent(cleanPath(path))}`;
  }
  commandUrl(command, key, raw = false) {
    const suffix = raw ? ".raw" : ".json";
    return new URL(`${command}/${encodeURIComponent(key)}${suffix}`, this.baseUrl).toString();
  }
  async request(url, method = "GET", body) {
    return (0, import_obsidian2.requestUrl)({ url, method, body, headers: this.headers, throw: false });
  }
  async list() {
    const output = [];
    let cursor = "0";
    do {
      const scanUrl = new URL(`SCAN/${encodeURIComponent(cursor)}/MATCH/${encodeURIComponent(`${this.prefix}f:*`)}/COUNT/1000.json`, this.baseUrl);
      const response = await (0, import_obsidian2.requestUrl)({ url: scanUrl.toString(), headers: this.headers, throw: false });
      assertSuccess(response.status, "Could not scan Webdis keys", response.status >= 400 ? response.text : void 0);
      const scan = response.json;
      const [next, keys2] = scan.SCAN ?? ["0", []];
      cursor = next;
      for (const key of keys2) {
        if (!key.startsWith(`${this.prefix}f:`)) continue;
        const encodedPath = key.slice(`${this.prefix}f:`.length);
        let path;
        try {
          path = decodeURIComponent(encodedPath);
        } catch {
          continue;
        }
        if (!path || path.split("/").some((part) => part === "." || part === "..")) continue;
        const meta = await this.request(this.commandUrl("GET", this.key(path, true), true));
        const [mtimeValue, sizeValue] = meta.status === 404 ? ["0", "0"] : meta.text.split(":");
        output.push({ path, mtime: Number(mtimeValue) || 0, size: Number(sizeValue) || 0, isFolder: false });
      }
    } while (cursor !== "0");
    return output;
  }
  async read(path) {
    const response = await this.request(this.commandUrl("GET", this.key(path), true));
    assertSuccess(response.status, `Could not read Webdis key for "${path}"`, response.status >= 400 ? response.text : void 0);
    return response.arrayBuffer;
  }
  async write(path, data, mtime) {
    const content = await this.request(this.commandUrl("SET", this.key(path)), "PUT", data);
    if (/\bOOM command not allowed.*maxmemory/i.test(content.text)) throw new CloudStorageFullError();
    assertSuccess(content.status, `Could not write Webdis key for "${path}"`, content.status >= 400 ? content.text : void 0);
    const stamp = encoder.encode(`${mtime}:${data.byteLength}`);
    const metadata = await this.request(this.commandUrl("SET", this.key(path, true)), "PUT", toArrayBuffer(stamp));
    if (/\bOOM command not allowed.*maxmemory/i.test(metadata.text)) throw new CloudStorageFullError();
    assertSuccess(metadata.status, `Could not update Webdis timestamp for "${path}"`, metadata.status >= 400 ? metadata.text : void 0);
  }
  async delete(path) {
    const keys2 = [this.key(path), this.key(path, true)];
    const url = new URL(`DEL/${keys2.map(encodeURIComponent).join("/")}.json`, this.baseUrl);
    const response = await this.request(url.toString());
    assertSuccess(response.status, `Could not delete Webdis keys for "${path}"`, response.status >= 400 ? response.text : void 0);
  }
};
var BoxProvider = class {
  constructor(settings) {
    this.rootId = "";
    this.fileIds = /* @__PURE__ */ new Map();
    if (!settings.boxClientId.trim() || !settings.boxClientSecret || !settings.boxRefreshToken) throw new Error("Set Box OAuth credentials and connect your account in plugin settings.");
    this.settings = settings;
    this.rootPath = cleanPath(settings.remoteFolder);
  }
  async accessToken() {
    if (this.settings.boxAccessToken && Date.now() < this.settings.boxAccessTokenExpiresAt - 6e4) return this.settings.boxAccessToken;
    const response = await (0, import_obsidian2.requestUrl)({
      url: "https://api.box.com/oauth2/token",
      method: "POST",
      contentType: "application/x-www-form-urlencoded",
      body: new URLSearchParams({
        client_id: this.settings.boxClientId.trim(),
        client_secret: this.settings.boxClientSecret,
        grant_type: "refresh_token",
        refresh_token: this.settings.boxRefreshToken
      }).toString(),
      throw: false
    });
    const data = response.json;
    if (response.status < 200 || response.status >= 300 || !data.access_token || !data.refresh_token) throw new Error(`Box token refresh failed: ${data.error_description ?? response.status}`);
    this.settings.boxAccessToken = data.access_token;
    this.settings.boxRefreshToken = data.refresh_token;
    this.settings.boxAccessTokenExpiresAt = Date.now() + (data.expires_in ?? 3600) * 1e3;
    return data.access_token;
  }
  async api(url, method = "GET", body, contentType) {
    const response = await (0, import_obsidian2.requestUrl)({
      url: url.startsWith("http") ? url : `https://api.box.com/2.0${url}`,
      method,
      body,
      headers: { Authorization: `Bearer ${await this.accessToken()}` },
      contentType,
      throw: false
    });
    if (response.status >= 400) checkStorageCapacity(response.status, response.text);
    if (response.status < 200 || response.status >= 300) throw new Error(`Box request failed (HTTP ${response.status}): ${response.text.slice(0, 250)}`);
    return response;
  }
  async children(folderId) {
    const items = [];
    let offset = 0;
    let total = Number.POSITIVE_INFINITY;
    while (offset < total) {
      const params2 = new URLSearchParams({ limit: "1000", offset: String(offset), fields: "id,name,type,size,modified_at" });
      const page = (await this.api(`/folders/${encodeURIComponent(folderId)}/items?${params2}`)).json;
      const entries = page.entries ?? [];
      items.push(...entries);
      total = page.total_count ?? entries.length;
      offset += entries.length;
      if (!entries.length) break;
    }
    return items;
  }
  async ensureFolder(parentId, name, create7 = true) {
    const existing = (await this.children(parentId)).filter((item) => item.type === "folder" && item.name === name);
    if (existing.length > 1) throw new Error(`Box has duplicate folders named "${name}".`);
    if (existing.length) return existing[0].id;
    if (!create7) return void 0;
    const response = await this.api("/folders", "POST", JSON.stringify({ name, parent: { id: parentId } }), "application/json");
    return response.json.id;
  }
  async rootFolder(create7 = true) {
    if (this.rootId) return this.rootId;
    let parent = "0";
    for (const segment of this.rootPath.split("/").filter(Boolean)) {
      const folder = await this.ensureFolder(parent, segment, create7);
      if (!folder) return void 0;
      parent = folder;
    }
    this.rootId = parent;
    return parent;
  }
  async storageQuota() {
    const response = await this.api("/users/me?fields=space_amount,space_used");
    const { space_amount, space_used } = response.json;
    return quotaFromUsage(space_amount, space_used);
  }
  async list(createMissingFolder = true) {
    this.fileIds.clear();
    const root = await this.rootFolder(createMissingFolder);
    if (!root) return [];
    const output = [];
    const queue = [{ id: root, path: "" }];
    while (queue.length) {
      const folder = queue.shift();
      for (const item of await this.children(folder.id)) {
        const path = cleanPath(folder.path ? `${folder.path}/${item.name}` : item.name);
        if (item.type === "folder") queue.push({ id: item.id, path });
        else if (item.type === "file") {
          this.fileIds.set(path, item.id);
          output.push({ path, mtime: item.modified_at ? Date.parse(item.modified_at) || 0 : 0, size: item.size ?? 0, isFolder: false });
        }
      }
    }
    return output;
  }
  async read(path) {
    const id2 = this.fileIds.get(cleanPath(path));
    if (!id2) throw new Error(`Box file not found: ${path}`);
    const response = await this.api(`/files/${encodeURIComponent(id2)}/content`);
    return response.arrayBuffer;
  }
  async write(path, data) {
    const parts = cleanPath(path).split("/");
    let parentId = await this.rootFolder();
    for (const segment of parts.slice(0, -1)) parentId = await this.ensureFolder(parentId, segment);
    const filename = parts[parts.length - 1];
    const existing = (await this.children(parentId)).filter((item) => item.type === "file" && item.name === filename);
    if (existing.length > 1) throw new Error(`Box has duplicate files named "${path}".`);
    const boundary = `my-cloud-sync-${crypto.randomUUID()}`;
    const attributes = existing.length ? { name: filename } : { name: filename, parent: { id: parentId } };
    const prefix = encoder.encode(`--${boundary}\r
Content-Disposition: form-data; name="attributes"\r
Content-Type: application/json\r
\r
${JSON.stringify(attributes)}\r
--${boundary}\r
Content-Disposition: form-data; name="file"; filename="${filename.replace(/["\\\r\n]/g, "_")}"\r
Content-Type: application/octet-stream\r
\r
`);
    const suffix = encoder.encode(`\r
--${boundary}--\r
`);
    const body = concatenate([prefix, new Uint8Array(data), suffix]);
    const url = existing.length ? `https://upload.box.com/api/2.0/files/${encodeURIComponent(existing[0].id)}/content` : "https://upload.box.com/api/2.0/files/content";
    const response = await this.api(url, "POST", body, `multipart/form-data; boundary=${boundary}`);
    if (response.status !== 201 && response.status !== 202) assertSuccess(response.status, `Could not upload Box file "${path}"`, response.status >= 400 ? response.text : void 0);
  }
  async delete(path) {
    const id2 = this.fileIds.get(cleanPath(path));
    if (!id2) return;
    await this.api(`/files/${encodeURIComponent(id2)}`, "DELETE");
  }
};
function boxRedirectMismatch(uri) {
  return new Error(`Box rejected the redirect URL ${uri}. In Box Developer Console, open this app's Configuration, add the exact URL under OAuth 2.0 Redirect URI, and save.`);
}
function requestBoxCode(clientId, redirectUri, redirect, options) {
  const http = loadDesktopHttp();
  const state = Array.from(crypto.getRandomValues(new Uint8Array(24))).map((value) => value.toString(16).padStart(2, "0")).join("");
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (error, code) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      options.signal?.removeEventListener("abort", cancel);
      server.close();
      if (error) reject(error);
      else resolve(code);
    };
    const cancel = () => finish(new DOMException("Box sign-in was cancelled.", "AbortError"));
    const server = http.createServer((request, response) => {
      const callbackUrl = new URL(request.url ?? "/", redirectUri);
      if (callbackUrl.pathname !== redirect.pathname) {
        response.writeHead(404).end("Not found.");
        return;
      }
      if (callbackUrl.searchParams.get("state") !== state) {
        response.writeHead(400).end("OAuth state mismatch.");
        return;
      }
      const error = callbackUrl.searchParams.get("error");
      const code = callbackUrl.searchParams.get("code");
      if (error || !code) {
        response.writeHead(400).end("Box sign-in failed. Return to Obsidian.");
        finish(error === "redirect_uri_mismatch" ? boxRedirectMismatch(redirectUri) : new Error(
          error ? `Box sign-in failed: ${error}` : "Box did not return an authorization code."
        ));
        return;
      }
      response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end("<p>Box authorized. Return to Obsidian.</p>");
      finish(void 0, code);
    });
    const timeout = window.setTimeout(
      () => finish(new Error(`Box sign-in timed out. Verify that ${redirectUri} is registered for this Box app.`)),
      5 * 6e4
    );
    if (options.signal?.aborted) {
      cancel();
      return;
    }
    options.signal?.addEventListener("abort", cancel, { once: true });
    server.once("error", (error) => {
      if (error.code === "EADDRINUSE" || error.code === "EACCES") finish();
      else finish(new Error(`Could not open the Box callback listener: ${error.message}`));
    });
    server.listen(Number(redirect.port), redirect.hostname, () => {
      if (settled) return;
      const auth = new URL("https://account.box.com/api/oauth2/authorize");
      auth.search = new URLSearchParams({ response_type: "code", client_id: clientId, redirect_uri: redirectUri, state }).toString();
      try {
        options.onRedirect?.(redirectUri);
        window.open(auth.toString());
      } catch (error) {
        finish(error);
      }
    });
  });
}
var connectBox = singleSignIn(async (settings, options = {}) => {
  if (import_obsidian2.Platform.isMobile) throw new Error("Box sign-in needs a local browser callback and must be connected on desktop. After connecting there, securely transfer the plugin settings to this device.");
  if (!settings.boxClientId.trim() || !settings.boxClientSecret) throw new Error("Enter the Box client ID and client secret first.");
  const clientId = settings.boxClientId.trim();
  const clientSecret = settings.boxClientSecret;
  const redirects = [...new Set(settings.boxRedirectUri.split(/\r?\n/).map((value) => value.trim()).filter(Boolean))].map((uri) => {
    const url = new URL(uri);
    if (url.protocol !== "http:" || !["localhost", "127.0.0.1"].includes(url.hostname) || Number(url.port) <= 0 || url.username || url.password || url.hash) {
      throw new Error("Enter registered Box localhost redirect URLs with explicit ports, one per line.");
    }
    return { uri, url };
  });
  if (!redirects.length) throw new Error("Enter at least one registered Box redirect URL.");
  let authorization;
  for (const { uri, url } of redirects) {
    const code = await requestBoxCode(clientId, uri, url, options);
    if (code) {
      authorization = { code, uri };
      break;
    }
  }
  if (!authorization) {
    throw new Error("No registered Box callback port is available. Register another localhost redirect URL in Box Developer Console and add it to OCloudSync.");
  }
  const response = await (0, import_obsidian2.requestUrl)({
    url: "https://api.box.com/oauth2/token",
    method: "POST",
    contentType: "application/x-www-form-urlencoded",
    body: new URLSearchParams({ grant_type: "authorization_code", code: authorization.code, client_id: clientId, client_secret: clientSecret, redirect_uri: authorization.uri }).toString(),
    throw: false
  });
  if (options.signal?.aborted) throw new DOMException("Box sign-in was cancelled.", "AbortError");
  const data = response.json;
  if (response.status < 200 || response.status >= 300 || !data.access_token || !data.refresh_token) {
    if (data.error === "redirect_uri_mismatch" || /redirect.uri.*(?:match|invalid)/i.test(data.error_description ?? "")) {
      throw boxRedirectMismatch(authorization.uri);
    }
    throw new Error(`Box connection failed: ${data.error_description ?? data.error ?? response.status}`);
  }
  settings.boxAccessToken = data.access_token;
  settings.boxRefreshToken = data.refresh_token;
  settings.boxAccessTokenExpiresAt = Date.now() + (data.expires_in ?? 3600) * 1e3;
});
function createProvider(settings, kind = settings.provider) {
  if (isNamedWebDavProvider(kind)) {
    const setup = NAMED_WEBDAV_SETUP[kind];
    const webdavUrl = settings[`${kind}Url`].trim() || ("defaultUrl" in setup ? setup.defaultUrl : "");
    const webdavUsername = settings[`${kind}Username`].trim();
    const webdavPassword = settings[`${kind}Password`];
    if (!webdavUrl || !webdavUsername || !webdavPassword) {
      throw new Error(`Complete the ${setup.name} WebDAV connection settings first.`);
    }
    return new WebDavProvider({ remoteFolder: settings.remoteFolder, webdavUrl, webdavUsername, webdavPassword });
  }
  switch (kind) {
    case "google-drive":
      return new GoogleDriveProvider(settings);
    case "webdav":
      return new WebDavProvider(settings);
    case "s3":
      return new S3Provider(settings);
    case "azure-blob":
      return new AzureBlobProvider(settings);
    case "dropbox":
      return new DropboxProvider(settings);
    case "onedrive":
      return new OneDriveProvider(settings);
    case "yandex-disk":
      return new YandexDiskProvider(settings);
    case "pcloud":
      return new PCloudProvider(settings);
    case "webdis":
      return new WebdisProvider(settings);
    case "box":
      return new BoxProvider(settings);
    case "github":
      return new GitHubProvider(settings);
    default:
      throw new Error(`Unsupported cloud provider: ${kind}`);
  }
}
var googleSignInUrl;
var connectGoogleDrive = singleSignIn(async (settings) => {
  if (import_obsidian2.Platform.isMobile) throw new Error("Google's current desktop OAuth callback cannot be opened by Obsidian Mobile. Connect Google Drive on desktop, then securely transfer the plugin settings to this device.");
  if (!settings.googleClientId.trim()) {
    throw new Error("Enter a Google OAuth desktop client ID before connecting.");
  }
  const http = loadDesktopHttp();
  const verifier = Array.from(crypto.getRandomValues(new Uint8Array(32))).map((value) => value.toString(16).padStart(2, "0")).join("");
  const challengeBytes = await crypto.subtle.digest("SHA-256", encoder.encode(verifier));
  const challenge = btoa(String.fromCharCode(...new Uint8Array(challengeBytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const state = Array.from(crypto.getRandomValues(new Uint8Array(24))).map((value) => value.toString(16).padStart(2, "0")).join("");
  const callbackCode = new Promise(
    (resolve, reject) => {
      let settled = false;
      const server = http.createServer((request, response2) => {
        const address = server.address();
        if (!address || typeof address === "string") {
          response2.writeHead(500).end("OAuth callback server error.");
          return;
        }
        const redirectUri2 = `http://127.0.0.1:${address.port}`;
        const callback = new URL(request.url ?? "/", redirectUri2);
        if (callback.pathname !== "/") {
          response2.writeHead(404).end("Not found.");
          return;
        }
        if (callback.searchParams.get("state") !== state) {
          response2.writeHead(400).end("OAuth state did not match.");
          return;
        }
        const oauthError = callback.searchParams.get("error");
        if (oauthError) {
          response2.writeHead(400).end("Google sign-in was cancelled or denied.");
          settled = true;
          window.clearTimeout(timeout);
          server.close();
          reject(new Error(`Google sign-in was not completed: ${oauthError}`));
          return;
        }
        const code2 = callback.searchParams.get("code");
        if (!code2) {
          response2.writeHead(400).end("Google did not return an authorization code.");
          return;
        }
        response2.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        response2.end("<p>Google Drive connected. You can close this tab and return to Obsidian.</p>");
        settled = true;
        window.clearTimeout(timeout);
        server.close();
        resolve({ code: code2, redirectUri: redirectUri2 });
      });
      const timeout = window.setTimeout(() => {
        if (!settled) {
          settled = true;
          server.close();
          reject(new Error("Google sign-in timed out. Please try again."));
        }
      }, 5 * 60 * 1e3);
      server.once("error", (error) => {
        if (!settled) {
          settled = true;
          window.clearTimeout(timeout);
          reject(error);
        }
      });
      server.listen(0, "127.0.0.1", () => {
        const address = server.address();
        if (!address || typeof address === "string") {
          window.clearTimeout(timeout);
          server.close();
          reject(new Error("Could not start the local Google sign-in callback."));
          return;
        }
        const redirectUri2 = `http://127.0.0.1:${address.port}`;
        const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
        authUrl.search = new URLSearchParams({
          client_id: settings.googleClientId.trim(),
          redirect_uri: redirectUri2,
          response_type: "code",
          scope: "https://www.googleapis.com/auth/drive",
          access_type: "offline",
          prompt: "consent",
          code_challenge: challenge,
          code_challenge_method: "S256",
          state
        }).toString();
        googleSignInUrl = authUrl.toString();
        try {
          window.open(googleSignInUrl);
        } catch (error) {
          settled = true;
          window.clearTimeout(timeout);
          server.close();
          reject(error);
        }
      });
    }
  );
  const { code, redirectUri } = await callbackCode.finally(() => {
    googleSignInUrl = void 0;
  });
  const response = await (0, import_obsidian2.requestUrl)({
    url: "https://oauth2.googleapis.com/token",
    method: "POST",
    contentType: "application/x-www-form-urlencoded",
    body: new URLSearchParams({
      client_id: settings.googleClientId.trim(),
      ...settings.googleClientSecret.trim() ? { client_secret: settings.googleClientSecret.trim() } : {},
      code,
      code_verifier: verifier,
      grant_type: "authorization_code",
      redirect_uri: redirectUri
    }).toString(),
    throw: false
  });
  const tokens = response.json;
  if (response.status < 200 || response.status >= 300 || !tokens.refresh_token) {
    const detail = tokens.error_description || tokens.error || response.status;
    const secretHint = String(detail).toLowerCase().includes("client_secret") ? " Add the client secret shown for this OAuth client in Google Cloud Console, then try again." : " Ensure the OAuth client is a Desktop app.";
    throw new Error(`Google sign-in failed: ${detail}.${secretHint}`);
  }
  settings.googleRefreshToken = tokens.refresh_token;
  settings.googleAccessToken = tokens.access_token ?? "";
  settings.googleAccessTokenExpiresAt = Date.now() + (tokens.expires_in ?? 3600) * 1e3;
}, (notify) => {
  if (!googleSignInUrl) return;
  try {
    window.open(googleSignInUrl);
  } catch {
    notify("Could not reopen the browser. Use the existing Google sign-in tab.");
  }
});

// src/github-git.ts
var FETCH_REF = "refs/ocloudsync/fetched";
var OBJECT_ID = /^[a-f0-9]{40}$/;
var UTF8 = new TextDecoder("utf-8", { fatal: true });
function runGit(directory, args2, input, extraEnv) {
  const { execFile } = require("node:child_process");
  const { devNull } = require("node:os");
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.toUpperCase().startsWith("GIT_")));
  return new Promise((resolve, reject) => {
    const child = execFile("git", ["--literal-pathspecs", ...args2], {
      cwd: directory,
      env: {
        ...env,
        LC_ALL: "C",
        GIT_CONFIG_GLOBAL: devNull,
        GIT_CONFIG_NOSYSTEM: "1",
        GIT_TERMINAL_PROMPT: "0",
        ...extraEnv
      },
      encoding: "buffer",
      maxBuffer: GITHUB_MAX_FILE_BYTES + 1024 * 1024,
      timeout: 5 * 6e4,
      windowsHide: true
    }, (error, stdout, stderr) => {
      if (!error) resolve(stdout);
      else if (args2[0] === "push" && isStorageCapacityError(0, stderr.toString("utf8"))) reject(new CloudStorageFullError());
      else if (["fetch", "ls-remote", "push"].includes(args2[0]) && (isTransientNetworkError(stderr.toString("utf8")) || error.killed)) {
        reject(new Error("Git network error. The remote connection is temporarily unavailable."));
      } else if (error.code === "ENOENT") reject(new Error("Git is not installed or is not available on the Obsidian PATH."));
      else if (args2[0] === "push" && /non-fast-forward|fetch first|stale info/i.test(`${stdout}
${stderr}`)) {
        reject(new GitBranchChangedError());
      } else {
        const advice = args2[0] === "push" ? " Check repository write access and branch rules." : args2[0] === "fetch" || args2[0] === "ls-remote" ? " Check the GitHub token, repository and branch." : "";
        reject(new Error(`Git ${args2[0]} failed.${advice}`));
      }
    });
    child.stdin?.on("error", () => {
    });
    child.stdin?.end(input instanceof ArrayBuffer ? Buffer.from(input) : input);
  });
}
var GitHubGitCache = class {
  async open(repository) {
    if (this.cache?.repository === repository) return this.cache;
    await this.close();
    const fs = require("node:fs/promises");
    const { tmpdir } = require("node:os");
    const { join } = require("node:path");
    const directory = await fs.mkdtemp(join(tmpdir(), "ocloudsync-git-"));
    this.cache = { repository, directory, files: /* @__PURE__ */ new Map() };
    try {
      await runGit(directory, ["init", "--bare", "--template="]);
    } catch (error) {
      await this.close();
      throw error;
    }
    return this.cache;
  }
  async close() {
    const cache = this.cache;
    this.cache = void 0;
    if (!cache) return;
    const { rm } = require("node:fs/promises");
    await rm(cache.directory, { recursive: true, force: true });
  }
};
var GitHubGitProvider = class {
  constructor(settings, sessionCache) {
    this.sessionCache = sessionCache;
    this.changes = /* @__PURE__ */ new Map();
    this.timestamp = Math.floor(Date.now() / 1e3);
    const { repository, token, branch, folder } = githubConnection(settings);
    this.repository = repository;
    this.token = token;
    this.url = `https://github.com/${repository}.git`;
    this.configuredBranch = branch;
    this.folderPrefix = folder ? `${folder}/` : "";
  }
  networkEnv() {
    const auth = Buffer.from(`x-access-token:${this.token}`).toString("base64");
    return {
      GIT_CONFIG_COUNT: "4",
      GIT_CONFIG_KEY_0: "http.https://github.com/.extraHeader",
      GIT_CONFIG_VALUE_0: `Authorization: Basic ${auth}`,
      GIT_CONFIG_KEY_1: "http.followRedirects",
      GIT_CONFIG_VALUE_1: "false",
      GIT_CONFIG_KEY_2: "credential.helper",
      GIT_CONFIG_VALUE_2: "",
      GIT_CONFIG_KEY_3: "protocol.allow",
      GIT_CONFIG_VALUE_3: "never",
      GIT_ALLOW_PROTOCOL: "https"
    };
  }
  async openSnapshot() {
    const cache = await this.sessionCache.open(this.repository);
    const { directory } = cache;
    const network = this.networkEnv();
    let branch = this.configuredBranch;
    if (!branch) {
      const remote = await runGit(directory, ["ls-remote", "--symref", "--", this.url, "HEAD"], void 0, network);
      branch = /^ref: refs\/heads\/(.+)\tHEAD$/m.exec(remote.toString("utf8"))?.[1] ?? "";
      if (!branch) throw new Error("GitHub repository has no default branch. Create an initial commit first.");
    }
    const ref = `refs/heads/${branch}`;
    await runGit(directory, ["check-ref-format", ref]);
    await runGit(directory, ["fetch", "--no-tags", "--no-recurse-submodules", "--", this.url, `+${ref}:${FETCH_REF}`], void 0, network);
    const head = (await runGit(directory, ["rev-parse", "--verify", FETCH_REF])).toString("ascii").trim();
    if (!OBJECT_ID.test(head)) throw new Error("Git returned an unsupported commit object ID.");
    const files = /* @__PURE__ */ new Map();
    if (cache.commit === head && cache.folderPrefix === this.folderPrefix) {
      for (const [path, file] of cache.files) {
        if (path.startsWith(this.folderPrefix)) files.set(path.slice(this.folderPrefix.length), file);
      }
    } else {
      const listing = await runGit(directory, ["ls-tree", "-r", "-l", "-z", "--full-tree", head]);
      const metadata = /* @__PURE__ */ new Map();
      for (const entry of UTF8.decode(listing).split("\0")) {
        if (!entry) continue;
        const tab = entry.indexOf("	");
        const fullPath = entry.slice(tab + 1);
        if (this.folderPrefix.startsWith(`${fullPath}/`)) throw new Error("The GitHub remote folder points to a file.");
        if (!fullPath.startsWith(this.folderPrefix)) continue;
        const path = fullPath.slice(this.folderPrefix.length);
        const [mode, type, revision, size2] = entry.slice(0, tab).trim().split(/\s+/);
        if (type !== "blob" || mode !== "100644" && mode !== "100755" || !OBJECT_ID.test(revision)) {
          throw new Error("The GitHub remote folder contains an unsupported file, symbolic link or submodule.");
        }
        const previous = cache.files.get(fullPath);
        const mtime = previous?.revision === revision ? previous.mtime : Number((await runGit(
          directory,
          ["log", "-1", "--format=%ct", head, "--", fullPath]
        )).toString("ascii").trim()) * 1e3;
        if (!Number.isSafeInteger(mtime) || mtime <= 0 || !/^\d+$/.test(size2)) {
          throw new Error("Git returned incomplete file metadata.");
        }
        const file = { path, mtime, revision, size: Number(size2), mode, isFolder: false };
        files.set(path, file);
        metadata.set(fullPath, file);
      }
      cache.commit = head;
      cache.folderPrefix = this.folderPrefix;
      cache.files = metadata;
    }
    return { cache, head, branch, files };
  }
  getSnapshot() {
    this.snapshot ?? (this.snapshot = this.openSnapshot());
    return this.snapshot;
  }
  async list() {
    const { files } = await this.getSnapshot();
    return [...files.values()];
  }
  async read(path) {
    const { cache, files } = await this.getSnapshot();
    const file = files.get(path);
    if (!file) throw new Error(`GitHub file not found: ${path}`);
    const data = await runGit(cache.directory, ["cat-file", "blob", file.revision]);
    return new Uint8Array(data).buffer;
  }
  async write(path, data) {
    if (data.byteLength > GITHUB_MAX_FILE_BYTES) throw new Error(`GitHub files must be at most 100 MiB: ${path}`);
    const { cache, files } = await this.getSnapshot();
    const fullPath = this.fullPath(path);
    const revision = (await runGit(cache.directory, ["hash-object", "-w", "--stdin"], data)).toString("ascii").trim();
    if (!OBJECT_ID.test(revision)) throw new Error("Git returned an unsupported blob object ID.");
    const previous = files.get(path);
    if (previous?.revision === revision) return;
    const file = {
      path,
      revision,
      size: data.byteLength,
      mtime: this.timestamp * 1e3,
      mode: previous?.mode ?? "100644",
      isFolder: false
    };
    files.set(path, file);
    this.changes.set(fullPath, file);
  }
  async delete(path) {
    const { files } = await this.getSnapshot();
    if (files.delete(path)) this.changes.set(this.fullPath(path), void 0);
  }
  fullPath(path) {
    const segments = githubPathParts(path);
    if (!segments.length || segments.join("/") !== path || segments.some((part) => part.includes("\0"))) {
      throw new Error("Invalid GitHub file path.");
    }
    return this.folderPrefix + path;
  }
  async commit() {
    if (this.changes.size === 0) return;
    const { cache, head, branch, files } = await this.getSnapshot();
    const { directory } = cache;
    validateGitTreePaths(files);
    await runGit(directory, ["read-tree", head]);
    const changes = [...this.changes];
    const removed = changes.filter(([, file]) => !file).map(([path]) => `0 ${"0".repeat(40)}	${path}\0`);
    const updated = changes.flatMap(([path, file]) => file ? [`${file.mode} ${file.revision}	${path}\0`] : []);
    await runGit(directory, ["update-index", "-z", "--index-info"], [...removed, ...updated].join(""));
    const tree = (await runGit(directory, ["write-tree"])).toString("ascii").trim();
    const date = `@${this.timestamp} +0000`;
    const author = {
      GIT_AUTHOR_NAME: "OCloudSync",
      GIT_AUTHOR_EMAIL: "ocloudsync@users.noreply.github.com",
      GIT_COMMITTER_NAME: "OCloudSync",
      GIT_COMMITTER_EMAIL: "ocloudsync@users.noreply.github.com",
      GIT_AUTHOR_DATE: date,
      GIT_COMMITTER_DATE: date
    };
    const commit = (await runGit(directory, ["commit-tree", tree, "-p", head, "-m", "OCloudSync: synchronize vault"], void 0, author)).toString("ascii").trim();
    await runGit(directory, ["push", "--porcelain", "--no-verify", "--", this.url, `${commit}:refs/heads/${branch}`], void 0, this.networkEnv());
    cache.commit = commit;
    cache.folderPrefix = this.folderPrefix;
    cache.files = new Map([...files.values()].map((file) => [this.folderPrefix + file.path, file]));
    this.changes.clear();
  }
};

// src/sync.ts
function toArrayBuffer2(bytes) {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}
var LocalEditDuringSync = class extends Error {
};
function diffLines(base, changed) {
  const n = base.length;
  const m = changed.length;
  if (n > 2e3 || m > 2e3 || n * m > 1e5) return void 0;
  const width = m + 1;
  const lcs = new Uint16Array((n + 1) * width);
  for (let i3 = n - 1; i3 >= 0; i3--) {
    for (let j2 = m - 1; j2 >= 0; j2--) {
      const index = i3 * width + j2;
      lcs[index] = base[i3] === changed[j2] ? 1 + lcs[(i3 + 1) * width + j2 + 1] : Math.max(lcs[(i3 + 1) * width + j2], lcs[i3 * width + j2 + 1]);
    }
  }
  const hunks = [];
  let i2 = 0;
  let j = 0;
  while (i2 < n || j < m) {
    if (i2 < n && j < m && base[i2] === changed[j]) {
      i2++;
      j++;
      continue;
    }
    const start = i2;
    const lines = [];
    while (i2 < n || j < m) {
      if (i2 < n && j < m && base[i2] === changed[j]) break;
      if (j < m && (i2 === n || lcs[i2 * width + j + 1] >= lcs[(i2 + 1) * width + j])) lines.push(changed[j++]);
      else i2++;
    }
    hunks.push({ start, end: i2, lines });
  }
  return hunks;
}
function mergeText(baseText, localText, remoteText) {
  if (localText === remoteText) return localText;
  const base = baseText.split("\n");
  const local = diffLines(base, localText.split("\n"));
  const remote = diffLines(base, remoteText.split("\n"));
  if (!local || !remote) return void 0;
  const edits = [...local, ...remote].sort((a, b) => a.start - b.start || a.end - b.end);
  const unique = [];
  for (const edit of edits) {
    const previous = unique[unique.length - 1];
    if (previous && previous.start === edit.start && previous.end === edit.end && previous.lines.join("\n") === edit.lines.join("\n")) continue;
    if (previous && (previous.start === edit.start || previous.end > edit.start)) return void 0;
    unique.push(edit);
  }
  const merged = [];
  let cursor = 0;
  for (const edit of unique) {
    merged.push(...base.slice(cursor, edit.start), ...edit.lines);
    cursor = edit.end;
  }
  merged.push(...base.slice(cursor));
  return merged.join("\n");
}
var signature = (file) => ({
  mtime: file.mtime,
  size: file.size,
  ...file.revision !== void 0 ? { revision: file.revision } : {}
});
var sameMetadata = (a, b) => a.mtime === b.mtime && a.size === b.size;
var sameSignature = (a, b) => sameMetadata(a, b) && a.revision === b.revision;
function shouldPropagateDeletion(remaining, previous, syncDeletions) {
  return syncDeletions && previous !== void 0 && sameSignature(remaining, previous);
}
async function sameContent(path, readLocal, readRemote) {
  const [local, remote] = await Promise.all([readLocal(path), readRemote(path)]);
  if (local.byteLength !== remote.byteLength) {
    return false;
  }
  const localBytes = new Uint8Array(local);
  const remoteBytes = new Uint8Array(remote);
  return localBytes.every((value, index) => value === remoteBytes[index]);
}
async function runConcurrent(items, concurrency, task) {
  let nextIndex = 0;
  let failure;
  const workerCount = Math.min(items.length, Math.max(1, Math.min(20, Math.floor(concurrency) || 1)));
  await Promise.all(Array.from({ length: workerCount }, async () => {
    while (failure === void 0) {
      const index = nextIndex++;
      if (index >= items.length) return;
      try {
        await task(items[index]);
      } catch (error) {
        failure = error instanceof Error ? error : new Error(String(error));
      }
    }
  }));
  if (failure instanceof Error) throw failure;
}
async function synchronize(localFiles, remoteFiles, baseline, readRemote, readLocal, writeRemote, writeLocal, refresh, conflictAction = "keep-newer", deleteRemote, deleteLocal, syncDeletions = true, shouldCancel = () => false, concurrency = 5, locallyEdited = () => false, queuedLocalUpload = () => false, allowConflictCopies = () => true) {
  const localByPath = new Map(localFiles.map((file) => [file.path, file]));
  const remoteByPath = new Map(remoteFiles.map((file) => [file.path, file]));
  const paths = /* @__PURE__ */ new Set([...localByPath.keys(), ...remoteByPath.keys()]);
  const conflictedPaths = /* @__PURE__ */ new Set();
  const result = { uploaded: 0, downloaded: 0, conflicts: [] };
  const preserveBoth = async (path) => {
    if (!allowConflictCopies(path)) {
      result.conflicts.push(path);
      conflictedPaths.add(path);
      return;
    }
    const [localData, remoteData] = await Promise.all([readLocal(path), readRemote(path)]);
    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const slash = path.lastIndexOf("/");
    const dot = path.lastIndexOf(".");
    const insertAt = dot > slash ? dot : path.length;
    const localCopy = `${path.slice(0, insertAt)}.conflict-local-${stamp}${path.slice(insertAt)}`;
    const remoteCopy = `${path.slice(0, insertAt)}.conflict-remote-${stamp}${path.slice(insertAt)}`;
    await writeRemote(localCopy, localData, Date.now());
    await writeLocal(remoteCopy, remoteData);
    await writeLocal(path, remoteData);
    result.uploaded++;
    result.downloaded += 2;
  };
  const tryMergeMarkdown = async (path, baseContent) => {
    if (!path.toLowerCase().endsWith(".md") || baseContent === void 0 || baseContent.length > 16e3) return false;
    const [localData, remoteData] = await Promise.all([readLocal(path), readRemote(path)]);
    if (localData.byteLength > 16384 || remoteData.byteLength > 16384) return false;
    let localText;
    let remoteText;
    try {
      localText = new TextDecoder("utf-8", { fatal: true }).decode(localData);
      remoteText = new TextDecoder("utf-8", { fatal: true }).decode(remoteData);
    } catch {
      return false;
    }
    const merged = mergeText(baseContent, localText, remoteText);
    if (merged === void 0) return false;
    const bytes = new TextEncoder().encode(merged);
    const buffer = toArrayBuffer2(bytes);
    await writeRemote(path, buffer, Date.now());
    await writeLocal(path, buffer);
    result.uploaded++;
    result.downloaded++;
    return true;
  };
  const uploadedVersions = /* @__PURE__ */ new Map();
  const uploadLocal = async (file) => {
    await writeRemote(file.path, await readLocal(file.path), file.mtime);
    uploadedVersions.set(file.path, signature(file));
    result.uploaded++;
  };
  const syncPath = async (path) => {
    if (locallyEdited(path)) return;
    if (shouldCancel()) throw new Error("SYNC_CANCELLED");
    const local = localByPath.get(path);
    const remote = remoteByPath.get(path);
    if (local && queuedLocalUpload(path)) {
      if (!remote || local.size !== remote.size || !await sameContent(path, readLocal, readRemote)) {
        await uploadLocal(local);
      }
      return;
    }
    if (local && !remote) {
      const previous2 = baseline[path];
      if (deleteLocal && shouldPropagateDeletion(local, previous2?.local, syncDeletions)) {
        await deleteLocal(path);
        return;
      }
      await uploadLocal(local);
      return;
    }
    if (!local && remote) {
      const previous2 = baseline[path];
      if (deleteRemote && shouldPropagateDeletion(remote, previous2?.remote, syncDeletions)) {
        await deleteRemote(path);
        return;
      }
      await writeLocal(path, await readRemote(path));
      result.downloaded++;
      return;
    }
    if (!local || !remote) {
      return;
    }
    const localSignature = signature(local);
    const remoteSignature = signature(remote);
    const previous = baseline[path];
    if (previous && sameSignature(localSignature, previous.local) && sameSignature(remoteSignature, previous.remote)) {
      return;
    }
    if (conflictAction === "keep-newer-local-tie") {
      const localChanged = !previous || !sameSignature(localSignature, previous.local);
      const remoteChanged = !previous || !sameSignature(remoteSignature, previous.remote);
      if (local.size === remote.size && await sameContent(path, readLocal, readRemote)) return;
      const preferLocal = localChanged === remoteChanged ? local.mtime >= remote.mtime : localChanged;
      if (preferLocal) {
        await uploadLocal(local);
      } else {
        await writeLocal(path, await readRemote(path));
        result.downloaded++;
      }
      return;
    }
    if (sameMetadata(localSignature, remoteSignature)) {
      if (await sameContent(path, readLocal, readRemote)) {
        return;
      }
      if (conflictAction === "merge-markdown" && await tryMergeMarkdown(path, baseline[path]?.baseContent)) return;
      if (conflictAction === "merge-markdown") {
        await preserveBoth(path);
        return;
      }
      if (conflictAction === "prefer-local") {
        await uploadLocal(local);
        return;
      }
      if (conflictAction === "keep-both") {
        await preserveBoth(path);
        return;
      }
      result.conflicts.push(path);
      conflictedPaths.add(path);
      return;
    }
    if (previous) {
      const localChanged = !sameSignature(localSignature, previous.local);
      const remoteChanged = !sameSignature(remoteSignature, previous.remote);
      if (localChanged && !remoteChanged) {
        await uploadLocal(local);
      } else if (remoteChanged && !localChanged) {
        await writeLocal(path, await readRemote(path));
        result.downloaded++;
      } else if (conflictAction === "prefer-local") {
        await uploadLocal(local);
      } else if (conflictAction === "keep-larger" && local.size !== remote.size) {
        if (local.size > remote.size) {
          await uploadLocal(local);
        } else {
          await writeLocal(path, await readRemote(path));
          result.downloaded++;
        }
      } else if (conflictAction === "keep-newer" && local.mtime !== remote.mtime) {
        if (local.mtime > remote.mtime) {
          await uploadLocal(local);
        } else {
          await writeLocal(path, await readRemote(path));
          result.downloaded++;
        }
      } else if (conflictAction === "keep-both") {
        await preserveBoth(path);
      } else if (conflictAction === "merge-markdown") {
        if (!await tryMergeMarkdown(path, previous.baseContent)) await preserveBoth(path);
      } else {
        result.conflicts.push(path);
        conflictedPaths.add(path);
      }
      return;
    }
    if (conflictAction === "prefer-local") {
      await uploadLocal(local);
    } else if (conflictAction === "keep-both") {
      await preserveBoth(path);
    } else if (local.mtime > remote.mtime) {
      await uploadLocal(local);
    } else if (remote.mtime > local.mtime) {
      await writeLocal(path, await readRemote(path));
      result.downloaded++;
    } else if (conflictAction === "keep-larger" && local.size !== remote.size) {
      if (local.size > remote.size) {
        await uploadLocal(local);
      } else {
        await writeLocal(path, await readRemote(path));
        result.downloaded++;
      }
    } else {
      result.conflicts.push(path);
      conflictedPaths.add(path);
    }
  };
  await runConcurrent([...paths], concurrency, async (path) => {
    try {
      await syncPath(path);
    } catch (error) {
      if (!(error instanceof LocalEditDuringSync)) throw error;
      conflictedPaths.add(path);
    }
  });
  if (shouldCancel()) throw new Error("SYNC_CANCELLED");
  const refreshed = await refresh();
  const refreshedLocal = new Map(
    refreshed.localFiles.map((file) => [file.path, file])
  );
  const refreshedRemote = new Map(
    refreshed.remoteFiles.map((file) => [file.path, file])
  );
  const pathsAfterSync = /* @__PURE__ */ new Set([
    ...refreshedLocal.keys(),
    ...refreshedRemote.keys(),
    ...Object.keys(baseline)
  ]);
  const nextBaseline = {};
  let storedMergeBaseBytes = 0;
  for (const path of [...pathsAfterSync].sort()) {
    const uploaded = uploadedVersions.get(path);
    if (conflictedPaths.has(path) || locallyEdited(path) && !uploaded) {
      if (baseline[path]) {
        nextBaseline[path] = baseline[path];
      }
      continue;
    }
    const local = refreshedLocal.get(path);
    const remote = refreshedRemote.get(path);
    const localVersion = uploaded ?? (local && signature(local));
    if (localVersion && remote) {
      const next = {
        local: localVersion,
        remote: signature(remote)
      };
      if (local && !locallyEdited(path) && path.toLowerCase().endsWith(".md") && local.size <= 16384 && storedMergeBaseBytes + local.size <= 512 * 1024) {
        try {
          const bytes = await readLocal(path);
          next.baseContent = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
          storedMergeBaseBytes += bytes.byteLength;
        } catch {
        }
      }
      nextBaseline[path] = next;
    }
  }
  for (const path of Object.keys(baseline)) {
    delete baseline[path];
  }
  Object.assign(baseline, nextBaseline);
  return result;
}

// src/encryption.ts
var MAGIC = new Uint8Array([77, 67, 83, 49]);
var SALT_LENGTH = 16;
var IV_LENGTH = 12;
var GCM_TAG_BYTES = 16;
var CBC_BLOCK_BYTES = 16;
var OPENSSL_SALT_BYTES = 8;
var pathEncoder = new TextEncoder();
var ITERATIONS = 31e4;
var PATH_PREFIX = "~mcs1~";
var OPENSSL_MAGIC = new Uint8Array([83, 97, 108, 116, 101, 100, 95, 95]);
var OPENSSL_PATH_PREFIX = "~ossl~";
var OPENSSL_ITERATIONS = 2e4;
var pathKeys;
function toArrayBuffer3(bytes) {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}
function webCrypto() {
  if (!window.crypto?.subtle) throw new Error("Web Crypto is unavailable in this Obsidian environment.");
  return window.crypto;
}
async function deriveKey(password, salt) {
  const crypto2 = webCrypto();
  const material = await crypto2.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
  const saltBuffer = toArrayBuffer3(salt);
  return crypto2.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: saltBuffer, iterations: ITERATIONS },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}
async function encryptFile(data, password) {
  const crypto2 = webCrypto();
  const salt = crypto2.getRandomValues(new Uint8Array(SALT_LENGTH));
  const iv = crypto2.getRandomValues(new Uint8Array(IV_LENGTH));
  const key = await deriveKey(password, salt);
  const encrypted = new Uint8Array(await crypto2.subtle.encrypt({ name: "AES-GCM", iv }, key, data));
  const output = new Uint8Array(MAGIC.length + salt.length + iv.length + encrypted.length);
  output.set(MAGIC, 0);
  output.set(salt, MAGIC.length);
  output.set(iv, MAGIC.length + salt.length);
  output.set(encrypted, MAGIC.length + salt.length + iv.length);
  return output.buffer;
}
async function encryptOpenSsl(data, password) {
  const crypto2 = webCrypto();
  const salt = crypto2.getRandomValues(new Uint8Array(OPENSSL_SALT_BYTES));
  const material = await crypto2.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const saltBuffer = toArrayBuffer3(salt);
  const derived = new Uint8Array(await crypto2.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: saltBuffer, iterations: OPENSSL_ITERATIONS },
    material,
    384
  ));
  const keyBytes = derived.slice(0, 32);
  const iv = derived.slice(32, 48);
  const key = await crypto2.subtle.importKey("raw", keyBytes, { name: "AES-CBC" }, false, ["encrypt"]);
  const encrypted = new Uint8Array(await crypto2.subtle.encrypt({ name: "AES-CBC", iv }, key, data));
  const output = new Uint8Array(OPENSSL_MAGIC.length + salt.length + encrypted.length);
  output.set(OPENSSL_MAGIC, 0);
  output.set(salt, OPENSSL_MAGIC.length);
  output.set(encrypted, OPENSSL_MAGIC.length + salt.length);
  return output.buffer;
}
async function decryptOpenSsl(data, password) {
  const headerLength = OPENSSL_MAGIC.length + OPENSSL_SALT_BYTES;
  if (data.length < headerLength + CBC_BLOCK_BYTES || !OPENSSL_MAGIC.every((byte, index) => data[index] === byte)) {
    throw new Error("Could not decrypt OpenSSL-format data. The encrypted file may be damaged.");
  }
  const salt = data.slice(OPENSSL_MAGIC.length, headerLength);
  const material = await webCrypto().subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const saltBuffer = toArrayBuffer3(salt);
  const derived = new Uint8Array(await webCrypto().subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: saltBuffer, iterations: OPENSSL_ITERATIONS },
    material,
    384
  ));
  const key = await webCrypto().subtle.importKey("raw", derived.slice(0, 32), { name: "AES-CBC" }, false, ["decrypt"]);
  try {
    return await webCrypto().subtle.decrypt({ name: "AES-CBC", iv: derived.slice(32, 48) }, key, data.slice(headerLength));
  } catch {
    throw new Error("OpenSSL-compatible decryption failed. Check the password or whether the file is damaged.");
  }
}
async function encryptFileWithMethod(data, password, method) {
  return method === "openssl-aes-cbc" ? encryptOpenSsl(data, password) : encryptFile(data, password);
}
async function decryptFile(data, password) {
  const input = new Uint8Array(data);
  if (OPENSSL_MAGIC.every((byte, index) => input[index] === byte)) return decryptOpenSsl(input, password);
  const headerLength = MAGIC.length + SALT_LENGTH + IV_LENGTH;
  if (!MAGIC.every((byte, index) => input[index] === byte)) return data;
  if (input.length < headerLength + GCM_TAG_BYTES) {
    throw new Error("Could not decrypt remote file. The encrypted file may be damaged.");
  }
  const salt = input.slice(MAGIC.length, MAGIC.length + SALT_LENGTH);
  const iv = input.slice(MAGIC.length + SALT_LENGTH, headerLength);
  const key = await deriveKey(password, salt);
  try {
    return await webCrypto().subtle.decrypt({ name: "AES-GCM", iv }, key, input.slice(headerLength));
  } catch {
    throw new Error("Could not decrypt remote file. The encryption password may be incorrect or the file may be damaged.");
  }
}
async function getPathKeys(password) {
  if (pathKeys?.password === password) return pathKeys;
  const crypto2 = webCrypto();
  const material = await crypto2.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits2 = await crypto2.subtle.deriveBits({
    name: "PBKDF2",
    hash: "SHA-256",
    salt: new TextEncoder().encode("My Cloud Sync path names v1"),
    iterations: ITERATIONS
  }, material, 512);
  const bytes = new Uint8Array(bits2);
  const enc = await crypto2.subtle.importKey("raw", bytes.slice(0, 32), { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
  const mac = await crypto2.subtle.importKey("raw", bytes.slice(32), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  pathKeys = { password, enc, mac };
  return pathKeys;
}
async function pathIv(name, mac) {
  const digest = new Uint8Array(await webCrypto().subtle.sign("HMAC", mac, new TextEncoder().encode(name)));
  return digest.slice(0, IV_LENGTH);
}
function toBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function fromBase64Url(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "=".repeat((4 - base64.length % 4) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}
function exceedsEncryptedFolderNameLimit(path, method, limit) {
  if (limit === 0) return false;
  return path.split("/").slice(0, -1).some((folder) => {
    if (!folder) return false;
    const bytes = pathEncoder.encode(folder).byteLength;
    const isOpenSsl = method === "openssl-aes-cbc";
    const prefix = isOpenSsl ? OPENSSL_PATH_PREFIX : PATH_PREFIX;
    const payloadBytes = isOpenSsl ? OPENSSL_MAGIC.length + OPENSSL_SALT_BYTES + (Math.floor(bytes / CBC_BLOCK_BYTES) + 1) * CBC_BLOCK_BYTES : IV_LENGTH + bytes + GCM_TAG_BYTES;
    return prefix.length + Math.ceil(payloadBytes * 4 / 3) > limit;
  });
}
async function encryptPath(path, password, method = "aes-gcm") {
  if (method === "openssl-aes-cbc") {
    return (await Promise.all(path.split("/").map(async (part) => {
      if (!part) return part;
      const plain = new TextEncoder().encode(part);
      const encrypted = await encryptOpenSsl(toArrayBuffer3(plain), password);
      return `${OPENSSL_PATH_PREFIX}${toBase64Url(new Uint8Array(encrypted))}`;
    }))).join("/");
  }
  const parts = path.split("/");
  const { enc, mac } = await getPathKeys(password);
  return (await Promise.all(parts.map(async (part) => {
    if (!part) return part;
    const iv = await pathIv(part, mac);
    const encoded = new TextEncoder().encode(part);
    const cipher = new Uint8Array(await webCrypto().subtle.encrypt(
      { name: "AES-GCM", iv: toArrayBuffer3(iv) },
      enc,
      toArrayBuffer3(encoded)
    ));
    const output = new Uint8Array(iv.length + cipher.length);
    output.set(iv);
    output.set(cipher, iv.length);
    return `${PATH_PREFIX}${toBase64Url(output)}`;
  }))).join("/");
}
async function decryptPath(path, password) {
  const parts = path.split("/");
  const { enc, mac } = await getPathKeys(password);
  return (await Promise.all(parts.map(async (part) => {
    if (part.startsWith(OPENSSL_PATH_PREFIX)) {
      try {
        const input = fromBase64Url(part.slice(OPENSSL_PATH_PREFIX.length));
        const plain = await decryptOpenSsl(input, password);
        return new TextDecoder("utf-8", { fatal: true }).decode(plain);
      } catch {
        throw new Error("Could not decrypt OpenSSL-format file or folder names. Check that the encryption password matches.");
      }
    }
    if (!part || !part.startsWith(PATH_PREFIX)) return part;
    try {
      const input = fromBase64Url(part.slice(PATH_PREFIX.length));
      const iv = input.slice(0, IV_LENGTH);
      const plain = await webCrypto().subtle.decrypt({ name: "AES-GCM", iv }, enc, input.slice(IV_LENGTH));
      const name = new TextDecoder("utf-8", { fatal: true }).decode(plain);
      const expectedIv = await pathIv(name, mac);
      if (!expectedIv.every((byte, i2) => byte === iv[i2])) throw new Error("Invalid encrypted path");
      return name;
    } catch {
      throw new Error("Could not decrypt remote file or folder names. Check that the same encryption password is set on every device.");
    }
  }))).join("/");
}

// node_modules/lib0/map.js
var create = () => /* @__PURE__ */ new Map();
var copy = (m) => {
  const r = create();
  m.forEach((v, k) => {
    r.set(k, v);
  });
  return r;
};
var setIfUndefined = (map2, key, createT) => {
  let set = map2.get(key);
  if (set === void 0) {
    map2.set(key, set = createT());
  }
  return set;
};
var map = (m, f) => {
  const res = [];
  for (const [key, value] of m) {
    res.push(f(value, key));
  }
  return res;
};
var any = (m, f) => {
  for (const [key, value] of m) {
    if (f(value, key)) {
      return true;
    }
  }
  return false;
};

// node_modules/lib0/set.js
var create2 = () => /* @__PURE__ */ new Set();

// node_modules/lib0/array.js
var last = (arr) => arr[arr.length - 1];
var appendTo = (dest, src) => {
  for (let i2 = 0; i2 < src.length; i2++) {
    dest.push(src[i2]);
  }
};
var from = Array.from;
var every = (arr, f) => {
  for (let i2 = 0; i2 < arr.length; i2++) {
    if (!f(arr[i2], i2, arr)) {
      return false;
    }
  }
  return true;
};
var some = (arr, f) => {
  for (let i2 = 0; i2 < arr.length; i2++) {
    if (f(arr[i2], i2, arr)) {
      return true;
    }
  }
  return false;
};
var unfold = (len, f) => {
  const array = new Array(len);
  for (let i2 = 0; i2 < len; i2++) {
    array[i2] = f(i2, array);
  }
  return array;
};
var isArray = Array.isArray;

// node_modules/lib0/observable.js
var ObservableV2 = class {
  constructor() {
    this._observers = create();
  }
  /**
   * @template {keyof EVENTS & string} NAME
   * @param {NAME} name
   * @param {EVENTS[NAME]} f
   */
  on(name, f) {
    setIfUndefined(
      this._observers,
      /** @type {string} */
      name,
      create2
    ).add(f);
    return f;
  }
  /**
   * @template {keyof EVENTS & string} NAME
   * @param {NAME} name
   * @param {EVENTS[NAME]} f
   */
  once(name, f) {
    const _f = (...args2) => {
      this.off(
        name,
        /** @type {any} */
        _f
      );
      f(...args2);
    };
    this.on(
      name,
      /** @type {any} */
      _f
    );
  }
  /**
   * @template {keyof EVENTS & string} NAME
   * @param {NAME} name
   * @param {EVENTS[NAME]} f
   */
  off(name, f) {
    const observers = this._observers.get(name);
    if (observers !== void 0) {
      observers.delete(f);
      if (observers.size === 0) {
        this._observers.delete(name);
      }
    }
  }
  /**
   * Emit a named event. All registered event listeners that listen to the
   * specified name will receive the event.
   *
   * @todo This should catch exceptions
   *
   * @template {keyof EVENTS & string} NAME
   * @param {NAME} name The event name.
   * @param {Parameters<EVENTS[NAME]>} args The arguments that are applied to the event listener.
   */
  emit(name, args2) {
    return from((this._observers.get(name) || create()).values()).forEach((f) => f(...args2));
  }
  destroy() {
    this._observers = create();
  }
};

// node_modules/lib0/math.js
var floor = Math.floor;
var abs = Math.abs;
var min = (a, b) => a < b ? a : b;
var max = (a, b) => a > b ? a : b;
var isNaN2 = Number.isNaN;
var isNegativeZero = (n) => n !== 0 ? n < 0 : 1 / n < 0;

// node_modules/lib0/binary.js
var BIT1 = 1;
var BIT2 = 2;
var BIT3 = 4;
var BIT4 = 8;
var BIT6 = 32;
var BIT7 = 64;
var BIT8 = 128;
var BIT18 = 1 << 17;
var BIT19 = 1 << 18;
var BIT20 = 1 << 19;
var BIT21 = 1 << 20;
var BIT22 = 1 << 21;
var BIT23 = 1 << 22;
var BIT24 = 1 << 23;
var BIT25 = 1 << 24;
var BIT26 = 1 << 25;
var BIT27 = 1 << 26;
var BIT28 = 1 << 27;
var BIT29 = 1 << 28;
var BIT30 = 1 << 29;
var BIT31 = 1 << 30;
var BIT32 = 1 << 31;
var BITS5 = 31;
var BITS6 = 63;
var BITS7 = 127;
var BITS17 = BIT18 - 1;
var BITS18 = BIT19 - 1;
var BITS19 = BIT20 - 1;
var BITS20 = BIT21 - 1;
var BITS21 = BIT22 - 1;
var BITS22 = BIT23 - 1;
var BITS23 = BIT24 - 1;
var BITS24 = BIT25 - 1;
var BITS25 = BIT26 - 1;
var BITS26 = BIT27 - 1;
var BITS27 = BIT28 - 1;
var BITS28 = BIT29 - 1;
var BITS29 = BIT30 - 1;
var BITS30 = BIT31 - 1;
var BITS31 = 2147483647;

// node_modules/lib0/number.js
var MAX_SAFE_INTEGER = Number.MAX_SAFE_INTEGER;
var MIN_SAFE_INTEGER = Number.MIN_SAFE_INTEGER;
var LOWEST_INT32 = 1 << 31;
var isInteger = Number.isInteger || ((num) => typeof num === "number" && isFinite(num) && floor(num) === num);
var isNaN3 = Number.isNaN;
var parseInt2 = Number.parseInt;

// node_modules/lib0/string.js
var fromCharCode = String.fromCharCode;
var fromCodePoint = String.fromCodePoint;
var MAX_UTF16_CHARACTER = fromCharCode(65535);
var toLowerCase = (s) => s.toLowerCase();
var trimLeftRegex = /^\s*/g;
var trimLeft = (s) => s.replace(trimLeftRegex, "");
var fromCamelCaseRegex = /([A-Z])/g;
var fromCamelCase = (s, separator) => trimLeft(s.replace(fromCamelCaseRegex, (match2) => `${separator}${toLowerCase(match2)}`));
var _encodeUtf8Polyfill = (str) => {
  const encodedString = unescape(encodeURIComponent(str));
  const len = encodedString.length;
  const buf = new Uint8Array(len);
  for (let i2 = 0; i2 < len; i2++) {
    buf[i2] = /** @type {number} */
    encodedString.codePointAt(i2);
  }
  return buf;
};
var utf8TextEncoder = (
  /** @type {TextEncoder} */
  typeof TextEncoder !== "undefined" ? new TextEncoder() : null
);
var _encodeUtf8Native = (str) => utf8TextEncoder.encode(str);
var encodeUtf8 = utf8TextEncoder ? _encodeUtf8Native : _encodeUtf8Polyfill;
var utf8TextDecoder = typeof TextDecoder === "undefined" ? null : new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
if (utf8TextDecoder && utf8TextDecoder.decode(new Uint8Array()).length === 1) {
  utf8TextDecoder = null;
}
var repeat = (source, n) => unfold(n, () => source).join("");

// node_modules/lib0/encoding.js
var Encoder = class {
  constructor() {
    this.cpos = 0;
    this.cbuf = new Uint8Array(100);
    this.bufs = [];
  }
};
var createEncoder = () => new Encoder();
var length = (encoder2) => {
  let len = encoder2.cpos;
  for (let i2 = 0; i2 < encoder2.bufs.length; i2++) {
    len += encoder2.bufs[i2].length;
  }
  return len;
};
var toUint8Array = (encoder2) => {
  const uint8arr = new Uint8Array(length(encoder2));
  let curPos = 0;
  for (let i2 = 0; i2 < encoder2.bufs.length; i2++) {
    const d = encoder2.bufs[i2];
    uint8arr.set(d, curPos);
    curPos += d.length;
  }
  uint8arr.set(new Uint8Array(encoder2.cbuf.buffer, 0, encoder2.cpos), curPos);
  return uint8arr;
};
var verifyLen = (encoder2, len) => {
  const bufferLen = encoder2.cbuf.length;
  if (bufferLen - encoder2.cpos < len) {
    encoder2.bufs.push(new Uint8Array(encoder2.cbuf.buffer, 0, encoder2.cpos));
    encoder2.cbuf = new Uint8Array(max(bufferLen, len) * 2);
    encoder2.cpos = 0;
  }
};
var write = (encoder2, num) => {
  const bufferLen = encoder2.cbuf.length;
  if (encoder2.cpos === bufferLen) {
    encoder2.bufs.push(encoder2.cbuf);
    encoder2.cbuf = new Uint8Array(bufferLen * 2);
    encoder2.cpos = 0;
  }
  encoder2.cbuf[encoder2.cpos++] = num;
};
var writeUint8 = write;
var writeVarUint = (encoder2, num) => {
  while (num > BITS7) {
    write(encoder2, BIT8 | BITS7 & num);
    num = floor(num / 128);
  }
  write(encoder2, BITS7 & num);
};
var writeVarInt = (encoder2, num) => {
  const isNegative = isNegativeZero(num);
  if (isNegative) {
    num = -num;
  }
  write(encoder2, (num > BITS6 ? BIT8 : 0) | (isNegative ? BIT7 : 0) | BITS6 & num);
  num = floor(num / 64);
  while (num > 0) {
    write(encoder2, (num > BITS7 ? BIT8 : 0) | BITS7 & num);
    num = floor(num / 128);
  }
};
var _strBuffer = new Uint8Array(3e4);
var _maxStrBSize = _strBuffer.length / 3;
var _writeVarStringNative = (encoder2, str) => {
  if (str.length < _maxStrBSize) {
    const written = utf8TextEncoder.encodeInto(str, _strBuffer).written || 0;
    writeVarUint(encoder2, written);
    for (let i2 = 0; i2 < written; i2++) {
      write(encoder2, _strBuffer[i2]);
    }
  } else {
    writeVarUint8Array(encoder2, encodeUtf8(str));
  }
};
var _writeVarStringPolyfill = (encoder2, str) => {
  const encodedString = unescape(encodeURIComponent(str));
  const len = encodedString.length;
  writeVarUint(encoder2, len);
  for (let i2 = 0; i2 < len; i2++) {
    write(
      encoder2,
      /** @type {number} */
      encodedString.codePointAt(i2)
    );
  }
};
var writeVarString = utf8TextEncoder && /** @type {any} */
utf8TextEncoder.encodeInto ? _writeVarStringNative : _writeVarStringPolyfill;
var writeUint8Array = (encoder2, uint8Array) => {
  const bufferLen = encoder2.cbuf.length;
  const cpos = encoder2.cpos;
  const leftCopyLen = min(bufferLen - cpos, uint8Array.length);
  const rightCopyLen = uint8Array.length - leftCopyLen;
  encoder2.cbuf.set(uint8Array.subarray(0, leftCopyLen), cpos);
  encoder2.cpos += leftCopyLen;
  if (rightCopyLen > 0) {
    encoder2.bufs.push(encoder2.cbuf);
    encoder2.cbuf = new Uint8Array(max(bufferLen * 2, rightCopyLen));
    encoder2.cbuf.set(uint8Array.subarray(leftCopyLen));
    encoder2.cpos = rightCopyLen;
  }
};
var writeVarUint8Array = (encoder2, uint8Array) => {
  writeVarUint(encoder2, uint8Array.byteLength);
  writeUint8Array(encoder2, uint8Array);
};
var writeOnDataView = (encoder2, len) => {
  verifyLen(encoder2, len);
  const dview = new DataView(encoder2.cbuf.buffer, encoder2.cpos, len);
  encoder2.cpos += len;
  return dview;
};
var writeFloat32 = (encoder2, num) => writeOnDataView(encoder2, 4).setFloat32(0, num, false);
var writeFloat64 = (encoder2, num) => writeOnDataView(encoder2, 8).setFloat64(0, num, false);
var writeBigInt64 = (encoder2, num) => (
  /** @type {any} */
  writeOnDataView(encoder2, 8).setBigInt64(0, num, false)
);
var floatTestBed = new DataView(new ArrayBuffer(4));
var isFloat32 = (num) => {
  floatTestBed.setFloat32(0, num);
  return floatTestBed.getFloat32(0) === num;
};
var writeAny = (encoder2, data) => {
  switch (typeof data) {
    case "string":
      write(encoder2, 119);
      writeVarString(encoder2, data);
      break;
    case "number":
      if (isInteger(data) && abs(data) <= BITS31) {
        write(encoder2, 125);
        writeVarInt(encoder2, data);
      } else if (isFloat32(data)) {
        write(encoder2, 124);
        writeFloat32(encoder2, data);
      } else {
        write(encoder2, 123);
        writeFloat64(encoder2, data);
      }
      break;
    case "bigint":
      write(encoder2, 122);
      writeBigInt64(encoder2, data);
      break;
    case "object":
      if (data === null) {
        write(encoder2, 126);
      } else if (isArray(data)) {
        write(encoder2, 117);
        writeVarUint(encoder2, data.length);
        for (let i2 = 0; i2 < data.length; i2++) {
          writeAny(encoder2, data[i2]);
        }
      } else if (data instanceof Uint8Array) {
        write(encoder2, 116);
        writeVarUint8Array(encoder2, data);
      } else {
        write(encoder2, 118);
        const keys2 = Object.keys(data);
        writeVarUint(encoder2, keys2.length);
        for (let i2 = 0; i2 < keys2.length; i2++) {
          const key = keys2[i2];
          writeVarString(encoder2, key);
          writeAny(encoder2, data[key]);
        }
      }
      break;
    case "boolean":
      write(encoder2, data ? 120 : 121);
      break;
    default:
      write(encoder2, 127);
  }
};
var RleEncoder = class extends Encoder {
  /**
   * @param {function(Encoder, T):void} writer
   */
  constructor(writer) {
    super();
    this.w = writer;
    this.s = null;
    this.count = 0;
  }
  /**
   * @param {T} v
   */
  write(v) {
    if (this.s === v) {
      this.count++;
    } else {
      if (this.count > 0) {
        writeVarUint(this, this.count - 1);
      }
      this.count = 1;
      this.w(this, v);
      this.s = v;
    }
  }
};
var flushUintOptRleEncoder = (encoder2) => {
  if (encoder2.count > 0) {
    writeVarInt(encoder2.encoder, encoder2.count === 1 ? encoder2.s : -encoder2.s);
    if (encoder2.count > 1) {
      writeVarUint(encoder2.encoder, encoder2.count - 2);
    }
  }
};
var UintOptRleEncoder = class {
  constructor() {
    this.encoder = new Encoder();
    this.s = 0;
    this.count = 0;
  }
  /**
   * @param {number} v
   */
  write(v) {
    if (this.s === v) {
      this.count++;
    } else {
      flushUintOptRleEncoder(this);
      this.count = 1;
      this.s = v;
    }
  }
  /**
   * Flush the encoded state and transform this to a Uint8Array.
   *
   * Note that this should only be called once.
   */
  toUint8Array() {
    flushUintOptRleEncoder(this);
    return toUint8Array(this.encoder);
  }
};
var flushIntDiffOptRleEncoder = (encoder2) => {
  if (encoder2.count > 0) {
    const encodedDiff = encoder2.diff * 2 + (encoder2.count === 1 ? 0 : 1);
    writeVarInt(encoder2.encoder, encodedDiff);
    if (encoder2.count > 1) {
      writeVarUint(encoder2.encoder, encoder2.count - 2);
    }
  }
};
var IntDiffOptRleEncoder = class {
  constructor() {
    this.encoder = new Encoder();
    this.s = 0;
    this.count = 0;
    this.diff = 0;
  }
  /**
   * @param {number} v
   */
  write(v) {
    if (this.diff === v - this.s) {
      this.s = v;
      this.count++;
    } else {
      flushIntDiffOptRleEncoder(this);
      this.count = 1;
      this.diff = v - this.s;
      this.s = v;
    }
  }
  /**
   * Flush the encoded state and transform this to a Uint8Array.
   *
   * Note that this should only be called once.
   */
  toUint8Array() {
    flushIntDiffOptRleEncoder(this);
    return toUint8Array(this.encoder);
  }
};
var StringEncoder = class {
  constructor() {
    this.sarr = [];
    this.s = "";
    this.lensE = new UintOptRleEncoder();
  }
  /**
   * @param {string} string
   */
  write(string) {
    this.s += string;
    if (this.s.length > 19) {
      this.sarr.push(this.s);
      this.s = "";
    }
    this.lensE.write(string.length);
  }
  toUint8Array() {
    const encoder2 = new Encoder();
    this.sarr.push(this.s);
    this.s = "";
    writeVarString(encoder2, this.sarr.join(""));
    writeUint8Array(encoder2, this.lensE.toUint8Array());
    return toUint8Array(encoder2);
  }
};

// node_modules/lib0/error.js
var create3 = (s) => new Error(s);
var methodUnimplemented = () => {
  throw create3("Method unimplemented");
};
var unexpectedCase = () => {
  throw create3("Unexpected case");
};

// node_modules/lib0/decoding.js
var errorUnexpectedEndOfArray = create3("Unexpected end of array");
var errorIntegerOutOfRange = create3("Integer out of Range");
var subarray = (arr, begin, len) => {
  if (begin < 0 || len < 0 || begin + len > arr.length) {
    throw errorUnexpectedEndOfArray;
  }
  return new Uint8Array(arr.buffer, arr.byteOffset + begin, len);
};
var subdataview = (arr, begin, len) => {
  if (begin < 0 || len < 0 || begin + len > arr.length) {
    throw errorUnexpectedEndOfArray;
  }
  return new DataView(arr.buffer, arr.byteOffset + begin, len);
};
var Decoder = class {
  /**
   * @param {Uint8Array<Buf>} uint8Array Binary data to decode
   */
  constructor(uint8Array) {
    this.arr = uint8Array;
    this.pos = 0;
  }
};
var createDecoder = (uint8Array) => new Decoder(uint8Array);
var hasContent = (decoder) => decoder.pos !== decoder.arr.length;
var readUint8Array = (decoder, len) => {
  const view = subarray(decoder.arr, decoder.pos, len);
  decoder.pos += len;
  return view;
};
var readVarUint8Array = (decoder) => readUint8Array(decoder, readVarUint(decoder));
var readUint8 = (decoder) => decoder.arr[decoder.pos++];
var readVarUint = (decoder) => {
  let num = 0;
  let mult = 1;
  const len = decoder.arr.length;
  while (decoder.pos < len) {
    const r = decoder.arr[decoder.pos++];
    num = num + (r & BITS7) * mult;
    mult *= 128;
    if (r < BIT8) {
      return num;
    }
    if (num > MAX_SAFE_INTEGER) {
      throw errorIntegerOutOfRange;
    }
  }
  throw errorUnexpectedEndOfArray;
};
var readVarInt = (decoder) => {
  let r = decoder.arr[decoder.pos++];
  let num = r & BITS6;
  let mult = 64;
  const sign = (r & BIT7) > 0 ? -1 : 1;
  if ((r & BIT8) === 0) {
    return sign * num;
  }
  const len = decoder.arr.length;
  while (decoder.pos < len) {
    r = decoder.arr[decoder.pos++];
    num = num + (r & BITS7) * mult;
    mult *= 128;
    if (r < BIT8) {
      return sign * num;
    }
    if (num > MAX_SAFE_INTEGER) {
      throw errorIntegerOutOfRange;
    }
  }
  throw errorUnexpectedEndOfArray;
};
var _readVarStringPolyfill = (decoder) => {
  let remainingLen = readVarUint(decoder);
  if (remainingLen === 0) {
    return "";
  } else {
    let encodedString = String.fromCodePoint(readUint8(decoder));
    if (--remainingLen < 100) {
      while (remainingLen--) {
        encodedString += String.fromCodePoint(readUint8(decoder));
      }
    } else {
      while (remainingLen > 0) {
        const nextLen = remainingLen < 1e4 ? remainingLen : 1e4;
        const bytes = decoder.arr.subarray(decoder.pos, decoder.pos + nextLen);
        decoder.pos += nextLen;
        encodedString += String.fromCodePoint.apply(
          null,
          /** @type {any} */
          bytes
        );
        remainingLen -= nextLen;
      }
    }
    return decodeURIComponent(escape(encodedString));
  }
};
var _readVarStringNative = (decoder) => (
  /** @type any */
  utf8TextDecoder.decode(readVarUint8Array(decoder))
);
var readVarString = utf8TextDecoder ? _readVarStringNative : _readVarStringPolyfill;
var readFromDataView = (decoder, len) => {
  const dv = subdataview(decoder.arr, decoder.pos, len);
  decoder.pos += len;
  return dv;
};
var readFloat32 = (decoder) => readFromDataView(decoder, 4).getFloat32(0, false);
var readFloat64 = (decoder) => readFromDataView(decoder, 8).getFloat64(0, false);
var readBigInt64 = (decoder) => (
  /** @type {any} */
  readFromDataView(decoder, 8).getBigInt64(0, false)
);
var readAnyLookupTable = [
  (decoder) => void 0,
  // CASE 127: undefined
  (decoder) => null,
  // CASE 126: null
  readVarInt,
  // CASE 125: integer
  readFloat32,
  // CASE 124: float32
  readFloat64,
  // CASE 123: float64
  readBigInt64,
  // CASE 122: bigint
  (decoder) => false,
  // CASE 121: boolean (false)
  (decoder) => true,
  // CASE 120: boolean (true)
  readVarString,
  // CASE 119: string
  (decoder) => {
    const len = readVarUint(decoder);
    const obj = {};
    for (let i2 = 0; i2 < len; i2++) {
      const key = readVarString(decoder);
      obj[key] = readAny(decoder);
    }
    return obj;
  },
  (decoder) => {
    const len = readVarUint(decoder);
    const arr = [];
    for (let i2 = 0; i2 < len; i2++) {
      arr.push(readAny(decoder));
    }
    return arr;
  },
  readVarUint8Array
  // CASE 116: Uint8Array
];
var readAny = (decoder) => readAnyLookupTable[127 - readUint8(decoder)](decoder);
var RleDecoder = class extends Decoder {
  /**
   * @param {Uint8Array} uint8Array
   * @param {function(Decoder):T} reader
   */
  constructor(uint8Array, reader) {
    super(uint8Array);
    this.reader = reader;
    this.s = null;
    this.count = 0;
  }
  read() {
    if (this.count === 0) {
      this.s = this.reader(this);
      if (hasContent(this)) {
        this.count = readVarUint(this) + 1;
      } else {
        this.count = -1;
      }
    }
    this.count--;
    return (
      /** @type {T} */
      this.s
    );
  }
};
var UintOptRleDecoder = class extends Decoder {
  /**
   * @param {Uint8Array} uint8Array
   */
  constructor(uint8Array) {
    super(uint8Array);
    this.s = 0;
    this.count = 0;
  }
  read() {
    if (this.count === 0) {
      this.s = readVarInt(this);
      const isNegative = isNegativeZero(this.s);
      this.count = 1;
      if (isNegative) {
        this.s = -this.s;
        this.count = readVarUint(this) + 2;
      }
    }
    this.count--;
    return (
      /** @type {number} */
      this.s
    );
  }
};
var IntDiffOptRleDecoder = class extends Decoder {
  /**
   * @param {Uint8Array} uint8Array
   */
  constructor(uint8Array) {
    super(uint8Array);
    this.s = 0;
    this.count = 0;
    this.diff = 0;
  }
  /**
   * @return {number}
   */
  read() {
    if (this.count === 0) {
      const diff = readVarInt(this);
      const hasCount = diff & 1;
      this.diff = floor(diff / 2);
      this.count = 1;
      if (hasCount) {
        this.count = readVarUint(this) + 2;
      }
    }
    this.s += this.diff;
    this.count--;
    return this.s;
  }
};
var StringDecoder = class {
  /**
   * @param {Uint8Array} uint8Array
   */
  constructor(uint8Array) {
    this.decoder = new UintOptRleDecoder(uint8Array);
    this.str = readVarString(this.decoder);
    this.spos = 0;
  }
  /**
   * @return {string}
   */
  read() {
    const end = this.spos + this.decoder.read();
    const res = this.str.slice(this.spos, end);
    this.spos = end;
    return res;
  }
};

// node_modules/lib0/webcrypto.js
var subtle = crypto.subtle;
var getRandomValues = crypto.getRandomValues.bind(crypto);

// node_modules/lib0/random.js
var uint32 = () => getRandomValues(new Uint32Array(1))[0];
var uuidv4Template = "10000000-1000-4000-8000" + -1e11;
var uuidv4 = () => uuidv4Template.replace(
  /[018]/g,
  /** @param {number} c */
  (c) => (c ^ uint32() & 15 >> c / 4).toString(16)
);

// node_modules/lib0/time.js
var getUnixTime = Date.now;

// node_modules/lib0/promise.js
var create4 = (f) => (
  /** @type {Promise<T>} */
  new Promise(f)
);
var all = Promise.all.bind(Promise);

// node_modules/lib0/conditions.js
var undefinedToNull = (v) => v === void 0 ? null : v;

// node_modules/lib0/storage.js
var VarStoragePolyfill = class {
  constructor() {
    this.map = /* @__PURE__ */ new Map();
  }
  /**
   * @param {string} key
   * @param {any} newValue
   */
  setItem(key, newValue) {
    this.map.set(key, newValue);
  }
  /**
   * @param {string} key
   */
  getItem(key) {
    return this.map.get(key);
  }
};
var _localStorage = new VarStoragePolyfill();
var usePolyfill = true;
try {
  if (typeof localStorage !== "undefined" && localStorage) {
    _localStorage = localStorage;
    usePolyfill = false;
  }
} catch (e) {
}
var varStorage = _localStorage;

// node_modules/lib0/trait/equality.js
var EqualityTraitSymbol = /* @__PURE__ */ Symbol("Equality");
var equals = (a, b) => a === b || !!a?.[EqualityTraitSymbol]?.(b) || false;

// node_modules/lib0/object.js
var isObject = (o) => typeof o === "object";
var assign = Object.assign;
var keys = Object.keys;
var forEach = (obj, f) => {
  for (const key in obj) {
    f(obj[key], key);
  }
};
var size = (obj) => keys(obj).length;
var isEmpty = (obj) => {
  for (const _k in obj) {
    return false;
  }
  return true;
};
var every2 = (obj, f) => {
  for (const key in obj) {
    if (!f(obj[key], key)) {
      return false;
    }
  }
  return true;
};
var hasProperty = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
var equalFlat = (a, b) => a === b || size(a) === size(b) && every2(a, (val, key) => (val !== void 0 || hasProperty(b, key)) && equals(b[key], val));
var freeze = Object.freeze;
var deepFreeze = (o) => {
  for (const key in o) {
    const c = o[key];
    if (typeof c === "object" || typeof c === "function") {
      deepFreeze(o[key]);
    }
  }
  return freeze(o);
};

// node_modules/lib0/function.js
var callAll = (fs, args2, i2 = 0) => {
  try {
    for (; i2 < fs.length; i2++) {
      fs[i2](...args2);
    }
  } finally {
    if (i2 < fs.length) {
      callAll(fs, args2, i2 + 1);
    }
  }
};
var id = (a) => a;
var equalityDeep = (a, b) => {
  if (a === b) {
    return true;
  }
  if (a == null || b == null || a.constructor !== b.constructor && (a.constructor || Object) !== (b.constructor || Object)) {
    return false;
  }
  if (a[EqualityTraitSymbol] != null) {
    return a[EqualityTraitSymbol](b);
  }
  switch (a.constructor) {
    case ArrayBuffer:
      a = new Uint8Array(a);
      b = new Uint8Array(b);
    // eslint-disable-next-line no-fallthrough
    case Uint8Array: {
      if (a.byteLength !== b.byteLength) {
        return false;
      }
      for (let i2 = 0; i2 < a.length; i2++) {
        if (a[i2] !== b[i2]) {
          return false;
        }
      }
      break;
    }
    case Set: {
      if (a.size !== b.size) {
        return false;
      }
      for (const value of a) {
        if (!b.has(value)) {
          return false;
        }
      }
      break;
    }
    case Map: {
      if (a.size !== b.size) {
        return false;
      }
      for (const key of a.keys()) {
        if (!b.has(key) || !equalityDeep(a.get(key), b.get(key))) {
          return false;
        }
      }
      break;
    }
    case void 0:
    case Object:
      if (size(a) !== size(b)) {
        return false;
      }
      for (const key in a) {
        if (!hasProperty(a, key) || !equalityDeep(a[key], b[key])) {
          return false;
        }
      }
      break;
    case Array:
      if (a.length !== b.length) {
        return false;
      }
      for (let i2 = 0; i2 < a.length; i2++) {
        if (!equalityDeep(a[i2], b[i2])) {
          return false;
        }
      }
      break;
    default:
      return false;
  }
  return true;
};
var isOneOf = (value, options) => options.includes(value);

// node_modules/lib0/environment.js
var isNode = typeof process !== "undefined" && process.release && /node|io\.js/.test(process.release.name) && Object.prototype.toString.call(typeof process !== "undefined" ? process : 0) === "[object process]";
var isMac = typeof navigator !== "undefined" ? /Mac/.test(navigator.platform) : false;
var params;
var args = [];
var computeParams = () => {
  if (params === void 0) {
    if (isNode) {
      params = create();
      const pargs = process.argv;
      let currParamName = null;
      for (let i2 = 0; i2 < pargs.length; i2++) {
        const parg = pargs[i2];
        if (parg[0] === "-") {
          if (currParamName !== null) {
            params.set(currParamName, "");
          }
          currParamName = parg;
        } else {
          if (currParamName !== null) {
            params.set(currParamName, parg);
            currParamName = null;
          } else {
            args.push(parg);
          }
        }
      }
      if (currParamName !== null) {
        params.set(currParamName, "");
      }
    } else if (typeof location === "object") {
      params = create();
      (location.search || "?").slice(1).split("&").forEach((kv) => {
        if (kv.length !== 0) {
          const [key, value] = kv.split("=");
          params.set(`--${fromCamelCase(key, "-")}`, value);
          params.set(`-${fromCamelCase(key, "-")}`, value);
        }
      });
    } else {
      params = create();
    }
  }
  return params;
};
var hasParam = (name) => computeParams().has(name);
var getVariable = (name) => isNode ? undefinedToNull(process.env[name.toUpperCase().replaceAll("-", "_")]) : undefinedToNull(varStorage.getItem(name));
var hasConf = (name) => hasParam("--" + name) || getVariable(name) !== null;
var production = hasConf("production");
var forceColor = isNode && isOneOf(process.env.FORCE_COLOR, ["true", "1", "2"]);
var supportsColor = forceColor || !hasParam("--no-colors") && // @todo deprecate --no-colors
!hasConf("no-color") && (!isNode || process.stdout.isTTY) && (!isNode || hasParam("--color") || getVariable("COLORTERM") !== null || (getVariable("TERM") || "").includes("color"));

// node_modules/lib0/buffer.js
var createUint8ArrayFromLen = (len) => new Uint8Array(len);
var copyUint8Array = (uint8Array) => {
  const newBuf = createUint8ArrayFromLen(uint8Array.byteLength);
  newBuf.set(uint8Array);
  return newBuf;
};

// node_modules/lib0/pair.js
var Pair = class {
  /**
   * @param {L} left
   * @param {R} right
   */
  constructor(left, right) {
    this.left = left;
    this.right = right;
  }
};
var create5 = (left, right) => new Pair(left, right);

// node_modules/lib0/prng.js
var bool = (gen) => gen.next() >= 0.5;
var int53 = (gen, min2, max3) => floor(gen.next() * (max3 + 1 - min2) + min2);
var int32 = (gen, min2, max3) => floor(gen.next() * (max3 + 1 - min2) + min2);
var int31 = (gen, min2, max3) => int32(gen, min2, max3);
var letter = (gen) => fromCharCode(int31(gen, 97, 122));
var word = (gen, minLen = 0, maxLen = 20) => {
  const len = int31(gen, minLen, maxLen);
  let str = "";
  for (let i2 = 0; i2 < len; i2++) {
    str += letter(gen);
  }
  return str;
};
var oneOf = (gen, array) => array[int31(gen, 0, array.length - 1)];

// node_modules/lib0/schema.js
var schemaSymbol = /* @__PURE__ */ Symbol("0schema");
var ValidationError = class {
  constructor() {
    this._rerrs = [];
  }
  /**
   * @param {string?} path
   * @param {string} expected
   * @param {string} has
   * @param {string?} message
   */
  extend(path, expected, has, message = null) {
    this._rerrs.push({ path, expected, has, message });
  }
  toString() {
    const s = [];
    for (let i2 = this._rerrs.length - 1; i2 > 0; i2--) {
      const r = this._rerrs[i2];
      s.push(repeat(" ", (this._rerrs.length - i2) * 2) + `${r.path != null ? `[${r.path}] ` : ""}${r.has} doesn't match ${r.expected}. ${r.message}`);
    }
    return s.join("\n");
  }
};
var shapeExtends = (a, b) => {
  if (a === b) return true;
  if (a == null || b == null || a.constructor !== b.constructor) return false;
  if (a[EqualityTraitSymbol]) return equals(a, b);
  if (isArray(a)) {
    return every(
      a,
      (aitem) => some(b, (bitem) => shapeExtends(aitem, bitem))
    );
  } else if (isObject(a)) {
    return every2(
      a,
      (aitem, akey) => shapeExtends(aitem, b[akey])
    );
  }
  return false;
};
var Schema = class {
  /**
   * @param {Schema<any>} other
   */
  extends(other) {
    let [a, b] = [
      /** @type {any} */
      this.shape,
      /** @type {any} */
      other.shape
    ];
    if (
      /** @type {typeof Schema<any>} */
      this.constructor._dilutes
    ) [b, a] = [a, b];
    return shapeExtends(a, b);
  }
  /**
   * Overwrite this when necessary. By default, we only check the `shape` property which every shape
   * should have.
   * @param {Schema<any>} other
   */
  equals(other) {
    return this.constructor === other.constructor && equalityDeep(this.shape, other.shape);
  }
  [schemaSymbol]() {
    return true;
  }
  /**
   * @param {object} other
   */
  [EqualityTraitSymbol](other) {
    return this.equals(
      /** @type {any} */
      other
    );
  }
  /**
   * Use `schema.validate(obj)` with a typed parameter that is already of typed to be an instance of
   * Schema. Validate will check the structure of the parameter and return true iff the instance
   * really is an instance of Schema.
   *
   * @param {T} o
   * @return {boolean}
   */
  validate(o) {
    return this.check(o);
  }
  /* c8 ignore start */
  /**
   * Similar to validate, but this method accepts untyped parameters.
   *
   * @param {any} _o
   * @param {ValidationError} [_err]
   * @return {_o is T}
   */
  check(_o, _err) {
    methodUnimplemented();
  }
  /* c8 ignore stop */
  /**
   * @type {Schema<T?>}
   */
  get nullable() {
    return $union(this, $null);
  }
  /**
   * @type {$Optional<Schema<T>>}
   */
  get optional() {
    return new $Optional(
      /** @type {Schema<T>} */
      this
    );
  }
  /**
   * Cast a variable to a specific type. Returns the casted value, or throws an exception otherwise.
   * Use this if you know that the type is of a specific type and you just want to convince the type
   * system.
   *
   * **Do not rely on these error messages!**
   * Performs an assertion check only if not in a production environment.
   *
   * @template OO
   * @param {OO} o
   * @return {Extract<OO, T> extends never ? T : (OO extends Array<never> ? T : Extract<OO,T>)}
   */
  cast(o) {
    assert(o, this);
    return (
      /** @type {any} */
      o
    );
  }
  /**
   * EXPECTO PATRONUM!! 🪄
   * This function protects against type errors. Though it may not work in the real world.
   *
   * "After all this time?"
   * "Always." - Snape, talking about type safety
   *
   * Ensures that a variable is a a specific type. Returns the value, or throws an exception if the assertion check failed.
   * Use this if you know that the type is of a specific type and you just want to convince the type
   * system.
   *
   * Can be useful when defining lambdas: `s.lambda(s.$number, s.$void).expect((n) => n + 1)`
   *
   * **Do not rely on these error messages!**
   * Performs an assertion check if not in a production environment.
   *
   * @param {T} o
   * @return {o extends T ? T : never}
   */
  expect(o) {
    assert(o, this);
    return o;
  }
};
// this.shape must not be defined on Schema. Otherwise typecheck on metatypes (e.g. $$object) won't work as expected anymore
/**
 * If true, the more things are added to the shape the more objects this schema will accept (e.g.
 * union). By default, the more objects are added, the the fewer objects this schema will accept.
 * @protected
 */
__publicField(Schema, "_dilutes", false);
var $ConstructedBy = class extends Schema {
  /**
   * @param {C} c
   * @param {((o:Instance<C>)=>boolean)|null} check
   */
  constructor(c, check) {
    super();
    this.shape = c;
    this._c = check;
  }
  /**
   * @param {any} o
   * @param {ValidationError} [err]
   * @return {o is C extends ((...args:any[]) => infer T) ? T : (C extends (new (...args:any[]) => any) ? InstanceType<C> : never)} o
   */
  check(o, err2 = void 0) {
    const c = o?.constructor === this.shape && (this._c == null || this._c(o));
    !c && err2?.extend(null, this.shape.name, o?.constructor.name, o?.constructor !== this.shape ? "Constructor match failed" : "Check failed");
    return c;
  }
};
var $constructedBy = (c, check = null) => new $ConstructedBy(c, check);
var $$constructedBy = $constructedBy($ConstructedBy);
var $Custom = class extends Schema {
  /**
   * @param {(o:any) => boolean} check
   */
  constructor(check) {
    super();
    this.shape = check;
  }
  /**
   * @param {any} o
   * @param {ValidationError} err
   * @return {o is any}
   */
  check(o, err2) {
    const c = this.shape(o);
    !c && err2?.extend(null, "custom prop", o?.constructor.name, "failed to check custom prop");
    return c;
  }
};
var $custom = (check) => new $Custom(check);
var $$custom = $constructedBy($Custom);
var $Literal = class extends Schema {
  /**
   * @param {Array<T>} literals
   */
  constructor(literals) {
    super();
    this.shape = literals;
  }
  /**
   *
   * @param {any} o
   * @param {ValidationError} [err]
   * @return {o is T}
   */
  check(o, err2) {
    const c = this.shape.some((a) => a === o);
    !c && err2?.extend(null, this.shape.join(" | "), o.toString());
    return c;
  }
};
var $literal = (...literals) => new $Literal(literals);
var $$literal = $constructedBy($Literal);
var _regexEscape = (
  /** @type {any} */
  RegExp.escape || /** @type {(str:string) => string} */
  ((str) => str.replace(/[().|&,$^[\]]/g, (s) => "\\" + s))
);
var _schemaStringTemplateToRegex = (s) => {
  if ($string.check(s)) {
    return [_regexEscape(s)];
  }
  if ($$literal.check(s)) {
    return (
      /** @type {Array<string|number>} */
      s.shape.map((v) => v + "")
    );
  }
  if ($$number.check(s)) {
    return ["[+-]?\\d+.?\\d*"];
  }
  if ($$string.check(s)) {
    return [".*"];
  }
  if ($$union.check(s)) {
    return s.shape.map(_schemaStringTemplateToRegex).flat(1);
  }
  unexpectedCase();
};
var $StringTemplate = class extends Schema {
  /**
   * @param {T} shape
   */
  constructor(shape) {
    super();
    this.shape = shape;
    this._r = new RegExp("^" + shape.map(_schemaStringTemplateToRegex).map((opts) => `(${opts.join("|")})`).join("") + "$");
  }
  /**
   * @param {any} o
   * @param {ValidationError} [err]
   * @return {o is CastStringTemplateArgsToTemplate<T>}
   */
  check(o, err2) {
    const c = this._r.exec(o) != null;
    !c && err2?.extend(null, this._r.toString(), o.toString(), "String doesn't match string template.");
    return c;
  }
};
var $$stringTemplate = $constructedBy($StringTemplate);
var isOptionalSymbol = /* @__PURE__ */ Symbol("optional");
var $Optional = class extends Schema {
  /**
   * @param {S} shape
   */
  constructor(shape) {
    super();
    this.shape = shape;
  }
  /**
   * @param {any} o
   * @param {ValidationError} [err]
   * @return {o is (Unwrap<S>|undefined)}
   */
  check(o, err2) {
    const c = o === void 0 || this.shape.check(o);
    !c && err2?.extend(null, "undefined (optional)", "()");
    return c;
  }
  get [isOptionalSymbol]() {
    return true;
  }
};
var $$optional = $constructedBy($Optional);
var $Never = class extends Schema {
  /**
   * @param {any} _o
   * @param {ValidationError} [err]
   * @return {_o is never}
   */
  check(_o, err2) {
    err2?.extend(null, "never", typeof _o);
    return false;
  }
};
var $never = new $Never();
var $$never = $constructedBy($Never);
var _$Object = class _$Object extends Schema {
  /**
   * @param {S} shape
   * @param {boolean} partial
   */
  constructor(shape, partial = false) {
    super();
    this.shape = shape;
    this._isPartial = partial;
  }
  /**
   * @type {Schema<Partial<$ObjectToType<S>>>}
   */
  get partial() {
    return new _$Object(this.shape, true);
  }
  /**
   * @param {any} o
   * @param {ValidationError} err
   * @return {o is $ObjectToType<S>}
   */
  check(o, err2) {
    if (o == null) {
      err2?.extend(null, "object", "null");
      return false;
    }
    return every2(this.shape, (vv, vk) => {
      const c = this._isPartial && !hasProperty(o, vk) || vv.check(o[vk], err2);
      !c && err2?.extend(vk.toString(), vv.toString(), typeof o[vk], "Object property does not match");
      return c;
    });
  }
};
__publicField(_$Object, "_dilutes", true);
var $Object = _$Object;
var $object = (def) => (
  /** @type {any} */
  new $Object(def)
);
var $$object = $constructedBy($Object);
var $objectAny = $custom((o) => o != null && (o.constructor === Object || o.constructor == null));
var $Record = class extends Schema {
  /**
   * @param {Keys} keys
   * @param {Values} values
   */
  constructor(keys2, values) {
    super();
    this.shape = {
      keys: keys2,
      values
    };
  }
  /**
   * @param {any} o
   * @param {ValidationError} err
   * @return {o is { [key in Unwrap<Keys>]: Unwrap<Values> }}
   */
  check(o, err2) {
    return o != null && every2(o, (vv, vk) => {
      const ck = this.shape.keys.check(vk, err2);
      !ck && err2?.extend(vk + "", "Record", typeof o, ck ? "Key doesn't match schema" : "Value doesn't match value");
      return ck && this.shape.values.check(vv, err2);
    });
  }
};
var $record = (keys2, values) => new $Record(keys2, values);
var $$record = $constructedBy($Record);
var $Tuple = class extends Schema {
  /**
   * @param {S} shape
   */
  constructor(shape) {
    super();
    this.shape = shape;
  }
  /**
   * @param {any} o
   * @param {ValidationError} err
   * @return {o is { [K in keyof S]: S[K] extends Schema<infer Type> ? Type : never }}
   */
  check(o, err2) {
    return o != null && every2(this.shape, (vv, vk) => {
      const c = (
        /** @type {Schema<any>} */
        vv.check(o[vk], err2)
      );
      !c && err2?.extend(vk.toString(), "Tuple", typeof vv);
      return c;
    });
  }
};
var $tuple = (...def) => new $Tuple(def);
var $$tuple = $constructedBy($Tuple);
var $Array = class extends Schema {
  /**
   * @param {Array<S>} v
   */
  constructor(v) {
    super();
    this.shape = v.length === 1 ? v[0] : new $Union(v);
  }
  /**
   * @param {any} o
   * @param {ValidationError} [err]
   * @return {o is Array<S extends Schema<infer T> ? T : never>} o
   */
  check(o, err2) {
    const c = isArray(o) && every(o, (oi) => this.shape.check(oi));
    !c && err2?.extend(null, "Array", "");
    return c;
  }
};
var $array = (...def) => new $Array(def);
var $$array = $constructedBy($Array);
var $arrayAny = $custom((o) => isArray(o));
var $InstanceOf = class extends Schema {
  /**
   * @param {new (...args:any) => T} constructor
   * @param {((o:T) => boolean)|null} check
   */
  constructor(constructor, check) {
    super();
    this.shape = constructor;
    this._c = check;
  }
  /**
   * @param {any} o
   * @param {ValidationError} err
   * @return {o is T}
   */
  check(o, err2) {
    const c = o instanceof this.shape && (this._c == null || this._c(o));
    !c && err2?.extend(null, this.shape.name, o?.constructor.name);
    return c;
  }
};
var $instanceOf = (c, check = null) => new $InstanceOf(c, check);
var $$instanceOf = $constructedBy($InstanceOf);
var $$schema = $instanceOf(Schema);
var $Lambda = class extends Schema {
  /**
   * @param {Args} args
   */
  constructor(args2) {
    super();
    this.len = args2.length - 1;
    this.args = $tuple(...args2.slice(-1));
    this.res = args2[this.len];
  }
  /**
   * @param {any} f
   * @param {ValidationError} err
   * @return {f is _LArgsToLambdaDef<Args>}
   */
  check(f, err2) {
    const c = f.constructor === Function && f.length <= this.len;
    !c && err2?.extend(null, "function", typeof f);
    return c;
  }
};
var $$lambda = $constructedBy($Lambda);
var $function = $custom((o) => typeof o === "function");
var $Intersection = class extends Schema {
  /**
   * @param {T} v
   */
  constructor(v) {
    super();
    this.shape = v;
  }
  /**
   * @param {any} o
   * @param {ValidationError} [err]
   * @return {o is Intersect<UnwrapArray<T>>}
   */
  check(o, err2) {
    const c = every(this.shape, (check) => check.check(o, err2));
    !c && err2?.extend(null, "Intersectinon", typeof o);
    return c;
  }
};
var $$intersect = $constructedBy($Intersection, (o) => o.shape.length > 0);
var $Union = class extends Schema {
  /**
   * @param {Array<Schema<S>>} v
   */
  constructor(v) {
    super();
    this.shape = v;
  }
  /**
   * @param {any} o
   * @param {ValidationError} [err]
   * @return {o is S}
   */
  check(o, err2) {
    const c = some(this.shape, (vv) => vv.check(o, err2));
    err2?.extend(null, "Union", typeof o);
    return c;
  }
};
__publicField($Union, "_dilutes", true);
var $union = (...schemas) => schemas.findIndex(($s) => $$union.check($s)) >= 0 ? $union(...schemas.map(($s) => $($s)).map(($s) => $$union.check($s) ? $s.shape : [$s]).flat(1)) : schemas.length === 1 ? schemas[0] : new $Union(schemas);
var $$union = (
  /** @type {Schema<$Union<any>>} */
  $constructedBy($Union)
);
var _t = () => true;
var $any = $custom(_t);
var $$any = (
  /** @type {Schema<Schema<any>>} */
  $constructedBy($Custom, (o) => o.shape === _t)
);
var $bigint = $custom((o) => typeof o === "bigint");
var $$bigint = (
  /** @type {Schema<Schema<BigInt>>} */
  $custom((o) => o === $bigint)
);
var $symbol = $custom((o) => typeof o === "symbol");
var $$symbol = (
  /** @type {Schema<Schema<Symbol>>} */
  $custom((o) => o === $symbol)
);
var $number = $custom((o) => typeof o === "number");
var $$number = (
  /** @type {Schema<Schema<number>>} */
  $custom((o) => o === $number)
);
var $string = $custom((o) => typeof o === "string");
var $$string = (
  /** @type {Schema<Schema<string>>} */
  $custom((o) => o === $string)
);
var $boolean = $custom((o) => typeof o === "boolean");
var $$boolean = (
  /** @type {Schema<Schema<Boolean>>} */
  $custom((o) => o === $boolean)
);
var $undefined = $literal(void 0);
var $$undefined = (
  /** @type {Schema<Schema<undefined>>} */
  $constructedBy($Literal, (o) => o.shape.length === 1 && o.shape[0] === void 0)
);
var $void = $literal(void 0);
var $null = $literal(null);
var $$null = (
  /** @type {Schema<Schema<null>>} */
  $constructedBy($Literal, (o) => o.shape.length === 1 && o.shape[0] === null)
);
var $uint8Array = $constructedBy(Uint8Array);
var $$uint8Array = (
  /** @type {Schema<Schema<Uint8Array>>} */
  $constructedBy($ConstructedBy, (o) => o.shape === Uint8Array)
);
var $primitive = $union($number, $string, $null, $undefined, $bigint, $boolean, $symbol);
var $json = (() => {
  const $jsonArr = (
    /** @type {$Array<$any>} */
    $array($any)
  );
  const $jsonRecord = (
    /** @type {$Record<$string,$any>} */
    $record($string, $any)
  );
  const $json2 = $union($number, $string, $null, $boolean, $jsonArr, $jsonRecord);
  $jsonArr.shape = $json2;
  $jsonRecord.shape.values = $json2;
  return $json2;
})();
var $ = (o) => {
  if ($$schema.check(o)) {
    return (
      /** @type {any} */
      o
    );
  } else if ($objectAny.check(o)) {
    const o2 = {};
    for (const k in o) {
      o2[k] = $(o[k]);
    }
    return (
      /** @type {any} */
      $object(o2)
    );
  } else if ($arrayAny.check(o)) {
    return (
      /** @type {any} */
      $union(...o.map($))
    );
  } else if ($primitive.check(o)) {
    return (
      /** @type {any} */
      $literal(o)
    );
  } else if ($function.check(o)) {
    return (
      /** @type {any} */
      $constructedBy(
        /** @type {any} */
        o
      )
    );
  }
  unexpectedCase();
};
var assert = production ? () => {
} : (o, schema) => {
  const err2 = new ValidationError();
  if (!schema.check(o, err2)) {
    throw create3(`Expected value to be of type ${schema.constructor.name}.
${err2.toString()}`);
  }
};
var PatternMatcher = class {
  /**
   * @param {Schema<State>} [$state]
   */
  constructor($state) {
    this.patterns = [];
    this.$state = $state;
  }
  /**
   * @template P
   * @template R
   * @param {P} pattern
   * @param {(o:NoInfer<Unwrap<ReadSchema<P>>>,s:State)=>R} handler
   * @return {PatternMatcher<State,Patterns|Pattern<Unwrap<ReadSchema<P>>,R>>}
   */
  if(pattern, handler) {
    this.patterns.push({ if: $(pattern), h: handler });
    return this;
  }
  /**
   * @template R
   * @param {(o:any,s:State)=>R} h
   */
  else(h) {
    return this.if($any, h);
  }
  /**
   * @return {State extends undefined
   *   ? <In extends Unwrap<Patterns['if']>>(o:In,state?:undefined)=>PatternMatchResult<Patterns,In>
   *   : <In extends Unwrap<Patterns['if']>>(o:In,state:State)=>PatternMatchResult<Patterns,In>}
   */
  done() {
    return (
      /** @type {any} */
      (o, s) => {
        for (let i2 = 0; i2 < this.patterns.length; i2++) {
          const p = this.patterns[i2];
          if (p.if.check(o)) {
            return p.h(o, s);
          }
        }
        throw create3("Unhandled pattern");
      }
    );
  }
};
var match = (state) => new PatternMatcher(
  /** @type {any} */
  state
);
var _random = (
  /** @type {any} */
  match(
    /** @type {Schema<prng.PRNG>} */
    $any
  ).if($$number, (_o, gen) => int53(gen, MIN_SAFE_INTEGER, MAX_SAFE_INTEGER)).if($$string, (_o, gen) => word(gen)).if($$boolean, (_o, gen) => bool(gen)).if($$bigint, (_o, gen) => BigInt(int53(gen, MIN_SAFE_INTEGER, MAX_SAFE_INTEGER))).if($$union, (o, gen) => random(gen, oneOf(gen, o.shape))).if($$object, (o, gen) => {
    const res = {};
    for (const k in o.shape) {
      let prop = o.shape[k];
      if ($$optional.check(prop)) {
        if (bool(gen)) {
          continue;
        }
        prop = prop.shape;
      }
      res[k] = _random(prop, gen);
    }
    return res;
  }).if($$array, (o, gen) => {
    const arr = [];
    const n = int32(gen, 0, 42);
    for (let i2 = 0; i2 < n; i2++) {
      arr.push(random(gen, o.shape));
    }
    return arr;
  }).if($$literal, (o, gen) => {
    return oneOf(gen, o.shape);
  }).if($$null, (o, gen) => {
    return null;
  }).if($$lambda, (o, gen) => {
    const res = random(gen, o.res);
    return () => res;
  }).if($$any, (o, gen) => random(gen, oneOf(gen, [
    $number,
    $string,
    $null,
    $undefined,
    $bigint,
    $boolean,
    $array($number),
    $record($union("a", "b", "c"), $number)
  ]))).if($$record, (o, gen) => {
    const res = {};
    const keysN = int53(gen, 0, 3);
    for (let i2 = 0; i2 < keysN; i2++) {
      const key = random(gen, o.shape.keys);
      const val = random(gen, o.shape.values);
      res[key] = val;
    }
    return res;
  }).done()
);
var random = (gen, schema) => (
  /** @type {any} */
  _random($(schema), gen)
);

// node_modules/lib0/dom.js
var doc = (
  /** @type {Document} */
  typeof document !== "undefined" ? document : {}
);
var $fragment = $custom((el) => el.nodeType === DOCUMENT_FRAGMENT_NODE);
var domParser = (
  /** @type {DOMParser} */
  typeof DOMParser !== "undefined" ? new DOMParser() : null
);
var $element = $custom((el) => el.nodeType === ELEMENT_NODE);
var $text = $custom((el) => el.nodeType === TEXT_NODE);
var mapToStyleString = (m) => map(m, (value, key) => `${key}:${value};`).join("");
var ELEMENT_NODE = doc.ELEMENT_NODE;
var TEXT_NODE = doc.TEXT_NODE;
var CDATA_SECTION_NODE = doc.CDATA_SECTION_NODE;
var COMMENT_NODE = doc.COMMENT_NODE;
var DOCUMENT_NODE = doc.DOCUMENT_NODE;
var DOCUMENT_TYPE_NODE = doc.DOCUMENT_TYPE_NODE;
var DOCUMENT_FRAGMENT_NODE = doc.DOCUMENT_FRAGMENT_NODE;
var $node = $custom((el) => el.nodeType === DOCUMENT_NODE);

// node_modules/lib0/symbol.js
var create6 = Symbol;

// node_modules/lib0/logging.common.js
var BOLD = create6();
var UNBOLD = create6();
var BLUE = create6();
var GREY = create6();
var GREEN = create6();
var RED = create6();
var PURPLE = create6();
var ORANGE = create6();
var UNCOLOR = create6();
var computeNoColorLoggingArgs = (args2) => {
  if (args2.length === 1 && args2[0]?.constructor === Function) {
    args2 = /** @type {Array<string|Symbol|Object|number>} */
    /** @type {[function]} */
    args2[0]();
  }
  const strBuilder = [];
  const logArgs = [];
  let i2 = 0;
  for (; i2 < args2.length; i2++) {
    const arg = args2[i2];
    if (arg === void 0) {
      break;
    } else if (arg.constructor === String || arg.constructor === Number) {
      strBuilder.push(arg);
    } else if (arg.constructor === Object) {
      break;
    }
  }
  if (i2 > 0) {
    logArgs.push(strBuilder.join(""));
  }
  for (; i2 < args2.length; i2++) {
    const arg = args2[i2];
    if (!(arg instanceof Symbol)) {
      logArgs.push(arg);
    }
  }
  return logArgs;
};
var lastLoggingTime = getUnixTime();

// node_modules/lib0/logging.js
var _browserStyleMap = {
  [BOLD]: create5("font-weight", "bold"),
  [UNBOLD]: create5("font-weight", "normal"),
  [BLUE]: create5("color", "blue"),
  [GREEN]: create5("color", "green"),
  [GREY]: create5("color", "grey"),
  [RED]: create5("color", "red"),
  [PURPLE]: create5("color", "purple"),
  [ORANGE]: create5("color", "orange"),
  // not well supported in chrome when debugging node with inspector - TODO: deprecate
  [UNCOLOR]: create5("color", "black")
};
var computeBrowserLoggingArgs = (args2) => {
  if (args2.length === 1 && args2[0]?.constructor === Function) {
    args2 = /** @type {Array<string|Symbol|Object|number>} */
    /** @type {[function]} */
    args2[0]();
  }
  const strBuilder = [];
  const styles = [];
  const currentStyle = create();
  let logArgs = [];
  let i2 = 0;
  for (; i2 < args2.length; i2++) {
    const arg = args2[i2];
    const style = _browserStyleMap[arg];
    if (style !== void 0) {
      currentStyle.set(style.left, style.right);
    } else {
      if (arg === void 0) {
        break;
      }
      if (arg.constructor === String || arg.constructor === Number) {
        const style2 = mapToStyleString(currentStyle);
        if (i2 > 0 || style2.length > 0) {
          strBuilder.push("%c" + arg);
          styles.push(style2);
        } else {
          strBuilder.push(arg);
        }
      } else {
        break;
      }
    }
  }
  if (i2 > 0) {
    logArgs = styles;
    logArgs.unshift(strBuilder.join(""));
  }
  for (; i2 < args2.length; i2++) {
    const arg = args2[i2];
    if (!(arg instanceof Symbol)) {
      logArgs.push(arg);
    }
  }
  return logArgs;
};
var computeLoggingArgs = supportsColor ? computeBrowserLoggingArgs : computeNoColorLoggingArgs;
var print = (...args2) => {
  console.log(...computeLoggingArgs(args2));
  vconsoles.forEach((vc) => vc.print(args2));
};
var warn = (...args2) => {
  console.warn(...computeLoggingArgs(args2));
  args2.unshift(ORANGE);
  vconsoles.forEach((vc) => vc.print(args2));
};
var vconsoles = create2();

// node_modules/lib0/iterator.js
var createIterator = (next) => ({
  /**
   * @return {IterableIterator<T>}
   */
  [Symbol.iterator]() {
    return this;
  },
  // @ts-ignore
  next
});
var iteratorFilter = (iterator, filter) => createIterator(() => {
  let res;
  do {
    res = iterator.next();
  } while (!res.done && !filter(res.value));
  return res;
});
var iteratorMap = (iterator, fmap) => createIterator(() => {
  const { done, value } = iterator.next();
  return { done, value: done ? void 0 : fmap(value) };
});

// node_modules/yjs/dist/yjs.mjs
var DeleteItem = class {
  /**
   * @param {number} clock
   * @param {number} len
   */
  constructor(clock, len) {
    this.clock = clock;
    this.len = len;
  }
};
var DeleteSet = class {
  constructor() {
    this.clients = /* @__PURE__ */ new Map();
  }
};
var iterateDeletedStructs = (transaction, ds, f) => ds.clients.forEach((deletes, clientid) => {
  const structs = (
    /** @type {Array<GC|Item>} */
    transaction.doc.store.clients.get(clientid)
  );
  if (structs != null) {
    const lastStruct = structs[structs.length - 1];
    const clockState = lastStruct.id.clock + lastStruct.length;
    for (let i2 = 0, del = deletes[i2]; i2 < deletes.length && del.clock < clockState; del = deletes[++i2]) {
      iterateStructs(transaction, structs, del.clock, del.len, f);
    }
  }
});
var findIndexDS = (dis, clock) => {
  let left = 0;
  let right = dis.length - 1;
  while (left <= right) {
    const midindex = floor((left + right) / 2);
    const mid = dis[midindex];
    const midclock = mid.clock;
    if (midclock <= clock) {
      if (clock < midclock + mid.len) {
        return midindex;
      }
      left = midindex + 1;
    } else {
      right = midindex - 1;
    }
  }
  return null;
};
var isDeleted = (ds, id2) => {
  const dis = ds.clients.get(id2.client);
  return dis !== void 0 && findIndexDS(dis, id2.clock) !== null;
};
var sortAndMergeDeleteSet = (ds) => {
  ds.clients.forEach((dels) => {
    dels.sort((a, b) => a.clock - b.clock);
    let i2, j;
    for (i2 = 1, j = 1; i2 < dels.length; i2++) {
      const left = dels[j - 1];
      const right = dels[i2];
      if (left.clock + left.len >= right.clock) {
        dels[j - 1] = new DeleteItem(left.clock, max(left.len, right.clock + right.len - left.clock));
      } else {
        if (j < i2) {
          dels[j] = right;
        }
        j++;
      }
    }
    dels.length = j;
  });
};
var mergeDeleteSets = (dss) => {
  const merged = new DeleteSet();
  for (let dssI = 0; dssI < dss.length; dssI++) {
    dss[dssI].clients.forEach((delsLeft, client) => {
      if (!merged.clients.has(client)) {
        const dels = delsLeft.slice();
        for (let i2 = dssI + 1; i2 < dss.length; i2++) {
          appendTo(dels, dss[i2].clients.get(client) || []);
        }
        merged.clients.set(client, dels);
      }
    });
  }
  sortAndMergeDeleteSet(merged);
  return merged;
};
var addToDeleteSet = (ds, client, clock, length2) => {
  setIfUndefined(ds.clients, client, () => (
    /** @type {Array<DeleteItem>} */
    []
  )).push(new DeleteItem(clock, length2));
};
var createDeleteSet = () => new DeleteSet();
var createDeleteSetFromStructStore = (ss) => {
  const ds = createDeleteSet();
  ss.clients.forEach((structs, client) => {
    const dsitems = [];
    for (let i2 = 0; i2 < structs.length; i2++) {
      const struct = structs[i2];
      if (struct.deleted) {
        const clock = struct.id.clock;
        let len = struct.length;
        if (i2 + 1 < structs.length) {
          for (let next = structs[i2 + 1]; i2 + 1 < structs.length && next.deleted; next = structs[++i2 + 1]) {
            len += next.length;
          }
        }
        dsitems.push(new DeleteItem(clock, len));
      }
    }
    if (dsitems.length > 0) {
      ds.clients.set(client, dsitems);
    }
  });
  return ds;
};
var writeDeleteSet = (encoder2, ds) => {
  writeVarUint(encoder2.restEncoder, ds.clients.size);
  from(ds.clients.entries()).sort((a, b) => b[0] - a[0]).forEach(([client, dsitems]) => {
    encoder2.resetDsCurVal();
    writeVarUint(encoder2.restEncoder, client);
    const len = dsitems.length;
    writeVarUint(encoder2.restEncoder, len);
    for (let i2 = 0; i2 < len; i2++) {
      const item = dsitems[i2];
      encoder2.writeDsClock(item.clock);
      encoder2.writeDsLen(item.len);
    }
  });
};
var readDeleteSet = (decoder) => {
  const ds = new DeleteSet();
  const numClients = readVarUint(decoder.restDecoder);
  for (let i2 = 0; i2 < numClients; i2++) {
    decoder.resetDsCurVal();
    const client = readVarUint(decoder.restDecoder);
    const numberOfDeletes = readVarUint(decoder.restDecoder);
    if (numberOfDeletes > 0) {
      const dsField = setIfUndefined(ds.clients, client, () => (
        /** @type {Array<DeleteItem>} */
        []
      ));
      for (let i3 = 0; i3 < numberOfDeletes; i3++) {
        dsField.push(new DeleteItem(decoder.readDsClock(), decoder.readDsLen()));
      }
    }
  }
  return ds;
};
var readAndApplyDeleteSet = (decoder, transaction, store) => {
  const unappliedDS = new DeleteSet();
  const numClients = readVarUint(decoder.restDecoder);
  for (let i2 = 0; i2 < numClients; i2++) {
    decoder.resetDsCurVal();
    const client = readVarUint(decoder.restDecoder);
    const numberOfDeletes = readVarUint(decoder.restDecoder);
    const structs = store.clients.get(client) || [];
    const state = getState(store, client);
    for (let i3 = 0; i3 < numberOfDeletes; i3++) {
      const clock = decoder.readDsClock();
      const clockEnd = clock + decoder.readDsLen();
      if (clock < state) {
        if (state < clockEnd) {
          addToDeleteSet(unappliedDS, client, state, clockEnd - state);
        }
        let index = findIndexSS(structs, clock);
        let struct = structs[index];
        if (!struct.deleted && struct.id.clock < clock) {
          structs.splice(index + 1, 0, splitItem(transaction, struct, clock - struct.id.clock));
          index++;
        }
        while (index < structs.length) {
          struct = structs[index++];
          if (struct.id.clock < clockEnd) {
            if (!struct.deleted) {
              if (clockEnd < struct.id.clock + struct.length) {
                structs.splice(index, 0, splitItem(transaction, struct, clockEnd - struct.id.clock));
              }
              struct.delete(transaction);
            }
          } else {
            break;
          }
        }
      } else {
        addToDeleteSet(unappliedDS, client, clock, clockEnd - clock);
      }
    }
  }
  if (unappliedDS.clients.size > 0) {
    const ds = new UpdateEncoderV2();
    writeVarUint(ds.restEncoder, 0);
    writeDeleteSet(ds, unappliedDS);
    return ds.toUint8Array();
  }
  return null;
};
var generateNewClientId = uint32;
var Doc = class _Doc extends ObservableV2 {
  /**
   * @param {DocOpts} opts configuration
   */
  constructor({ guid = uuidv4(), collectionid = null, gc = true, gcFilter = () => true, meta = null, autoLoad = false, shouldLoad = true } = {}) {
    super();
    this.gc = gc;
    this.gcFilter = gcFilter;
    this.clientID = generateNewClientId();
    this.guid = guid;
    this.collectionid = collectionid;
    this.share = /* @__PURE__ */ new Map();
    this.store = new StructStore();
    this._transaction = null;
    this._transactionCleanups = [];
    this.subdocs = /* @__PURE__ */ new Set();
    this._item = null;
    this.shouldLoad = shouldLoad;
    this.autoLoad = autoLoad;
    this.meta = meta;
    this.isLoaded = false;
    this.isSynced = false;
    this.isDestroyed = false;
    this.whenLoaded = create4((resolve) => {
      this.on("load", () => {
        this.isLoaded = true;
        resolve(this);
      });
    });
    const provideSyncedPromise = () => create4((resolve) => {
      const eventHandler = (isSynced) => {
        if (isSynced === void 0 || isSynced === true) {
          this.off("sync", eventHandler);
          resolve();
        }
      };
      this.on("sync", eventHandler);
    });
    this.on("sync", (isSynced) => {
      if (isSynced === false && this.isSynced) {
        this.whenSynced = provideSyncedPromise();
      }
      this.isSynced = isSynced === void 0 || isSynced === true;
      if (this.isSynced && !this.isLoaded) {
        this.emit("load", [this]);
      }
    });
    this.whenSynced = provideSyncedPromise();
  }
  /**
   * Notify the parent document that you request to load data into this subdocument (if it is a subdocument).
   *
   * `load()` might be used in the future to request any provider to load the most current data.
   *
   * It is safe to call `load()` multiple times.
   */
  load() {
    const item = this._item;
    if (item !== null && !this.shouldLoad) {
      transact(
        /** @type {any} */
        item.parent.doc,
        (transaction) => {
          transaction.subdocsLoaded.add(this);
        },
        null,
        true
      );
    }
    this.shouldLoad = true;
  }
  getSubdocs() {
    return this.subdocs;
  }
  getSubdocGuids() {
    return new Set(from(this.subdocs).map((doc2) => doc2.guid));
  }
  /**
   * Changes that happen inside of a transaction are bundled. This means that
   * the observer fires _after_ the transaction is finished and that all changes
   * that happened inside of the transaction are sent as one message to the
   * other peers.
   *
   * @template T
   * @param {function(Transaction):T} f The function that should be executed as a transaction
   * @param {any} [origin] Origin of who started the transaction. Will be stored on transaction.origin
   * @return T
   *
   * @public
   */
  transact(f, origin = null) {
    return transact(this, f, origin);
  }
  /**
   * Define a shared data type.
   *
   * Multiple calls of `ydoc.get(name, TypeConstructor)` yield the same result
   * and do not overwrite each other. I.e.
   * `ydoc.get(name, Y.Array) === ydoc.get(name, Y.Array)`
   *
   * After this method is called, the type is also available on `ydoc.share.get(name)`.
   *
   * *Best Practices:*
   * Define all types right after the Y.Doc instance is created and store them in a separate object.
   * Also use the typed methods `getText(name)`, `getArray(name)`, ..
   *
   * @template {typeof AbstractType<any>} Type
   * @example
   *   const ydoc = new Y.Doc(..)
   *   const appState = {
   *     document: ydoc.getText('document')
   *     comments: ydoc.getArray('comments')
   *   }
   *
   * @param {string} name
   * @param {Type} TypeConstructor The constructor of the type definition. E.g. Y.Text, Y.Array, Y.Map, ...
   * @return {InstanceType<Type>} The created type. Constructed with TypeConstructor
   *
   * @public
   */
  get(name, TypeConstructor = (
    /** @type {any} */
    AbstractType
  )) {
    const type = setIfUndefined(this.share, name, () => {
      const t = new TypeConstructor();
      t._integrate(this, null);
      return t;
    });
    const Constr = type.constructor;
    if (TypeConstructor !== AbstractType && Constr !== TypeConstructor) {
      if (Constr === AbstractType) {
        const t = new TypeConstructor();
        t._map = type._map;
        type._map.forEach(
          /** @param {Item?} n */
          (n) => {
            for (; n !== null; n = n.left) {
              n.parent = t;
            }
          }
        );
        t._start = type._start;
        for (let n = t._start; n !== null; n = n.right) {
          n.parent = t;
        }
        t._length = type._length;
        this.share.set(name, t);
        t._integrate(this, null);
        return (
          /** @type {InstanceType<Type>} */
          t
        );
      } else {
        throw new Error(`Type with the name ${name} has already been defined with a different constructor`);
      }
    }
    return (
      /** @type {InstanceType<Type>} */
      type
    );
  }
  /**
   * @template T
   * @param {string} [name]
   * @return {YArray<T>}
   *
   * @public
   */
  getArray(name = "") {
    return (
      /** @type {YArray<T>} */
      this.get(name, YArray)
    );
  }
  /**
   * @param {string} [name]
   * @return {YText}
   *
   * @public
   */
  getText(name = "") {
    return this.get(name, YText);
  }
  /**
   * @template T
   * @param {string} [name]
   * @return {YMap<T>}
   *
   * @public
   */
  getMap(name = "") {
    return (
      /** @type {YMap<T>} */
      this.get(name, YMap)
    );
  }
  /**
   * @param {string} [name]
   * @return {YXmlElement}
   *
   * @public
   */
  getXmlElement(name = "") {
    return (
      /** @type {YXmlElement<{[key:string]:string}>} */
      this.get(name, YXmlElement)
    );
  }
  /**
   * @param {string} [name]
   * @return {YXmlFragment}
   *
   * @public
   */
  getXmlFragment(name = "") {
    return this.get(name, YXmlFragment);
  }
  /**
   * Converts the entire document into a js object, recursively traversing each yjs type
   * Doesn't log types that have not been defined (using ydoc.getType(..)).
   *
   * @deprecated Do not use this method and rather call toJSON directly on the shared types.
   *
   * @return {Object<string, any>}
   */
  toJSON() {
    const doc2 = {};
    this.share.forEach((value, key) => {
      doc2[key] = value.toJSON();
    });
    return doc2;
  }
  /**
   * Emit `destroy` event and unregister all event handlers.
   */
  destroy() {
    this.isDestroyed = true;
    from(this.subdocs).forEach((subdoc) => subdoc.destroy());
    const item = this._item;
    if (item !== null) {
      this._item = null;
      const content = (
        /** @type {ContentDoc} */
        item.content
      );
      content.doc = new _Doc({ guid: this.guid, ...content.opts, shouldLoad: false });
      content.doc._item = item;
      transact(
        /** @type {any} */
        item.parent.doc,
        (transaction) => {
          const doc2 = content.doc;
          if (!item.deleted) {
            transaction.subdocsAdded.add(doc2);
          }
          transaction.subdocsRemoved.add(this);
        },
        null,
        true
      );
    }
    this.emit("destroyed", [true]);
    this.emit("destroy", [this]);
    super.destroy();
  }
};
var DSDecoderV1 = class {
  /**
   * @param {decoding.Decoder} decoder
   */
  constructor(decoder) {
    this.restDecoder = decoder;
  }
  resetDsCurVal() {
  }
  /**
   * @return {number}
   */
  readDsClock() {
    return readVarUint(this.restDecoder);
  }
  /**
   * @return {number}
   */
  readDsLen() {
    return readVarUint(this.restDecoder);
  }
};
var UpdateDecoderV1 = class extends DSDecoderV1 {
  /**
   * @return {ID}
   */
  readLeftID() {
    return createID(readVarUint(this.restDecoder), readVarUint(this.restDecoder));
  }
  /**
   * @return {ID}
   */
  readRightID() {
    return createID(readVarUint(this.restDecoder), readVarUint(this.restDecoder));
  }
  /**
   * Read the next client id.
   * Use this in favor of readID whenever possible to reduce the number of objects created.
   */
  readClient() {
    return readVarUint(this.restDecoder);
  }
  /**
   * @return {number} info An unsigned 8-bit integer
   */
  readInfo() {
    return readUint8(this.restDecoder);
  }
  /**
   * @return {string}
   */
  readString() {
    return readVarString(this.restDecoder);
  }
  /**
   * @return {boolean} isKey
   */
  readParentInfo() {
    return readVarUint(this.restDecoder) === 1;
  }
  /**
   * @return {number} info An unsigned 8-bit integer
   */
  readTypeRef() {
    return readVarUint(this.restDecoder);
  }
  /**
   * Write len of a struct - well suited for Opt RLE encoder.
   *
   * @return {number} len
   */
  readLen() {
    return readVarUint(this.restDecoder);
  }
  /**
   * @return {any}
   */
  readAny() {
    return readAny(this.restDecoder);
  }
  /**
   * @return {Uint8Array}
   */
  readBuf() {
    return copyUint8Array(readVarUint8Array(this.restDecoder));
  }
  /**
   * Legacy implementation uses JSON parse. We use any-decoding in v2.
   *
   * @return {any}
   */
  readJSON() {
    return JSON.parse(readVarString(this.restDecoder));
  }
  /**
   * @return {string}
   */
  readKey() {
    return readVarString(this.restDecoder);
  }
};
var DSDecoderV2 = class {
  /**
   * @param {decoding.Decoder} decoder
   */
  constructor(decoder) {
    this.dsCurrVal = 0;
    this.restDecoder = decoder;
  }
  resetDsCurVal() {
    this.dsCurrVal = 0;
  }
  /**
   * @return {number}
   */
  readDsClock() {
    this.dsCurrVal += readVarUint(this.restDecoder);
    return this.dsCurrVal;
  }
  /**
   * @return {number}
   */
  readDsLen() {
    const diff = readVarUint(this.restDecoder) + 1;
    this.dsCurrVal += diff;
    return diff;
  }
};
var UpdateDecoderV2 = class extends DSDecoderV2 {
  /**
   * @param {decoding.Decoder} decoder
   */
  constructor(decoder) {
    super(decoder);
    this.keys = [];
    readVarUint(decoder);
    this.keyClockDecoder = new IntDiffOptRleDecoder(readVarUint8Array(decoder));
    this.clientDecoder = new UintOptRleDecoder(readVarUint8Array(decoder));
    this.leftClockDecoder = new IntDiffOptRleDecoder(readVarUint8Array(decoder));
    this.rightClockDecoder = new IntDiffOptRleDecoder(readVarUint8Array(decoder));
    this.infoDecoder = new RleDecoder(readVarUint8Array(decoder), readUint8);
    this.stringDecoder = new StringDecoder(readVarUint8Array(decoder));
    this.parentInfoDecoder = new RleDecoder(readVarUint8Array(decoder), readUint8);
    this.typeRefDecoder = new UintOptRleDecoder(readVarUint8Array(decoder));
    this.lenDecoder = new UintOptRleDecoder(readVarUint8Array(decoder));
  }
  /**
   * @return {ID}
   */
  readLeftID() {
    return new ID(this.clientDecoder.read(), this.leftClockDecoder.read());
  }
  /**
   * @return {ID}
   */
  readRightID() {
    return new ID(this.clientDecoder.read(), this.rightClockDecoder.read());
  }
  /**
   * Read the next client id.
   * Use this in favor of readID whenever possible to reduce the number of objects created.
   */
  readClient() {
    return this.clientDecoder.read();
  }
  /**
   * @return {number} info An unsigned 8-bit integer
   */
  readInfo() {
    return (
      /** @type {number} */
      this.infoDecoder.read()
    );
  }
  /**
   * @return {string}
   */
  readString() {
    return this.stringDecoder.read();
  }
  /**
   * @return {boolean}
   */
  readParentInfo() {
    return this.parentInfoDecoder.read() === 1;
  }
  /**
   * @return {number} An unsigned 8-bit integer
   */
  readTypeRef() {
    return this.typeRefDecoder.read();
  }
  /**
   * Write len of a struct - well suited for Opt RLE encoder.
   *
   * @return {number}
   */
  readLen() {
    return this.lenDecoder.read();
  }
  /**
   * @return {any}
   */
  readAny() {
    return readAny(this.restDecoder);
  }
  /**
   * @return {Uint8Array}
   */
  readBuf() {
    return readVarUint8Array(this.restDecoder);
  }
  /**
   * This is mainly here for legacy purposes.
   *
   * Initial we incoded objects using JSON. Now we use the much faster lib0/any-encoder. This method mainly exists for legacy purposes for the v1 encoder.
   *
   * @return {any}
   */
  readJSON() {
    return readAny(this.restDecoder);
  }
  /**
   * @return {string}
   */
  readKey() {
    const keyClock = this.keyClockDecoder.read();
    if (keyClock < this.keys.length) {
      return this.keys[keyClock];
    } else {
      const key = this.stringDecoder.read();
      this.keys.push(key);
      return key;
    }
  }
};
var DSEncoderV1 = class {
  constructor() {
    this.restEncoder = createEncoder();
  }
  toUint8Array() {
    return toUint8Array(this.restEncoder);
  }
  resetDsCurVal() {
  }
  /**
   * @param {number} clock
   */
  writeDsClock(clock) {
    writeVarUint(this.restEncoder, clock);
  }
  /**
   * @param {number} len
   */
  writeDsLen(len) {
    writeVarUint(this.restEncoder, len);
  }
};
var UpdateEncoderV1 = class extends DSEncoderV1 {
  /**
   * @param {ID} id
   */
  writeLeftID(id2) {
    writeVarUint(this.restEncoder, id2.client);
    writeVarUint(this.restEncoder, id2.clock);
  }
  /**
   * @param {ID} id
   */
  writeRightID(id2) {
    writeVarUint(this.restEncoder, id2.client);
    writeVarUint(this.restEncoder, id2.clock);
  }
  /**
   * Use writeClient and writeClock instead of writeID if possible.
   * @param {number} client
   */
  writeClient(client) {
    writeVarUint(this.restEncoder, client);
  }
  /**
   * @param {number} info An unsigned 8-bit integer
   */
  writeInfo(info) {
    writeUint8(this.restEncoder, info);
  }
  /**
   * @param {string} s
   */
  writeString(s) {
    writeVarString(this.restEncoder, s);
  }
  /**
   * @param {boolean} isYKey
   */
  writeParentInfo(isYKey) {
    writeVarUint(this.restEncoder, isYKey ? 1 : 0);
  }
  /**
   * @param {number} info An unsigned 8-bit integer
   */
  writeTypeRef(info) {
    writeVarUint(this.restEncoder, info);
  }
  /**
   * Write len of a struct - well suited for Opt RLE encoder.
   *
   * @param {number} len
   */
  writeLen(len) {
    writeVarUint(this.restEncoder, len);
  }
  /**
   * @param {any} any
   */
  writeAny(any2) {
    writeAny(this.restEncoder, any2);
  }
  /**
   * @param {Uint8Array} buf
   */
  writeBuf(buf) {
    writeVarUint8Array(this.restEncoder, buf);
  }
  /**
   * @param {any} embed
   */
  writeJSON(embed) {
    writeVarString(this.restEncoder, JSON.stringify(embed));
  }
  /**
   * @param {string} key
   */
  writeKey(key) {
    writeVarString(this.restEncoder, key);
  }
};
var DSEncoderV2 = class {
  constructor() {
    this.restEncoder = createEncoder();
    this.dsCurrVal = 0;
  }
  toUint8Array() {
    return toUint8Array(this.restEncoder);
  }
  resetDsCurVal() {
    this.dsCurrVal = 0;
  }
  /**
   * @param {number} clock
   */
  writeDsClock(clock) {
    const diff = clock - this.dsCurrVal;
    this.dsCurrVal = clock;
    writeVarUint(this.restEncoder, diff);
  }
  /**
   * @param {number} len
   */
  writeDsLen(len) {
    if (len === 0) {
      unexpectedCase();
    }
    writeVarUint(this.restEncoder, len - 1);
    this.dsCurrVal += len;
  }
};
var UpdateEncoderV2 = class extends DSEncoderV2 {
  constructor() {
    super();
    this.keyMap = /* @__PURE__ */ new Map();
    this.keyClock = 0;
    this.keyClockEncoder = new IntDiffOptRleEncoder();
    this.clientEncoder = new UintOptRleEncoder();
    this.leftClockEncoder = new IntDiffOptRleEncoder();
    this.rightClockEncoder = new IntDiffOptRleEncoder();
    this.infoEncoder = new RleEncoder(writeUint8);
    this.stringEncoder = new StringEncoder();
    this.parentInfoEncoder = new RleEncoder(writeUint8);
    this.typeRefEncoder = new UintOptRleEncoder();
    this.lenEncoder = new UintOptRleEncoder();
  }
  toUint8Array() {
    const encoder2 = createEncoder();
    writeVarUint(encoder2, 0);
    writeVarUint8Array(encoder2, this.keyClockEncoder.toUint8Array());
    writeVarUint8Array(encoder2, this.clientEncoder.toUint8Array());
    writeVarUint8Array(encoder2, this.leftClockEncoder.toUint8Array());
    writeVarUint8Array(encoder2, this.rightClockEncoder.toUint8Array());
    writeVarUint8Array(encoder2, toUint8Array(this.infoEncoder));
    writeVarUint8Array(encoder2, this.stringEncoder.toUint8Array());
    writeVarUint8Array(encoder2, toUint8Array(this.parentInfoEncoder));
    writeVarUint8Array(encoder2, this.typeRefEncoder.toUint8Array());
    writeVarUint8Array(encoder2, this.lenEncoder.toUint8Array());
    writeUint8Array(encoder2, toUint8Array(this.restEncoder));
    return toUint8Array(encoder2);
  }
  /**
   * @param {ID} id
   */
  writeLeftID(id2) {
    this.clientEncoder.write(id2.client);
    this.leftClockEncoder.write(id2.clock);
  }
  /**
   * @param {ID} id
   */
  writeRightID(id2) {
    this.clientEncoder.write(id2.client);
    this.rightClockEncoder.write(id2.clock);
  }
  /**
   * @param {number} client
   */
  writeClient(client) {
    this.clientEncoder.write(client);
  }
  /**
   * @param {number} info An unsigned 8-bit integer
   */
  writeInfo(info) {
    this.infoEncoder.write(info);
  }
  /**
   * @param {string} s
   */
  writeString(s) {
    this.stringEncoder.write(s);
  }
  /**
   * @param {boolean} isYKey
   */
  writeParentInfo(isYKey) {
    this.parentInfoEncoder.write(isYKey ? 1 : 0);
  }
  /**
   * @param {number} info An unsigned 8-bit integer
   */
  writeTypeRef(info) {
    this.typeRefEncoder.write(info);
  }
  /**
   * Write len of a struct - well suited for Opt RLE encoder.
   *
   * @param {number} len
   */
  writeLen(len) {
    this.lenEncoder.write(len);
  }
  /**
   * @param {any} any
   */
  writeAny(any2) {
    writeAny(this.restEncoder, any2);
  }
  /**
   * @param {Uint8Array} buf
   */
  writeBuf(buf) {
    writeVarUint8Array(this.restEncoder, buf);
  }
  /**
   * This is mainly here for legacy purposes.
   *
   * Initial we incoded objects using JSON. Now we use the much faster lib0/any-encoder. This method mainly exists for legacy purposes for the v1 encoder.
   *
   * @param {any} embed
   */
  writeJSON(embed) {
    writeAny(this.restEncoder, embed);
  }
  /**
   * Property keys are often reused. For example, in y-prosemirror the key `bold` might
   * occur very often. For a 3d application, the key `position` might occur very often.
   *
   * We cache these keys in a Map and refer to them via a unique number.
   *
   * @param {string} key
   */
  writeKey(key) {
    const clock = this.keyMap.get(key);
    if (clock === void 0) {
      this.keyClockEncoder.write(this.keyClock++);
      this.stringEncoder.write(key);
    } else {
      this.keyClockEncoder.write(clock);
    }
  }
};
var writeStructs = (encoder2, structs, client, clock) => {
  clock = max(clock, structs[0].id.clock);
  const startNewStructs = findIndexSS(structs, clock);
  writeVarUint(encoder2.restEncoder, structs.length - startNewStructs);
  encoder2.writeClient(client);
  writeVarUint(encoder2.restEncoder, clock);
  const firstStruct = structs[startNewStructs];
  firstStruct.write(encoder2, clock - firstStruct.id.clock);
  for (let i2 = startNewStructs + 1; i2 < structs.length; i2++) {
    structs[i2].write(encoder2, 0);
  }
};
var writeClientsStructs = (encoder2, store, _sm) => {
  const sm = /* @__PURE__ */ new Map();
  _sm.forEach((clock, client) => {
    if (getState(store, client) > clock) {
      sm.set(client, clock);
    }
  });
  getStateVector(store).forEach((_clock, client) => {
    if (!_sm.has(client)) {
      sm.set(client, 0);
    }
  });
  writeVarUint(encoder2.restEncoder, sm.size);
  from(sm.entries()).sort((a, b) => b[0] - a[0]).forEach(([client, clock]) => {
    writeStructs(
      encoder2,
      /** @type {Array<GC|Item>} */
      store.clients.get(client),
      client,
      clock
    );
  });
};
var readClientsStructRefs = (decoder, doc2) => {
  const clientRefs = create();
  const numOfStateUpdates = readVarUint(decoder.restDecoder);
  for (let i2 = 0; i2 < numOfStateUpdates; i2++) {
    const numberOfStructs = readVarUint(decoder.restDecoder);
    const refs = new Array(numberOfStructs);
    const client = decoder.readClient();
    let clock = readVarUint(decoder.restDecoder);
    clientRefs.set(client, { i: 0, refs });
    for (let i3 = 0; i3 < numberOfStructs; i3++) {
      const info = decoder.readInfo();
      switch (BITS5 & info) {
        case 0: {
          const len = decoder.readLen();
          refs[i3] = new GC(createID(client, clock), len);
          clock += len;
          break;
        }
        case 10: {
          const len = readVarUint(decoder.restDecoder);
          refs[i3] = new Skip(createID(client, clock), len);
          clock += len;
          break;
        }
        default: {
          const cantCopyParentInfo = (info & (BIT7 | BIT8)) === 0;
          const struct = new Item(
            createID(client, clock),
            null,
            // left
            (info & BIT8) === BIT8 ? decoder.readLeftID() : null,
            // origin
            null,
            // right
            (info & BIT7) === BIT7 ? decoder.readRightID() : null,
            // right origin
            cantCopyParentInfo ? decoder.readParentInfo() ? doc2.get(decoder.readString()) : decoder.readLeftID() : null,
            // parent
            cantCopyParentInfo && (info & BIT6) === BIT6 ? decoder.readString() : null,
            // parentSub
            readItemContent(decoder, info)
            // item content
          );
          refs[i3] = struct;
          clock += struct.length;
        }
      }
    }
  }
  return clientRefs;
};
var integrateStructs = (transaction, store, clientsStructRefs) => {
  const stack = [];
  let clientsStructRefsIds = from(clientsStructRefs.keys()).sort((a, b) => a - b);
  if (clientsStructRefsIds.length === 0) {
    return null;
  }
  const getNextStructTarget = () => {
    if (clientsStructRefsIds.length === 0) {
      return null;
    }
    let nextStructsTarget = (
      /** @type {{i:number,refs:Array<GC|Item>}} */
      clientsStructRefs.get(clientsStructRefsIds[clientsStructRefsIds.length - 1])
    );
    while (nextStructsTarget.refs.length === nextStructsTarget.i) {
      clientsStructRefsIds.pop();
      if (clientsStructRefsIds.length > 0) {
        nextStructsTarget = /** @type {{i:number,refs:Array<GC|Item>}} */
        clientsStructRefs.get(clientsStructRefsIds[clientsStructRefsIds.length - 1]);
      } else {
        return null;
      }
    }
    return nextStructsTarget;
  };
  let curStructsTarget = getNextStructTarget();
  if (curStructsTarget === null) {
    return null;
  }
  const restStructs = new StructStore();
  const missingSV = /* @__PURE__ */ new Map();
  const updateMissingSv = (client, clock) => {
    const mclock = missingSV.get(client);
    if (mclock == null || mclock > clock) {
      missingSV.set(client, clock);
    }
  };
  let stackHead = (
    /** @type {any} */
    curStructsTarget.refs[
      /** @type {any} */
      curStructsTarget.i++
    ]
  );
  const state = /* @__PURE__ */ new Map();
  const addStackToRestSS = () => {
    for (const item of stack) {
      const client = item.id.client;
      const inapplicableItems = clientsStructRefs.get(client);
      if (inapplicableItems) {
        inapplicableItems.i--;
        restStructs.clients.set(client, inapplicableItems.refs.slice(inapplicableItems.i));
        clientsStructRefs.delete(client);
        inapplicableItems.i = 0;
        inapplicableItems.refs = [];
      } else {
        restStructs.clients.set(client, [item]);
      }
      clientsStructRefsIds = clientsStructRefsIds.filter((c) => c !== client);
    }
    stack.length = 0;
  };
  while (true) {
    if (stackHead.constructor !== Skip) {
      const localClock = setIfUndefined(state, stackHead.id.client, () => getState(store, stackHead.id.client));
      const offset = localClock - stackHead.id.clock;
      if (offset < 0) {
        stack.push(stackHead);
        updateMissingSv(stackHead.id.client, stackHead.id.clock - 1);
        addStackToRestSS();
      } else {
        const missing = stackHead.getMissing(transaction, store);
        if (missing !== null) {
          stack.push(stackHead);
          const structRefs = clientsStructRefs.get(
            /** @type {number} */
            missing
          ) || { refs: [], i: 0 };
          if (structRefs.refs.length === structRefs.i) {
            updateMissingSv(
              /** @type {number} */
              missing,
              getState(store, missing)
            );
            addStackToRestSS();
          } else {
            stackHead = structRefs.refs[structRefs.i++];
            continue;
          }
        } else if (offset === 0 || offset < stackHead.length) {
          stackHead.integrate(transaction, offset);
          state.set(stackHead.id.client, stackHead.id.clock + stackHead.length);
        }
      }
    }
    if (stack.length > 0) {
      stackHead = /** @type {GC|Item} */
      stack.pop();
    } else if (curStructsTarget !== null && curStructsTarget.i < curStructsTarget.refs.length) {
      stackHead = /** @type {GC|Item} */
      curStructsTarget.refs[curStructsTarget.i++];
    } else {
      curStructsTarget = getNextStructTarget();
      if (curStructsTarget === null) {
        break;
      } else {
        stackHead = /** @type {GC|Item} */
        curStructsTarget.refs[curStructsTarget.i++];
      }
    }
  }
  if (restStructs.clients.size > 0) {
    const encoder2 = new UpdateEncoderV2();
    writeClientsStructs(encoder2, restStructs, /* @__PURE__ */ new Map());
    writeVarUint(encoder2.restEncoder, 0);
    return { missing: missingSV, update: encoder2.toUint8Array() };
  }
  return null;
};
var writeStructsFromTransaction = (encoder2, transaction) => writeClientsStructs(encoder2, transaction.doc.store, transaction.beforeState);
var readUpdateV2 = (decoder, ydoc, transactionOrigin, structDecoder = new UpdateDecoderV2(decoder)) => transact(ydoc, (transaction) => {
  transaction.local = false;
  let retry = false;
  const doc2 = transaction.doc;
  const store = doc2.store;
  const ss = readClientsStructRefs(structDecoder, doc2);
  const restStructs = integrateStructs(transaction, store, ss);
  const pending = store.pendingStructs;
  if (pending) {
    for (const [client, clock] of pending.missing) {
      if (clock < getState(store, client)) {
        retry = true;
        break;
      }
    }
    if (restStructs) {
      for (const [client, clock] of restStructs.missing) {
        const mclock = pending.missing.get(client);
        if (mclock == null || mclock > clock) {
          pending.missing.set(client, clock);
        }
      }
      pending.update = mergeUpdatesV2([pending.update, restStructs.update]);
    }
  } else {
    store.pendingStructs = restStructs;
  }
  const dsRest = readAndApplyDeleteSet(structDecoder, transaction, store);
  if (store.pendingDs) {
    const pendingDSUpdate = new UpdateDecoderV2(createDecoder(store.pendingDs));
    readVarUint(pendingDSUpdate.restDecoder);
    const dsRest2 = readAndApplyDeleteSet(pendingDSUpdate, transaction, store);
    if (dsRest && dsRest2) {
      store.pendingDs = mergeUpdatesV2([dsRest, dsRest2]);
    } else {
      store.pendingDs = dsRest || dsRest2;
    }
  } else {
    store.pendingDs = dsRest;
  }
  if (retry) {
    const update = (
      /** @type {{update: Uint8Array}} */
      store.pendingStructs.update
    );
    store.pendingStructs = null;
    applyUpdateV2(transaction.doc, update);
  }
}, transactionOrigin, false);
var applyUpdateV2 = (ydoc, update, transactionOrigin, YDecoder = UpdateDecoderV2) => {
  const decoder = createDecoder(update);
  readUpdateV2(decoder, ydoc, transactionOrigin, new YDecoder(decoder));
};
var applyUpdate = (ydoc, update, transactionOrigin) => applyUpdateV2(ydoc, update, transactionOrigin, UpdateDecoderV1);
var writeStateAsUpdate = (encoder2, doc2, targetStateVector = /* @__PURE__ */ new Map()) => {
  writeClientsStructs(encoder2, doc2.store, targetStateVector);
  writeDeleteSet(encoder2, createDeleteSetFromStructStore(doc2.store));
};
var encodeStateAsUpdateV2 = (doc2, encodedTargetStateVector = new Uint8Array([0]), encoder2 = new UpdateEncoderV2()) => {
  const targetStateVector = decodeStateVector(encodedTargetStateVector);
  writeStateAsUpdate(encoder2, doc2, targetStateVector);
  const updates = [encoder2.toUint8Array()];
  if (doc2.store.pendingDs) {
    updates.push(doc2.store.pendingDs);
  }
  if (doc2.store.pendingStructs) {
    updates.push(diffUpdateV2(doc2.store.pendingStructs.update, encodedTargetStateVector));
  }
  if (updates.length > 1) {
    if (encoder2.constructor === UpdateEncoderV1) {
      return mergeUpdates(updates.map((update, i2) => i2 === 0 ? update : convertUpdateFormatV2ToV1(update)));
    } else if (encoder2.constructor === UpdateEncoderV2) {
      return mergeUpdatesV2(updates);
    }
  }
  return updates[0];
};
var encodeStateAsUpdate = (doc2, encodedTargetStateVector) => encodeStateAsUpdateV2(doc2, encodedTargetStateVector, new UpdateEncoderV1());
var readStateVector = (decoder) => {
  const ss = /* @__PURE__ */ new Map();
  const ssLength = readVarUint(decoder.restDecoder);
  for (let i2 = 0; i2 < ssLength; i2++) {
    const client = readVarUint(decoder.restDecoder);
    const clock = readVarUint(decoder.restDecoder);
    ss.set(client, clock);
  }
  return ss;
};
var decodeStateVector = (decodedState) => readStateVector(new DSDecoderV1(createDecoder(decodedState)));
var writeStateVector = (encoder2, sv) => {
  writeVarUint(encoder2.restEncoder, sv.size);
  from(sv.entries()).sort((a, b) => b[0] - a[0]).forEach(([client, clock]) => {
    writeVarUint(encoder2.restEncoder, client);
    writeVarUint(encoder2.restEncoder, clock);
  });
  return encoder2;
};
var writeDocumentStateVector = (encoder2, doc2) => writeStateVector(encoder2, getStateVector(doc2.store));
var encodeStateVectorV2 = (doc2, encoder2 = new DSEncoderV2()) => {
  if (doc2 instanceof Map) {
    writeStateVector(encoder2, doc2);
  } else {
    writeDocumentStateVector(encoder2, doc2);
  }
  return encoder2.toUint8Array();
};
var encodeStateVector = (doc2) => encodeStateVectorV2(doc2, new DSEncoderV1());
var EventHandler = class {
  constructor() {
    this.l = [];
  }
};
var createEventHandler = () => new EventHandler();
var addEventHandlerListener = (eventHandler, f) => eventHandler.l.push(f);
var removeEventHandlerListener = (eventHandler, f) => {
  const l = eventHandler.l;
  const len = l.length;
  eventHandler.l = l.filter((g) => f !== g);
  if (len === eventHandler.l.length) {
    console.error("[yjs] Tried to remove event handler that doesn't exist.");
  }
};
var callEventHandlerListeners = (eventHandler, arg0, arg1) => callAll(eventHandler.l, [arg0, arg1]);
var ID = class {
  /**
   * @param {number} client client id
   * @param {number} clock unique per client id, continuous number
   */
  constructor(client, clock) {
    this.client = client;
    this.clock = clock;
  }
};
var compareIDs = (a, b) => a === b || a !== null && b !== null && a.client === b.client && a.clock === b.clock;
var createID = (client, clock) => new ID(client, clock);
var findRootTypeKey = (type) => {
  for (const [key, value] of type.doc.share.entries()) {
    if (value === type) {
      return key;
    }
  }
  throw unexpectedCase();
};
var Snapshot = class {
  /**
   * @param {DeleteSet} ds
   * @param {Map<number,number>} sv state map
   */
  constructor(ds, sv) {
    this.ds = ds;
    this.sv = sv;
  }
};
var createSnapshot = (ds, sm) => new Snapshot(ds, sm);
var emptySnapshot = createSnapshot(createDeleteSet(), /* @__PURE__ */ new Map());
var isVisible = (item, snapshot) => snapshot === void 0 ? !item.deleted : snapshot.sv.has(item.id.client) && (snapshot.sv.get(item.id.client) || 0) > item.id.clock && !isDeleted(snapshot.ds, item.id);
var splitSnapshotAffectedStructs = (transaction, snapshot) => {
  const meta = setIfUndefined(transaction.meta, splitSnapshotAffectedStructs, create2);
  const store = transaction.doc.store;
  if (!meta.has(snapshot)) {
    snapshot.sv.forEach((clock, client) => {
      if (clock < getState(store, client)) {
        getItemCleanStart(transaction, createID(client, clock));
      }
    });
    iterateDeletedStructs(transaction, snapshot.ds, (_item) => {
    });
    meta.add(snapshot);
  }
};
var StructStore = class {
  constructor() {
    this.clients = /* @__PURE__ */ new Map();
    this.pendingStructs = null;
    this.pendingDs = null;
  }
};
var getStateVector = (store) => {
  const sm = /* @__PURE__ */ new Map();
  store.clients.forEach((structs, client) => {
    const struct = structs[structs.length - 1];
    sm.set(client, struct.id.clock + struct.length);
  });
  return sm;
};
var getState = (store, client) => {
  const structs = store.clients.get(client);
  if (structs === void 0) {
    return 0;
  }
  const lastStruct = structs[structs.length - 1];
  return lastStruct.id.clock + lastStruct.length;
};
var addStruct = (store, struct) => {
  let structs = store.clients.get(struct.id.client);
  if (structs === void 0) {
    structs = [];
    store.clients.set(struct.id.client, structs);
  } else {
    const lastStruct = structs[structs.length - 1];
    if (lastStruct.id.clock + lastStruct.length !== struct.id.clock) {
      throw unexpectedCase();
    }
  }
  structs.push(struct);
};
var findIndexSS = (structs, clock) => {
  let left = 0;
  let right = structs.length - 1;
  let mid = structs[right];
  let midclock = mid.id.clock;
  if (midclock === clock) {
    return right;
  }
  let midindex = floor(clock / (midclock + mid.length - 1) * right);
  while (left <= right) {
    mid = structs[midindex];
    midclock = mid.id.clock;
    if (midclock <= clock) {
      if (clock < midclock + mid.length) {
        return midindex;
      }
      left = midindex + 1;
    } else {
      right = midindex - 1;
    }
    midindex = floor((left + right) / 2);
  }
  throw unexpectedCase();
};
var find = (store, id2) => {
  const structs = store.clients.get(id2.client);
  return structs[findIndexSS(structs, id2.clock)];
};
var getItem = (
  /** @type {function(StructStore,ID):Item} */
  find
);
var findIndexCleanStart = (transaction, structs, clock) => {
  const index = findIndexSS(structs, clock);
  const struct = structs[index];
  if (struct.id.clock < clock && struct instanceof Item) {
    structs.splice(index + 1, 0, splitItem(transaction, struct, clock - struct.id.clock));
    return index + 1;
  }
  return index;
};
var getItemCleanStart = (transaction, id2) => {
  const structs = (
    /** @type {Array<Item>} */
    transaction.doc.store.clients.get(id2.client)
  );
  return structs[findIndexCleanStart(transaction, structs, id2.clock)];
};
var getItemCleanEnd = (transaction, store, id2) => {
  const structs = store.clients.get(id2.client);
  const index = findIndexSS(structs, id2.clock);
  const struct = structs[index];
  if (id2.clock !== struct.id.clock + struct.length - 1 && struct.constructor !== GC) {
    structs.splice(index + 1, 0, splitItem(transaction, struct, id2.clock - struct.id.clock + 1));
  }
  return struct;
};
var replaceStruct = (store, struct, newStruct) => {
  const structs = (
    /** @type {Array<GC|Item>} */
    store.clients.get(struct.id.client)
  );
  structs[findIndexSS(structs, struct.id.clock)] = newStruct;
};
var iterateStructs = (transaction, structs, clockStart, len, f) => {
  if (len === 0) {
    return;
  }
  const clockEnd = clockStart + len;
  let index = findIndexCleanStart(transaction, structs, clockStart);
  let struct;
  do {
    struct = structs[index++];
    if (clockEnd < struct.id.clock + struct.length) {
      findIndexCleanStart(transaction, structs, clockEnd);
    }
    f(struct);
  } while (index < structs.length && structs[index].id.clock < clockEnd);
};
var Transaction = class {
  /**
   * @param {Doc} doc
   * @param {any} origin
   * @param {boolean} local
   */
  constructor(doc2, origin, local) {
    this.doc = doc2;
    this.deleteSet = new DeleteSet();
    this.beforeState = getStateVector(doc2.store);
    this.afterState = /* @__PURE__ */ new Map();
    this.changed = /* @__PURE__ */ new Map();
    this.changedParentTypes = /* @__PURE__ */ new Map();
    this._mergeStructs = [];
    this.origin = origin;
    this.meta = /* @__PURE__ */ new Map();
    this.local = local;
    this.subdocsAdded = /* @__PURE__ */ new Set();
    this.subdocsRemoved = /* @__PURE__ */ new Set();
    this.subdocsLoaded = /* @__PURE__ */ new Set();
    this._needFormattingCleanup = false;
  }
};
var writeUpdateMessageFromTransaction = (encoder2, transaction) => {
  if (transaction.deleteSet.clients.size === 0 && !any(transaction.afterState, (clock, client) => transaction.beforeState.get(client) !== clock)) {
    return false;
  }
  sortAndMergeDeleteSet(transaction.deleteSet);
  writeStructsFromTransaction(encoder2, transaction);
  writeDeleteSet(encoder2, transaction.deleteSet);
  return true;
};
var addChangedTypeToTransaction = (transaction, type, parentSub) => {
  const item = type._item;
  if (item === null || item.id.clock < (transaction.beforeState.get(item.id.client) || 0) && !item.deleted) {
    setIfUndefined(transaction.changed, type, create2).add(parentSub);
  }
};
var tryToMergeWithLefts = (structs, pos) => {
  let right = structs[pos];
  let left = structs[pos - 1];
  let i2 = pos;
  for (; i2 > 0; right = left, left = structs[--i2 - 1]) {
    if (left.deleted === right.deleted && left.constructor === right.constructor) {
      if (left.mergeWith(right)) {
        if (right instanceof Item && right.parentSub !== null && /** @type {AbstractType<any>} */
        right.parent._map.get(right.parentSub) === right) {
          right.parent._map.set(
            right.parentSub,
            /** @type {Item} */
            left
          );
        }
        continue;
      }
    }
    break;
  }
  const merged = pos - i2;
  if (merged) {
    structs.splice(pos + 1 - merged, merged);
  }
  return merged;
};
var tryGcDeleteSet = (ds, store, gcFilter) => {
  for (const [client, deleteItems] of ds.clients.entries()) {
    const structs = (
      /** @type {Array<GC|Item>} */
      store.clients.get(client)
    );
    for (let di = deleteItems.length - 1; di >= 0; di--) {
      const deleteItem = deleteItems[di];
      const endDeleteItemClock = deleteItem.clock + deleteItem.len;
      for (let si = findIndexSS(structs, deleteItem.clock), struct = structs[si]; si < structs.length && struct.id.clock < endDeleteItemClock; struct = structs[++si]) {
        const struct2 = structs[si];
        if (deleteItem.clock + deleteItem.len <= struct2.id.clock) {
          break;
        }
        if (struct2 instanceof Item && struct2.deleted && !struct2.keep && gcFilter(struct2)) {
          struct2.gc(store, false);
        }
      }
    }
  }
};
var tryMergeDeleteSet = (ds, store) => {
  ds.clients.forEach((deleteItems, client) => {
    const structs = (
      /** @type {Array<GC|Item>} */
      store.clients.get(client)
    );
    for (let di = deleteItems.length - 1; di >= 0; di--) {
      const deleteItem = deleteItems[di];
      const mostRightIndexToCheck = min(structs.length - 1, 1 + findIndexSS(structs, deleteItem.clock + deleteItem.len - 1));
      for (let si = mostRightIndexToCheck, struct = structs[si]; si > 0 && struct.id.clock >= deleteItem.clock; struct = structs[si]) {
        si -= 1 + tryToMergeWithLefts(structs, si);
      }
    }
  });
};
var cleanupTransactions = (transactionCleanups, i2) => {
  if (i2 < transactionCleanups.length) {
    const transaction = transactionCleanups[i2];
    const doc2 = transaction.doc;
    const store = doc2.store;
    const ds = transaction.deleteSet;
    const mergeStructs = transaction._mergeStructs;
    try {
      sortAndMergeDeleteSet(ds);
      transaction.afterState = getStateVector(transaction.doc.store);
      doc2.emit("beforeObserverCalls", [transaction, doc2]);
      const fs = [];
      transaction.changed.forEach(
        (subs, itemtype) => fs.push(() => {
          if (itemtype._item === null || !itemtype._item.deleted) {
            itemtype._callObserver(transaction, subs);
          }
        })
      );
      fs.push(() => {
        transaction.changedParentTypes.forEach((events, type) => {
          if (type._dEH.l.length > 0 && (type._item === null || !type._item.deleted)) {
            fs.push(() => {
              events = events.filter(
                (event) => event.target._item === null || !event.target._item.deleted
              );
              events.forEach((event) => {
                event.currentTarget = type;
                event._path = null;
              });
              events.sort((event1, event2) => event1.path.length - event2.path.length);
              callEventHandlerListeners(type._dEH, events, transaction);
            });
          }
        });
        fs.push(() => doc2.emit("afterTransaction", [transaction, doc2]));
        fs.push(() => {
          if (transaction._needFormattingCleanup) {
            cleanupYTextAfterTransaction(transaction);
          }
        });
      });
      callAll(fs, []);
    } finally {
      if (doc2.gc) {
        tryGcDeleteSet(ds, store, doc2.gcFilter);
      }
      tryMergeDeleteSet(ds, store);
      transaction.afterState.forEach((clock, client) => {
        const beforeClock = transaction.beforeState.get(client) || 0;
        if (beforeClock !== clock) {
          const structs = (
            /** @type {Array<GC|Item>} */
            store.clients.get(client)
          );
          const firstChangePos = max(findIndexSS(structs, beforeClock), 1);
          for (let i3 = structs.length - 1; i3 >= firstChangePos; ) {
            i3 -= 1 + tryToMergeWithLefts(structs, i3);
          }
        }
      });
      for (let i3 = mergeStructs.length - 1; i3 >= 0; i3--) {
        const { client, clock } = mergeStructs[i3].id;
        const structs = (
          /** @type {Array<GC|Item>} */
          store.clients.get(client)
        );
        const replacedStructPos = findIndexSS(structs, clock);
        if (replacedStructPos + 1 < structs.length) {
          if (tryToMergeWithLefts(structs, replacedStructPos + 1) > 1) {
            continue;
          }
        }
        if (replacedStructPos > 0) {
          tryToMergeWithLefts(structs, replacedStructPos);
        }
      }
      if (!transaction.local && transaction.afterState.get(doc2.clientID) !== transaction.beforeState.get(doc2.clientID)) {
        print(ORANGE, BOLD, "[yjs] ", UNBOLD, RED, "Changed the client-id because another client seems to be using it.");
        doc2.clientID = generateNewClientId();
      }
      doc2.emit("afterTransactionCleanup", [transaction, doc2]);
      if (doc2._observers.has("update")) {
        const encoder2 = new UpdateEncoderV1();
        const hasContent2 = writeUpdateMessageFromTransaction(encoder2, transaction);
        if (hasContent2) {
          doc2.emit("update", [encoder2.toUint8Array(), transaction.origin, doc2, transaction]);
        }
      }
      if (doc2._observers.has("updateV2")) {
        const encoder2 = new UpdateEncoderV2();
        const hasContent2 = writeUpdateMessageFromTransaction(encoder2, transaction);
        if (hasContent2) {
          doc2.emit("updateV2", [encoder2.toUint8Array(), transaction.origin, doc2, transaction]);
        }
      }
      const { subdocsAdded, subdocsLoaded, subdocsRemoved } = transaction;
      if (subdocsAdded.size > 0 || subdocsRemoved.size > 0 || subdocsLoaded.size > 0) {
        subdocsAdded.forEach((subdoc) => {
          subdoc.clientID = doc2.clientID;
          if (subdoc.collectionid == null) {
            subdoc.collectionid = doc2.collectionid;
          }
          doc2.subdocs.add(subdoc);
        });
        subdocsRemoved.forEach((subdoc) => doc2.subdocs.delete(subdoc));
        doc2.emit("subdocs", [{ loaded: subdocsLoaded, added: subdocsAdded, removed: subdocsRemoved }, doc2, transaction]);
        subdocsRemoved.forEach((subdoc) => subdoc.destroy());
      }
      if (transactionCleanups.length <= i2 + 1) {
        doc2._transactionCleanups = [];
        doc2.emit("afterAllTransactions", [doc2, transactionCleanups]);
      } else {
        cleanupTransactions(transactionCleanups, i2 + 1);
      }
    }
  }
};
var transact = (doc2, f, origin = null, local = true) => {
  const transactionCleanups = doc2._transactionCleanups;
  let initialCall = false;
  let result = null;
  if (doc2._transaction === null) {
    initialCall = true;
    doc2._transaction = new Transaction(doc2, origin, local);
    transactionCleanups.push(doc2._transaction);
    if (transactionCleanups.length === 1) {
      doc2.emit("beforeAllTransactions", [doc2]);
    }
    doc2.emit("beforeTransaction", [doc2._transaction, doc2]);
  }
  try {
    result = f(doc2._transaction);
  } finally {
    if (initialCall) {
      const finishCleanup = doc2._transaction === transactionCleanups[0];
      doc2._transaction = null;
      if (finishCleanup) {
        cleanupTransactions(transactionCleanups, 0);
      }
    }
  }
  return result;
};
function* lazyStructReaderGenerator(decoder) {
  const numOfStateUpdates = readVarUint(decoder.restDecoder);
  for (let i2 = 0; i2 < numOfStateUpdates; i2++) {
    const numberOfStructs = readVarUint(decoder.restDecoder);
    const client = decoder.readClient();
    let clock = readVarUint(decoder.restDecoder);
    for (let i3 = 0; i3 < numberOfStructs; i3++) {
      const info = decoder.readInfo();
      if (info === 10) {
        const len = readVarUint(decoder.restDecoder);
        yield new Skip(createID(client, clock), len);
        clock += len;
      } else if ((BITS5 & info) !== 0) {
        const cantCopyParentInfo = (info & (BIT7 | BIT8)) === 0;
        const struct = new Item(
          createID(client, clock),
          null,
          // left
          (info & BIT8) === BIT8 ? decoder.readLeftID() : null,
          // origin
          null,
          // right
          (info & BIT7) === BIT7 ? decoder.readRightID() : null,
          // right origin
          // @ts-ignore Force writing a string here.
          cantCopyParentInfo ? decoder.readParentInfo() ? decoder.readString() : decoder.readLeftID() : null,
          // parent
          cantCopyParentInfo && (info & BIT6) === BIT6 ? decoder.readString() : null,
          // parentSub
          readItemContent(decoder, info)
          // item content
        );
        yield struct;
        clock += struct.length;
      } else {
        const len = decoder.readLen();
        yield new GC(createID(client, clock), len);
        clock += len;
      }
    }
  }
}
var LazyStructReader = class {
  /**
   * @param {UpdateDecoderV1 | UpdateDecoderV2} decoder
   * @param {boolean} filterSkips
   */
  constructor(decoder, filterSkips) {
    this.gen = lazyStructReaderGenerator(decoder);
    this.curr = null;
    this.done = false;
    this.filterSkips = filterSkips;
    this.next();
  }
  /**
   * @return {Item | GC | Skip |null}
   */
  next() {
    do {
      this.curr = this.gen.next().value || null;
    } while (this.filterSkips && this.curr !== null && this.curr.constructor === Skip);
    return this.curr;
  }
};
var LazyStructWriter = class {
  /**
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder
   */
  constructor(encoder2) {
    this.currClient = 0;
    this.startClock = 0;
    this.written = 0;
    this.encoder = encoder2;
    this.clientStructs = [];
  }
};
var mergeUpdates = (updates) => mergeUpdatesV2(updates, UpdateDecoderV1, UpdateEncoderV1);
var sliceStruct = (left, diff) => {
  if (left.constructor === GC) {
    const { client, clock } = left.id;
    return new GC(createID(client, clock + diff), left.length - diff);
  } else if (left.constructor === Skip) {
    const { client, clock } = left.id;
    return new Skip(createID(client, clock + diff), left.length - diff);
  } else {
    const leftItem = (
      /** @type {Item} */
      left
    );
    const { client, clock } = leftItem.id;
    return new Item(
      createID(client, clock + diff),
      null,
      createID(client, clock + diff - 1),
      null,
      leftItem.rightOrigin,
      leftItem.parent,
      leftItem.parentSub,
      leftItem.content.splice(diff)
    );
  }
};
var mergeUpdatesV2 = (updates, YDecoder = UpdateDecoderV2, YEncoder = UpdateEncoderV2) => {
  if (updates.length === 1) {
    return updates[0];
  }
  const updateDecoders = updates.map((update) => new YDecoder(createDecoder(update)));
  let lazyStructDecoders = updateDecoders.map((decoder) => new LazyStructReader(decoder, true));
  let currWrite = null;
  const updateEncoder = new YEncoder();
  const lazyStructEncoder = new LazyStructWriter(updateEncoder);
  while (true) {
    lazyStructDecoders = lazyStructDecoders.filter((dec) => dec.curr !== null);
    lazyStructDecoders.sort(
      /** @type {function(any,any):number} */
      (dec1, dec2) => {
        if (dec1.curr.id.client === dec2.curr.id.client) {
          const clockDiff = dec1.curr.id.clock - dec2.curr.id.clock;
          if (clockDiff === 0) {
            return dec1.curr.constructor === dec2.curr.constructor ? 0 : dec1.curr.constructor === Skip ? 1 : -1;
          } else {
            return clockDiff;
          }
        } else {
          return dec2.curr.id.client - dec1.curr.id.client;
        }
      }
    );
    if (lazyStructDecoders.length === 0) {
      break;
    }
    const currDecoder = lazyStructDecoders[0];
    const firstClient = (
      /** @type {Item | GC} */
      currDecoder.curr.id.client
    );
    if (currWrite !== null) {
      let curr = (
        /** @type {Item | GC | null} */
        currDecoder.curr
      );
      let iterated = false;
      while (curr !== null && curr.id.clock + curr.length <= currWrite.struct.id.clock + currWrite.struct.length && curr.id.client >= currWrite.struct.id.client) {
        curr = currDecoder.next();
        iterated = true;
      }
      if (curr === null || // current decoder is empty
      curr.id.client !== firstClient || // check whether there is another decoder that has has updates from `firstClient`
      iterated && curr.id.clock > currWrite.struct.id.clock + currWrite.struct.length) {
        continue;
      }
      if (firstClient !== currWrite.struct.id.client) {
        writeStructToLazyStructWriter(lazyStructEncoder, currWrite.struct, currWrite.offset);
        currWrite = { struct: curr, offset: 0 };
        currDecoder.next();
      } else {
        if (currWrite.struct.id.clock + currWrite.struct.length < curr.id.clock) {
          if (currWrite.struct.constructor === Skip) {
            currWrite.struct.length = curr.id.clock + curr.length - currWrite.struct.id.clock;
          } else {
            writeStructToLazyStructWriter(lazyStructEncoder, currWrite.struct, currWrite.offset);
            const diff = curr.id.clock - currWrite.struct.id.clock - currWrite.struct.length;
            const struct = new Skip(createID(firstClient, currWrite.struct.id.clock + currWrite.struct.length), diff);
            currWrite = { struct, offset: 0 };
          }
        } else {
          const diff = currWrite.struct.id.clock + currWrite.struct.length - curr.id.clock;
          if (diff > 0) {
            if (currWrite.struct.constructor === Skip) {
              currWrite.struct.length -= diff;
            } else {
              curr = sliceStruct(curr, diff);
            }
          }
          if (!currWrite.struct.mergeWith(
            /** @type {any} */
            curr
          )) {
            writeStructToLazyStructWriter(lazyStructEncoder, currWrite.struct, currWrite.offset);
            currWrite = { struct: curr, offset: 0 };
            currDecoder.next();
          }
        }
      }
    } else {
      currWrite = { struct: (
        /** @type {Item | GC} */
        currDecoder.curr
      ), offset: 0 };
      currDecoder.next();
    }
    for (let next = currDecoder.curr; next !== null && next.id.client === firstClient && next.id.clock === currWrite.struct.id.clock + currWrite.struct.length && next.constructor !== Skip; next = currDecoder.next()) {
      writeStructToLazyStructWriter(lazyStructEncoder, currWrite.struct, currWrite.offset);
      currWrite = { struct: next, offset: 0 };
    }
  }
  if (currWrite !== null) {
    writeStructToLazyStructWriter(lazyStructEncoder, currWrite.struct, currWrite.offset);
    currWrite = null;
  }
  finishLazyStructWriting(lazyStructEncoder);
  const dss = updateDecoders.map((decoder) => readDeleteSet(decoder));
  const ds = mergeDeleteSets(dss);
  writeDeleteSet(updateEncoder, ds);
  return updateEncoder.toUint8Array();
};
var diffUpdateV2 = (update, sv, YDecoder = UpdateDecoderV2, YEncoder = UpdateEncoderV2) => {
  const state = decodeStateVector(sv);
  const encoder2 = new YEncoder();
  const lazyStructWriter = new LazyStructWriter(encoder2);
  const decoder = new YDecoder(createDecoder(update));
  const reader = new LazyStructReader(decoder, false);
  while (reader.curr) {
    const curr = reader.curr;
    const currClient = curr.id.client;
    const svClock = state.get(currClient) || 0;
    if (reader.curr.constructor === Skip) {
      reader.next();
      continue;
    }
    if (curr.id.clock + curr.length > svClock) {
      writeStructToLazyStructWriter(lazyStructWriter, curr, max(svClock - curr.id.clock, 0));
      reader.next();
      while (reader.curr && reader.curr.id.client === currClient) {
        writeStructToLazyStructWriter(lazyStructWriter, reader.curr, 0);
        reader.next();
      }
    } else {
      while (reader.curr && reader.curr.id.client === currClient && reader.curr.id.clock + reader.curr.length <= svClock) {
        reader.next();
      }
    }
  }
  finishLazyStructWriting(lazyStructWriter);
  const ds = readDeleteSet(decoder);
  writeDeleteSet(encoder2, ds);
  return encoder2.toUint8Array();
};
var flushLazyStructWriter = (lazyWriter) => {
  if (lazyWriter.written > 0) {
    lazyWriter.clientStructs.push({ written: lazyWriter.written, restEncoder: toUint8Array(lazyWriter.encoder.restEncoder) });
    lazyWriter.encoder.restEncoder = createEncoder();
    lazyWriter.written = 0;
  }
};
var writeStructToLazyStructWriter = (lazyWriter, struct, offset) => {
  if (lazyWriter.written > 0 && lazyWriter.currClient !== struct.id.client) {
    flushLazyStructWriter(lazyWriter);
  }
  if (lazyWriter.written === 0) {
    lazyWriter.currClient = struct.id.client;
    lazyWriter.encoder.writeClient(struct.id.client);
    writeVarUint(lazyWriter.encoder.restEncoder, struct.id.clock + offset);
  }
  struct.write(lazyWriter.encoder, offset);
  lazyWriter.written++;
};
var finishLazyStructWriting = (lazyWriter) => {
  flushLazyStructWriter(lazyWriter);
  const restEncoder = lazyWriter.encoder.restEncoder;
  writeVarUint(restEncoder, lazyWriter.clientStructs.length);
  for (let i2 = 0; i2 < lazyWriter.clientStructs.length; i2++) {
    const partStructs = lazyWriter.clientStructs[i2];
    writeVarUint(restEncoder, partStructs.written);
    writeUint8Array(restEncoder, partStructs.restEncoder);
  }
};
var convertUpdateFormat = (update, blockTransformer, YDecoder, YEncoder) => {
  const updateDecoder = new YDecoder(createDecoder(update));
  const lazyDecoder = new LazyStructReader(updateDecoder, false);
  const updateEncoder = new YEncoder();
  const lazyWriter = new LazyStructWriter(updateEncoder);
  for (let curr = lazyDecoder.curr; curr !== null; curr = lazyDecoder.next()) {
    writeStructToLazyStructWriter(lazyWriter, blockTransformer(curr), 0);
  }
  finishLazyStructWriting(lazyWriter);
  const ds = readDeleteSet(updateDecoder);
  writeDeleteSet(updateEncoder, ds);
  return updateEncoder.toUint8Array();
};
var convertUpdateFormatV2ToV1 = (update) => convertUpdateFormat(update, id, UpdateDecoderV2, UpdateEncoderV1);
var errorComputeChanges = "You must not compute changes after the event-handler fired.";
var YEvent = class {
  /**
   * @param {T} target The changed type.
   * @param {Transaction} transaction
   */
  constructor(target, transaction) {
    this.target = target;
    this.currentTarget = target;
    this.transaction = transaction;
    this._changes = null;
    this._keys = null;
    this._delta = null;
    this._path = null;
  }
  /**
   * Computes the path from `y` to the changed type.
   *
   * @todo v14 should standardize on path: Array<{parent, index}> because that is easier to work with.
   *
   * The following property holds:
   * @example
   *   let type = y
   *   event.path.forEach(dir => {
   *     type = type.get(dir)
   *   })
   *   type === event.target // => true
   */
  get path() {
    return this._path || (this._path = getPathTo(this.currentTarget, this.target));
  }
  /**
   * Check if a struct is deleted by this event.
   *
   * In contrast to change.deleted, this method also returns true if the struct was added and then deleted.
   *
   * @param {AbstractStruct} struct
   * @return {boolean}
   */
  deletes(struct) {
    return isDeleted(this.transaction.deleteSet, struct.id);
  }
  /**
   * @type {Map<string, { action: 'add' | 'update' | 'delete', oldValue: any }>}
   */
  get keys() {
    if (this._keys === null) {
      if (this.transaction.doc._transactionCleanups.length === 0) {
        throw create3(errorComputeChanges);
      }
      const keys2 = /* @__PURE__ */ new Map();
      const target = this.target;
      const changed = (
        /** @type Set<string|null> */
        this.transaction.changed.get(target)
      );
      changed.forEach((key) => {
        if (key !== null) {
          const item = (
            /** @type {Item} */
            target._map.get(key)
          );
          let action;
          let oldValue;
          if (this.adds(item)) {
            let prev = item.left;
            while (prev !== null && this.adds(prev)) {
              prev = prev.left;
            }
            if (this.deletes(item)) {
              if (prev !== null && this.deletes(prev)) {
                action = "delete";
                oldValue = last(prev.content.getContent());
              } else {
                return;
              }
            } else {
              if (prev !== null && this.deletes(prev)) {
                action = "update";
                oldValue = last(prev.content.getContent());
              } else {
                action = "add";
                oldValue = void 0;
              }
            }
          } else {
            if (this.deletes(item)) {
              action = "delete";
              oldValue = last(
                /** @type {Item} */
                item.content.getContent()
              );
            } else {
              return;
            }
          }
          keys2.set(key, { action, oldValue });
        }
      });
      this._keys = keys2;
    }
    return this._keys;
  }
  /**
   * This is a computed property. Note that this can only be safely computed during the
   * event call. Computing this property after other changes happened might result in
   * unexpected behavior (incorrect computation of deltas). A safe way to collect changes
   * is to store the `changes` or the `delta` object. Avoid storing the `transaction` object.
   *
   * @type {Array<{insert?: string | Array<any> | object | AbstractType<any>, retain?: number, delete?: number, attributes?: Object<string, any>}>}
   */
  get delta() {
    return this.changes.delta;
  }
  /**
   * Check if a struct is added by this event.
   *
   * In contrast to change.deleted, this method also returns true if the struct was added and then deleted.
   *
   * @param {AbstractStruct} struct
   * @return {boolean}
   */
  adds(struct) {
    return struct.id.clock >= (this.transaction.beforeState.get(struct.id.client) || 0);
  }
  /**
   * This is a computed property. Note that this can only be safely computed during the
   * event call. Computing this property after other changes happened might result in
   * unexpected behavior (incorrect computation of deltas). A safe way to collect changes
   * is to store the `changes` or the `delta` object. Avoid storing the `transaction` object.
   *
   * @type {{added:Set<Item>,deleted:Set<Item>,keys:Map<string,{action:'add'|'update'|'delete',oldValue:any}>,delta:Array<{insert?:Array<any>|string, delete?:number, retain?:number}>}}
   */
  get changes() {
    let changes = this._changes;
    if (changes === null) {
      if (this.transaction.doc._transactionCleanups.length === 0) {
        throw create3(errorComputeChanges);
      }
      const target = this.target;
      const added = create2();
      const deleted = create2();
      const delta = [];
      changes = {
        added,
        deleted,
        delta,
        keys: this.keys
      };
      const changed = (
        /** @type Set<string|null> */
        this.transaction.changed.get(target)
      );
      if (changed.has(null)) {
        let lastOp = null;
        const packOp = () => {
          if (lastOp) {
            delta.push(lastOp);
          }
        };
        for (let item = target._start; item !== null; item = item.right) {
          if (item.deleted) {
            if (this.deletes(item) && !this.adds(item)) {
              if (lastOp === null || lastOp.delete === void 0) {
                packOp();
                lastOp = { delete: 0 };
              }
              lastOp.delete += item.length;
              deleted.add(item);
            }
          } else {
            if (this.adds(item)) {
              if (lastOp === null || lastOp.insert === void 0) {
                packOp();
                lastOp = { insert: [] };
              }
              lastOp.insert = lastOp.insert.concat(item.content.getContent());
              added.add(item);
            } else {
              if (lastOp === null || lastOp.retain === void 0) {
                packOp();
                lastOp = { retain: 0 };
              }
              lastOp.retain += item.length;
            }
          }
        }
        if (lastOp !== null && lastOp.retain === void 0) {
          packOp();
        }
      }
      this._changes = changes;
    }
    return (
      /** @type {any} */
      changes
    );
  }
};
var getPathTo = (parent, child) => {
  const path = [];
  while (child._item !== null && child !== parent) {
    if (child._item.parentSub !== null) {
      path.unshift(child._item.parentSub);
    } else {
      let i2 = 0;
      let c = (
        /** @type {AbstractType<any>} */
        child._item.parent._start
      );
      while (c !== child._item && c !== null) {
        if (!c.deleted && c.countable) {
          i2 += c.length;
        }
        c = c.right;
      }
      path.unshift(i2);
    }
    child = /** @type {AbstractType<any>} */
    child._item.parent;
  }
  return path;
};
var warnPrematureAccess = () => {
  warn("Invalid access: Add Yjs type to a document before reading data.");
};
var maxSearchMarker = 80;
var globalSearchMarkerTimestamp = 0;
var ArraySearchMarker = class {
  /**
   * @param {Item} p
   * @param {number} index
   */
  constructor(p, index) {
    p.marker = true;
    this.p = p;
    this.index = index;
    this.timestamp = globalSearchMarkerTimestamp++;
  }
};
var refreshMarkerTimestamp = (marker) => {
  marker.timestamp = globalSearchMarkerTimestamp++;
};
var overwriteMarker = (marker, p, index) => {
  marker.p.marker = false;
  marker.p = p;
  p.marker = true;
  marker.index = index;
  marker.timestamp = globalSearchMarkerTimestamp++;
};
var markPosition = (searchMarker, p, index) => {
  if (searchMarker.length >= maxSearchMarker) {
    const marker = searchMarker.reduce((a, b) => a.timestamp < b.timestamp ? a : b);
    overwriteMarker(marker, p, index);
    return marker;
  } else {
    const pm = new ArraySearchMarker(p, index);
    searchMarker.push(pm);
    return pm;
  }
};
var findMarker = (yarray, index) => {
  if (yarray._start === null || index === 0 || yarray._searchMarker === null) {
    return null;
  }
  const marker = yarray._searchMarker.length === 0 ? null : yarray._searchMarker.reduce((a, b) => abs(index - a.index) < abs(index - b.index) ? a : b);
  let p = yarray._start;
  let pindex = 0;
  if (marker !== null) {
    p = marker.p;
    pindex = marker.index;
    refreshMarkerTimestamp(marker);
  }
  while (p.right !== null && pindex < index) {
    if (!p.deleted && p.countable) {
      if (index < pindex + p.length) {
        break;
      }
      pindex += p.length;
    }
    p = p.right;
  }
  while (p.left !== null && pindex > index) {
    p = p.left;
    if (!p.deleted && p.countable) {
      pindex -= p.length;
    }
  }
  while (p.left !== null && p.left.id.client === p.id.client && p.left.id.clock + p.left.length === p.id.clock) {
    p = p.left;
    if (!p.deleted && p.countable) {
      pindex -= p.length;
    }
  }
  if (marker !== null && abs(marker.index - pindex) < /** @type {YText|YArray<any>} */
  p.parent.length / maxSearchMarker) {
    overwriteMarker(marker, p, pindex);
    return marker;
  } else {
    return markPosition(yarray._searchMarker, p, pindex);
  }
};
var updateMarkerChanges = (searchMarker, index, len) => {
  for (let i2 = searchMarker.length - 1; i2 >= 0; i2--) {
    const m = searchMarker[i2];
    if (len > 0) {
      let p = m.p;
      p.marker = false;
      while (p && (p.deleted || !p.countable)) {
        p = p.left;
        if (p && !p.deleted && p.countable) {
          m.index -= p.length;
        }
      }
      if (p === null || p.marker === true) {
        searchMarker.splice(i2, 1);
        continue;
      }
      m.p = p;
      p.marker = true;
    }
    if (index < m.index || len > 0 && index === m.index) {
      m.index = max(index, m.index + len);
    }
  }
};
var callTypeObservers = (type, transaction, event) => {
  const changedType = type;
  const changedParentTypes = transaction.changedParentTypes;
  while (true) {
    setIfUndefined(changedParentTypes, type, () => []).push(event);
    if (type._item === null) {
      break;
    }
    type = /** @type {AbstractType<any>} */
    type._item.parent;
  }
  callEventHandlerListeners(changedType._eH, event, transaction);
};
var AbstractType = class {
  constructor() {
    this._item = null;
    this._map = /* @__PURE__ */ new Map();
    this._start = null;
    this.doc = null;
    this._length = 0;
    this._eH = createEventHandler();
    this._dEH = createEventHandler();
    this._searchMarker = null;
  }
  /**
   * @return {AbstractType<any>|null}
   */
  get parent() {
    return this._item ? (
      /** @type {AbstractType<any>} */
      this._item.parent
    ) : null;
  }
  /**
   * Integrate this type into the Yjs instance.
   *
   * * Save this struct in the os
   * * This type is sent to other client
   * * Observer functions are fired
   *
   * @param {Doc} y The Yjs instance
   * @param {Item|null} item
   */
  _integrate(y, item) {
    this.doc = y;
    this._item = item;
  }
  /**
   * @return {AbstractType<EventType>}
   */
  _copy() {
    throw methodUnimplemented();
  }
  /**
   * Makes a copy of this data type that can be included somewhere else.
   *
   * Note that the content is only readable _after_ it has been included somewhere in the Ydoc.
   *
   * @return {AbstractType<EventType>}
   */
  clone() {
    throw methodUnimplemented();
  }
  /**
   * @param {UpdateEncoderV1 | UpdateEncoderV2} _encoder
   */
  _write(_encoder) {
  }
  /**
   * The first non-deleted item
   */
  get _first() {
    let n = this._start;
    while (n !== null && n.deleted) {
      n = n.right;
    }
    return n;
  }
  /**
   * Creates YEvent and calls all type observers.
   * Must be implemented by each type.
   *
   * @param {Transaction} transaction
   * @param {Set<null|string>} _parentSubs Keys changed on this type. `null` if list was modified.
   */
  _callObserver(transaction, _parentSubs) {
    if (!transaction.local && this._searchMarker) {
      this._searchMarker.length = 0;
    }
  }
  /**
   * Observe all events that are created on this type.
   *
   * @param {function(EventType, Transaction):void} f Observer function
   */
  observe(f) {
    addEventHandlerListener(this._eH, f);
  }
  /**
   * Observe all events that are created by this type and its children.
   *
   * @param {function(Array<YEvent<any>>,Transaction):void} f Observer function
   */
  observeDeep(f) {
    addEventHandlerListener(this._dEH, f);
  }
  /**
   * Unregister an observer function.
   *
   * @param {function(EventType,Transaction):void} f Observer function
   */
  unobserve(f) {
    removeEventHandlerListener(this._eH, f);
  }
  /**
   * Unregister an observer function.
   *
   * @param {function(Array<YEvent<any>>,Transaction):void} f Observer function
   */
  unobserveDeep(f) {
    removeEventHandlerListener(this._dEH, f);
  }
  /**
   * @abstract
   * @return {any}
   */
  toJSON() {
  }
};
var typeListSlice = (type, start, end) => {
  type.doc ?? warnPrematureAccess();
  if (start < 0) {
    start = type._length + start;
  }
  if (end < 0) {
    end = type._length + end;
  }
  let len = end - start;
  const cs = [];
  let n = type._start;
  while (n !== null && len > 0) {
    if (n.countable && !n.deleted) {
      const c = n.content.getContent();
      if (c.length <= start) {
        start -= c.length;
      } else {
        for (let i2 = start; i2 < c.length && len > 0; i2++) {
          cs.push(c[i2]);
          len--;
        }
        start = 0;
      }
    }
    n = n.right;
  }
  return cs;
};
var typeListToArray = (type) => {
  type.doc ?? warnPrematureAccess();
  const cs = [];
  let n = type._start;
  while (n !== null) {
    if (n.countable && !n.deleted) {
      const c = n.content.getContent();
      for (let i2 = 0; i2 < c.length; i2++) {
        cs.push(c[i2]);
      }
    }
    n = n.right;
  }
  return cs;
};
var typeListForEach = (type, f) => {
  let index = 0;
  let n = type._start;
  type.doc ?? warnPrematureAccess();
  while (n !== null) {
    if (n.countable && !n.deleted) {
      const c = n.content.getContent();
      for (let i2 = 0; i2 < c.length; i2++) {
        f(c[i2], index++, type);
      }
    }
    n = n.right;
  }
};
var typeListMap = (type, f) => {
  const result = [];
  typeListForEach(type, (c, i2) => {
    result.push(f(c, i2, type));
  });
  return result;
};
var typeListCreateIterator = (type) => {
  let n = type._start;
  let currentContent = null;
  let currentContentIndex = 0;
  return {
    [Symbol.iterator]() {
      return this;
    },
    next: () => {
      if (currentContent === null) {
        while (n !== null && n.deleted) {
          n = n.right;
        }
        if (n === null) {
          return {
            done: true,
            value: void 0
          };
        }
        currentContent = n.content.getContent();
        currentContentIndex = 0;
        n = n.right;
      }
      const value = currentContent[currentContentIndex++];
      if (currentContent.length <= currentContentIndex) {
        currentContent = null;
      }
      return {
        done: false,
        value
      };
    }
  };
};
var typeListGet = (type, index) => {
  type.doc ?? warnPrematureAccess();
  const marker = findMarker(type, index);
  let n = type._start;
  if (marker !== null) {
    n = marker.p;
    index -= marker.index;
  }
  for (; n !== null; n = n.right) {
    if (!n.deleted && n.countable) {
      if (index < n.length) {
        return n.content.getContent()[index];
      }
      index -= n.length;
    }
  }
};
var typeListInsertGenericsAfter = (transaction, parent, referenceItem, content) => {
  let left = referenceItem;
  const doc2 = transaction.doc;
  const ownClientId = doc2.clientID;
  const store = doc2.store;
  const right = referenceItem === null ? parent._start : referenceItem.right;
  let jsonContent = [];
  const packJsonContent = () => {
    if (jsonContent.length > 0) {
      left = new Item(createID(ownClientId, getState(store, ownClientId)), left, left && left.lastId, right, right && right.id, parent, null, new ContentAny(jsonContent));
      left.integrate(transaction, 0);
      jsonContent = [];
    }
  };
  content.forEach((c) => {
    if (c === null) {
      jsonContent.push(c);
    } else {
      switch (c.constructor) {
        case Number:
        case Object:
        case Boolean:
        case Array:
        case String:
          jsonContent.push(c);
          break;
        default:
          packJsonContent();
          switch (c.constructor) {
            case Uint8Array:
            case ArrayBuffer:
              left = new Item(createID(ownClientId, getState(store, ownClientId)), left, left && left.lastId, right, right && right.id, parent, null, new ContentBinary(new Uint8Array(
                /** @type {Uint8Array} */
                c
              )));
              left.integrate(transaction, 0);
              break;
            case Doc:
              left = new Item(createID(ownClientId, getState(store, ownClientId)), left, left && left.lastId, right, right && right.id, parent, null, new ContentDoc(
                /** @type {Doc} */
                c
              ));
              left.integrate(transaction, 0);
              break;
            default:
              if (c instanceof AbstractType) {
                left = new Item(createID(ownClientId, getState(store, ownClientId)), left, left && left.lastId, right, right && right.id, parent, null, new ContentType(c));
                left.integrate(transaction, 0);
              } else {
                throw new Error("Unexpected content type in insert operation");
              }
          }
      }
    }
  });
  packJsonContent();
};
var lengthExceeded = () => create3("Length exceeded!");
var typeListInsertGenerics = (transaction, parent, index, content) => {
  if (index > parent._length) {
    throw lengthExceeded();
  }
  if (index === 0) {
    if (parent._searchMarker) {
      updateMarkerChanges(parent._searchMarker, index, content.length);
    }
    return typeListInsertGenericsAfter(transaction, parent, null, content);
  }
  const startIndex = index;
  const marker = findMarker(parent, index);
  let n = parent._start;
  if (marker !== null) {
    n = marker.p;
    index -= marker.index;
    if (index === 0) {
      n = n.prev;
      index += n && n.countable && !n.deleted ? n.length : 0;
    }
  }
  for (; n !== null; n = n.right) {
    if (!n.deleted && n.countable) {
      if (index <= n.length) {
        if (index < n.length) {
          getItemCleanStart(transaction, createID(n.id.client, n.id.clock + index));
        }
        break;
      }
      index -= n.length;
    }
  }
  if (parent._searchMarker) {
    updateMarkerChanges(parent._searchMarker, startIndex, content.length);
  }
  return typeListInsertGenericsAfter(transaction, parent, n, content);
};
var typeListPushGenerics = (transaction, parent, content) => {
  const marker = (parent._searchMarker || []).reduce((maxMarker, currMarker) => currMarker.index > maxMarker.index ? currMarker : maxMarker, { index: 0, p: parent._start });
  let n = marker.p;
  if (n) {
    while (n.right) {
      n = n.right;
    }
  }
  return typeListInsertGenericsAfter(transaction, parent, n, content);
};
var typeListDelete = (transaction, parent, index, length2) => {
  if (length2 === 0) {
    return;
  }
  const startIndex = index;
  const startLength = length2;
  const marker = findMarker(parent, index);
  let n = parent._start;
  if (marker !== null) {
    n = marker.p;
    index -= marker.index;
  }
  for (; n !== null && index > 0; n = n.right) {
    if (!n.deleted && n.countable) {
      if (index < n.length) {
        getItemCleanStart(transaction, createID(n.id.client, n.id.clock + index));
      }
      index -= n.length;
    }
  }
  while (length2 > 0 && n !== null) {
    if (!n.deleted) {
      if (length2 < n.length) {
        getItemCleanStart(transaction, createID(n.id.client, n.id.clock + length2));
      }
      n.delete(transaction);
      length2 -= n.length;
    }
    n = n.right;
  }
  if (length2 > 0) {
    throw lengthExceeded();
  }
  if (parent._searchMarker) {
    updateMarkerChanges(
      parent._searchMarker,
      startIndex,
      -startLength + length2
      /* in case we remove the above exception */
    );
  }
};
var typeMapDelete = (transaction, parent, key) => {
  const c = parent._map.get(key);
  if (c !== void 0) {
    c.delete(transaction);
  }
};
var typeMapSet = (transaction, parent, key, value) => {
  const left = parent._map.get(key) || null;
  const doc2 = transaction.doc;
  const ownClientId = doc2.clientID;
  let content;
  if (value == null) {
    content = new ContentAny([value]);
  } else {
    switch (value.constructor) {
      case Number:
      case Object:
      case Boolean:
      case Array:
      case String:
      case Date:
      case BigInt:
        content = new ContentAny([value]);
        break;
      case Uint8Array:
        content = new ContentBinary(
          /** @type {Uint8Array} */
          value
        );
        break;
      case Doc:
        content = new ContentDoc(
          /** @type {Doc} */
          value
        );
        break;
      default:
        if (value instanceof AbstractType) {
          content = new ContentType(value);
        } else {
          throw new Error("Unexpected content type");
        }
    }
  }
  new Item(createID(ownClientId, getState(doc2.store, ownClientId)), left, left && left.lastId, null, null, parent, key, content).integrate(transaction, 0);
};
var typeMapGet = (parent, key) => {
  parent.doc ?? warnPrematureAccess();
  const val = parent._map.get(key);
  return val !== void 0 && !val.deleted ? val.content.getContent()[val.length - 1] : void 0;
};
var typeMapGetAll = (parent) => {
  const res = {};
  parent.doc ?? warnPrematureAccess();
  parent._map.forEach((value, key) => {
    if (!value.deleted) {
      res[key] = value.content.getContent()[value.length - 1];
    }
  });
  return res;
};
var typeMapHas = (parent, key) => {
  parent.doc ?? warnPrematureAccess();
  const val = parent._map.get(key);
  return val !== void 0 && !val.deleted;
};
var typeMapGetAllSnapshot = (parent, snapshot) => {
  const res = {};
  parent._map.forEach((value, key) => {
    let v = value;
    while (v !== null && (!snapshot.sv.has(v.id.client) || v.id.clock >= (snapshot.sv.get(v.id.client) || 0))) {
      v = v.left;
    }
    if (v !== null && isVisible(v, snapshot)) {
      res[key] = v.content.getContent()[v.length - 1];
    }
  });
  return res;
};
var createMapIterator = (type) => {
  type.doc ?? warnPrematureAccess();
  return iteratorFilter(
    type._map.entries(),
    /** @param {any} entry */
    (entry) => !entry[1].deleted
  );
};
var YArrayEvent = class extends YEvent {
};
var YArray = class _YArray extends AbstractType {
  constructor() {
    super();
    this._prelimContent = [];
    this._searchMarker = [];
  }
  /**
   * Construct a new YArray containing the specified items.
   * @template {Object<string,any>|Array<any>|number|null|string|Uint8Array} T
   * @param {Array<T>} items
   * @return {YArray<T>}
   */
  static from(items) {
    const a = new _YArray();
    a.push(items);
    return a;
  }
  /**
   * Integrate this type into the Yjs instance.
   *
   * * Save this struct in the os
   * * This type is sent to other client
   * * Observer functions are fired
   *
   * @param {Doc} y The Yjs instance
   * @param {Item} item
   */
  _integrate(y, item) {
    super._integrate(y, item);
    this.insert(
      0,
      /** @type {Array<any>} */
      this._prelimContent
    );
    this._prelimContent = null;
  }
  /**
   * @return {YArray<T>}
   */
  _copy() {
    return new _YArray();
  }
  /**
   * Makes a copy of this data type that can be included somewhere else.
   *
   * Note that the content is only readable _after_ it has been included somewhere in the Ydoc.
   *
   * @return {YArray<T>}
   */
  clone() {
    const arr = new _YArray();
    arr.insert(0, this.toArray().map(
      (el) => el instanceof AbstractType ? (
        /** @type {typeof el} */
        el.clone()
      ) : el
    ));
    return arr;
  }
  get length() {
    this.doc ?? warnPrematureAccess();
    return this._length;
  }
  /**
   * Creates YArrayEvent and calls observers.
   *
   * @param {Transaction} transaction
   * @param {Set<null|string>} parentSubs Keys changed on this type. `null` if list was modified.
   */
  _callObserver(transaction, parentSubs) {
    super._callObserver(transaction, parentSubs);
    callTypeObservers(this, transaction, new YArrayEvent(this, transaction));
  }
  /**
   * Inserts new content at an index.
   *
   * Important: This function expects an array of content. Not just a content
   * object. The reason for this "weirdness" is that inserting several elements
   * is very efficient when it is done as a single operation.
   *
   * @example
   *  // Insert character 'a' at position 0
   *  yarray.insert(0, ['a'])
   *  // Insert numbers 1, 2 at position 1
   *  yarray.insert(1, [1, 2])
   *
   * @param {number} index The index to insert content at.
   * @param {Array<T>} content The array of content
   */
  insert(index, content) {
    if (this.doc !== null) {
      transact(this.doc, (transaction) => {
        typeListInsertGenerics(
          transaction,
          this,
          index,
          /** @type {any} */
          content
        );
      });
    } else {
      this._prelimContent.splice(index, 0, ...content);
    }
  }
  /**
   * Appends content to this YArray.
   *
   * @param {Array<T>} content Array of content to append.
   *
   * @todo Use the following implementation in all types.
   */
  push(content) {
    if (this.doc !== null) {
      transact(this.doc, (transaction) => {
        typeListPushGenerics(
          transaction,
          this,
          /** @type {any} */
          content
        );
      });
    } else {
      this._prelimContent.push(...content);
    }
  }
  /**
   * Prepends content to this YArray.
   *
   * @param {Array<T>} content Array of content to prepend.
   */
  unshift(content) {
    this.insert(0, content);
  }
  /**
   * Deletes elements starting from an index.
   *
   * @param {number} index Index at which to start deleting elements
   * @param {number} length The number of elements to remove. Defaults to 1.
   */
  delete(index, length2 = 1) {
    if (this.doc !== null) {
      transact(this.doc, (transaction) => {
        typeListDelete(transaction, this, index, length2);
      });
    } else {
      this._prelimContent.splice(index, length2);
    }
  }
  /**
   * Returns the i-th element from a YArray.
   *
   * @param {number} index The index of the element to return from the YArray
   * @return {T}
   */
  get(index) {
    return typeListGet(this, index);
  }
  /**
   * Transforms this YArray to a JavaScript Array.
   *
   * @return {Array<T>}
   */
  toArray() {
    return typeListToArray(this);
  }
  /**
   * Returns a portion of this YArray into a JavaScript Array selected
   * from start to end (end not included).
   *
   * @param {number} [start]
   * @param {number} [end]
   * @return {Array<T>}
   */
  slice(start = 0, end = this.length) {
    return typeListSlice(this, start, end);
  }
  /**
   * Transforms this Shared Type to a JSON object.
   *
   * @return {Array<any>}
   */
  toJSON() {
    return this.map((c) => c instanceof AbstractType ? c.toJSON() : c);
  }
  /**
   * Returns an Array with the result of calling a provided function on every
   * element of this YArray.
   *
   * @template M
   * @param {function(T,number,YArray<T>):M} f Function that produces an element of the new Array
   * @return {Array<M>} A new array with each element being the result of the
   *                 callback function
   */
  map(f) {
    return typeListMap(
      this,
      /** @type {any} */
      f
    );
  }
  /**
   * Executes a provided function once on every element of this YArray.
   *
   * @param {function(T,number,YArray<T>):void} f A function to execute on every element of this YArray.
   */
  forEach(f) {
    typeListForEach(this, f);
  }
  /**
   * @return {IterableIterator<T>}
   */
  [Symbol.iterator]() {
    return typeListCreateIterator(this);
  }
  /**
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder
   */
  _write(encoder2) {
    encoder2.writeTypeRef(YArrayRefID);
  }
};
var readYArray = (_decoder) => new YArray();
var YMapEvent = class extends YEvent {
  /**
   * @param {YMap<T>} ymap The YArray that changed.
   * @param {Transaction} transaction
   * @param {Set<any>} subs The keys that changed.
   */
  constructor(ymap, transaction, subs) {
    super(ymap, transaction);
    this.keysChanged = subs;
  }
};
var YMap = class _YMap extends AbstractType {
  /**
   *
   * @param {Iterable<readonly [string, any]>=} entries - an optional iterable to initialize the YMap
   */
  constructor(entries) {
    super();
    this._prelimContent = null;
    if (entries === void 0) {
      this._prelimContent = /* @__PURE__ */ new Map();
    } else {
      this._prelimContent = new Map(entries);
    }
  }
  /**
   * Integrate this type into the Yjs instance.
   *
   * * Save this struct in the os
   * * This type is sent to other client
   * * Observer functions are fired
   *
   * @param {Doc} y The Yjs instance
   * @param {Item} item
   */
  _integrate(y, item) {
    super._integrate(y, item);
    this._prelimContent.forEach((value, key) => {
      this.set(key, value);
    });
    this._prelimContent = null;
  }
  /**
   * @return {YMap<MapType>}
   */
  _copy() {
    return new _YMap();
  }
  /**
   * Makes a copy of this data type that can be included somewhere else.
   *
   * Note that the content is only readable _after_ it has been included somewhere in the Ydoc.
   *
   * @return {YMap<MapType>}
   */
  clone() {
    const map2 = new _YMap();
    this.forEach((value, key) => {
      map2.set(key, value instanceof AbstractType ? (
        /** @type {typeof value} */
        value.clone()
      ) : value);
    });
    return map2;
  }
  /**
   * Creates YMapEvent and calls observers.
   *
   * @param {Transaction} transaction
   * @param {Set<null|string>} parentSubs Keys changed on this type. `null` if list was modified.
   */
  _callObserver(transaction, parentSubs) {
    callTypeObservers(this, transaction, new YMapEvent(this, transaction, parentSubs));
  }
  /**
   * Transforms this Shared Type to a JSON object.
   *
   * @return {Object<string,any>}
   */
  toJSON() {
    this.doc ?? warnPrematureAccess();
    const map2 = {};
    this._map.forEach((item, key) => {
      if (!item.deleted) {
        const v = item.content.getContent()[item.length - 1];
        map2[key] = v instanceof AbstractType ? v.toJSON() : v;
      }
    });
    return map2;
  }
  /**
   * Returns the size of the YMap (count of key/value pairs)
   *
   * @return {number}
   */
  get size() {
    return [...createMapIterator(this)].length;
  }
  /**
   * Returns the keys for each element in the YMap Type.
   *
   * @return {IterableIterator<string>}
   */
  keys() {
    return iteratorMap(
      createMapIterator(this),
      /** @param {any} v */
      (v) => v[0]
    );
  }
  /**
   * Returns the values for each element in the YMap Type.
   *
   * @return {IterableIterator<MapType>}
   */
  values() {
    return iteratorMap(
      createMapIterator(this),
      /** @param {any} v */
      (v) => v[1].content.getContent()[v[1].length - 1]
    );
  }
  /**
   * Returns an Iterator of [key, value] pairs
   *
   * @return {IterableIterator<[string, MapType]>}
   */
  entries() {
    return iteratorMap(
      createMapIterator(this),
      /** @param {any} v */
      (v) => (
        /** @type {any} */
        [v[0], v[1].content.getContent()[v[1].length - 1]]
      )
    );
  }
  /**
   * Executes a provided function on once on every key-value pair.
   *
   * @param {function(MapType,string,YMap<MapType>):void} f A function to execute on every element of this YArray.
   */
  forEach(f) {
    this.doc ?? warnPrematureAccess();
    this._map.forEach((item, key) => {
      if (!item.deleted) {
        f(item.content.getContent()[item.length - 1], key, this);
      }
    });
  }
  /**
   * Returns an Iterator of [key, value] pairs
   *
   * @return {IterableIterator<[string, MapType]>}
   */
  [Symbol.iterator]() {
    return this.entries();
  }
  /**
   * Remove a specified element from this YMap.
   *
   * @param {string} key The key of the element to remove.
   */
  delete(key) {
    if (this.doc !== null) {
      transact(this.doc, (transaction) => {
        typeMapDelete(transaction, this, key);
      });
    } else {
      this._prelimContent.delete(key);
    }
  }
  /**
   * Adds or updates an element with a specified key and value.
   * @template {MapType} VAL
   *
   * @param {string} key The key of the element to add to this YMap
   * @param {VAL} value The value of the element to add
   * @return {VAL}
   */
  set(key, value) {
    if (this.doc !== null) {
      transact(this.doc, (transaction) => {
        typeMapSet(
          transaction,
          this,
          key,
          /** @type {any} */
          value
        );
      });
    } else {
      this._prelimContent.set(key, value);
    }
    return value;
  }
  /**
   * Returns a specified element from this YMap.
   *
   * @param {string} key
   * @return {MapType|undefined}
   */
  get(key) {
    return (
      /** @type {any} */
      typeMapGet(this, key)
    );
  }
  /**
   * Returns a boolean indicating whether the specified key exists or not.
   *
   * @param {string} key The key to test.
   * @return {boolean}
   */
  has(key) {
    return typeMapHas(this, key);
  }
  /**
   * Removes all elements from this YMap.
   */
  clear() {
    if (this.doc !== null) {
      transact(this.doc, (transaction) => {
        this.forEach(function(_value, key, map2) {
          typeMapDelete(transaction, map2, key);
        });
      });
    } else {
      this._prelimContent.clear();
    }
  }
  /**
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder
   */
  _write(encoder2) {
    encoder2.writeTypeRef(YMapRefID);
  }
};
var readYMap = (_decoder) => new YMap();
var equalAttrs = (a, b) => a === b || typeof a === "object" && typeof b === "object" && a && b && equalFlat(a, b);
var ItemTextListPosition = class {
  /**
   * @param {Item|null} left
   * @param {Item|null} right
   * @param {number} index
   * @param {Map<string,any>} currentAttributes
   */
  constructor(left, right, index, currentAttributes) {
    this.left = left;
    this.right = right;
    this.index = index;
    this.currentAttributes = currentAttributes;
  }
  /**
   * Only call this if you know that this.right is defined
   */
  forward() {
    if (this.right === null) {
      unexpectedCase();
    }
    switch (this.right.content.constructor) {
      case ContentFormat:
        if (!this.right.deleted) {
          updateCurrentAttributes(
            this.currentAttributes,
            /** @type {ContentFormat} */
            this.right.content
          );
        }
        break;
      default:
        if (!this.right.deleted) {
          this.index += this.right.length;
        }
        break;
    }
    this.left = this.right;
    this.right = this.right.right;
  }
};
var findNextPosition = (transaction, pos, count) => {
  while (pos.right !== null && count > 0) {
    switch (pos.right.content.constructor) {
      case ContentFormat:
        if (!pos.right.deleted) {
          updateCurrentAttributes(
            pos.currentAttributes,
            /** @type {ContentFormat} */
            pos.right.content
          );
        }
        break;
      default:
        if (!pos.right.deleted) {
          if (count < pos.right.length) {
            getItemCleanStart(transaction, createID(pos.right.id.client, pos.right.id.clock + count));
          }
          pos.index += pos.right.length;
          count -= pos.right.length;
        }
        break;
    }
    pos.left = pos.right;
    pos.right = pos.right.right;
  }
  return pos;
};
var findPosition = (transaction, parent, index, useSearchMarker) => {
  const currentAttributes = /* @__PURE__ */ new Map();
  const marker = useSearchMarker ? findMarker(parent, index) : null;
  if (marker) {
    const pos = new ItemTextListPosition(marker.p.left, marker.p, marker.index, currentAttributes);
    return findNextPosition(transaction, pos, index - marker.index);
  } else {
    const pos = new ItemTextListPosition(null, parent._start, 0, currentAttributes);
    return findNextPosition(transaction, pos, index);
  }
};
var insertNegatedAttributes = (transaction, parent, currPos, negatedAttributes) => {
  while (currPos.right !== null && (currPos.right.deleted === true || currPos.right.content.constructor === ContentFormat && equalAttrs(
    negatedAttributes.get(
      /** @type {ContentFormat} */
      currPos.right.content.key
    ),
    /** @type {ContentFormat} */
    currPos.right.content.value
  ))) {
    if (!currPos.right.deleted) {
      negatedAttributes.delete(
        /** @type {ContentFormat} */
        currPos.right.content.key
      );
    }
    currPos.forward();
  }
  const doc2 = transaction.doc;
  const ownClientId = doc2.clientID;
  negatedAttributes.forEach((val, key) => {
    const left = currPos.left;
    const right = currPos.right;
    const nextFormat = new Item(createID(ownClientId, getState(doc2.store, ownClientId)), left, left && left.lastId, right, right && right.id, parent, null, new ContentFormat(key, val));
    nextFormat.integrate(transaction, 0);
    currPos.right = nextFormat;
    currPos.forward();
  });
};
var updateCurrentAttributes = (currentAttributes, format) => {
  const { key, value } = format;
  if (value === null) {
    currentAttributes.delete(key);
  } else {
    currentAttributes.set(key, value);
  }
};
var minimizeAttributeChanges = (currPos, attributes) => {
  while (true) {
    if (currPos.right === null) {
      break;
    } else if (currPos.right.deleted || currPos.right.content.constructor === ContentFormat && equalAttrs(
      attributes[
        /** @type {ContentFormat} */
        currPos.right.content.key
      ] ?? null,
      /** @type {ContentFormat} */
      currPos.right.content.value
    )) ;
    else {
      break;
    }
    currPos.forward();
  }
};
var insertAttributes = (transaction, parent, currPos, attributes) => {
  const doc2 = transaction.doc;
  const ownClientId = doc2.clientID;
  const negatedAttributes = /* @__PURE__ */ new Map();
  for (const key in attributes) {
    const val = attributes[key];
    const currentVal = currPos.currentAttributes.get(key) ?? null;
    if (!equalAttrs(currentVal, val)) {
      negatedAttributes.set(key, currentVal);
      const { left, right } = currPos;
      currPos.right = new Item(createID(ownClientId, getState(doc2.store, ownClientId)), left, left && left.lastId, right, right && right.id, parent, null, new ContentFormat(key, val));
      currPos.right.integrate(transaction, 0);
      currPos.forward();
    }
  }
  return negatedAttributes;
};
var insertText = (transaction, parent, currPos, text2, attributes) => {
  currPos.currentAttributes.forEach((_val, key) => {
    if (attributes[key] === void 0) {
      attributes[key] = null;
    }
  });
  const doc2 = transaction.doc;
  const ownClientId = doc2.clientID;
  minimizeAttributeChanges(currPos, attributes);
  const negatedAttributes = insertAttributes(transaction, parent, currPos, attributes);
  const content = text2.constructor === String ? new ContentString(
    /** @type {string} */
    text2
  ) : text2 instanceof AbstractType ? new ContentType(text2) : new ContentEmbed(text2);
  let { left, right, index } = currPos;
  if (parent._searchMarker) {
    updateMarkerChanges(parent._searchMarker, currPos.index, content.getLength());
  }
  right = new Item(createID(ownClientId, getState(doc2.store, ownClientId)), left, left && left.lastId, right, right && right.id, parent, null, content);
  right.integrate(transaction, 0);
  currPos.right = right;
  currPos.index = index;
  currPos.forward();
  insertNegatedAttributes(transaction, parent, currPos, negatedAttributes);
};
var formatText = (transaction, parent, currPos, length2, attributes) => {
  const doc2 = transaction.doc;
  const ownClientId = doc2.clientID;
  minimizeAttributeChanges(currPos, attributes);
  const negatedAttributes = insertAttributes(transaction, parent, currPos, attributes);
  iterationLoop: while (currPos.right !== null && (length2 > 0 || negatedAttributes.size > 0 && (currPos.right.deleted || currPos.right.content.constructor === ContentFormat))) {
    if (!currPos.right.deleted) {
      switch (currPos.right.content.constructor) {
        case ContentFormat: {
          const { key, value } = (
            /** @type {ContentFormat} */
            currPos.right.content
          );
          const attr = attributes[key];
          if (attr !== void 0) {
            if (equalAttrs(attr, value)) {
              negatedAttributes.delete(key);
            } else {
              if (length2 === 0) {
                break iterationLoop;
              }
              negatedAttributes.set(key, value);
            }
            currPos.right.delete(transaction);
          } else {
            currPos.currentAttributes.set(key, value);
          }
          break;
        }
        default:
          if (length2 < currPos.right.length) {
            getItemCleanStart(transaction, createID(currPos.right.id.client, currPos.right.id.clock + length2));
          }
          length2 -= currPos.right.length;
          break;
      }
    }
    currPos.forward();
  }
  if (length2 > 0) {
    let newlines = "";
    for (; length2 > 0; length2--) {
      newlines += "\n";
    }
    currPos.right = new Item(createID(ownClientId, getState(doc2.store, ownClientId)), currPos.left, currPos.left && currPos.left.lastId, currPos.right, currPos.right && currPos.right.id, parent, null, new ContentString(newlines));
    currPos.right.integrate(transaction, 0);
    currPos.forward();
  }
  insertNegatedAttributes(transaction, parent, currPos, negatedAttributes);
};
var cleanupFormattingGap = (transaction, start, curr, startAttributes, currAttributes) => {
  let end = start;
  const endFormats = create();
  while (end && (!end.countable || end.deleted)) {
    if (!end.deleted && end.content.constructor === ContentFormat) {
      const cf = (
        /** @type {ContentFormat} */
        end.content
      );
      endFormats.set(cf.key, cf);
    }
    end = end.right;
  }
  let cleanups = 0;
  let reachedCurr = false;
  while (start !== end) {
    if (curr === start) {
      reachedCurr = true;
    }
    if (!start.deleted) {
      const content = start.content;
      switch (content.constructor) {
        case ContentFormat: {
          const { key, value } = (
            /** @type {ContentFormat} */
            content
          );
          const startAttrValue = startAttributes.get(key) ?? null;
          if (endFormats.get(key) !== content || startAttrValue === value) {
            start.delete(transaction);
            cleanups++;
            if (!reachedCurr && (currAttributes.get(key) ?? null) === value && startAttrValue !== value) {
              if (startAttrValue === null) {
                currAttributes.delete(key);
              } else {
                currAttributes.set(key, startAttrValue);
              }
            }
          }
          if (!reachedCurr && !start.deleted) {
            updateCurrentAttributes(
              currAttributes,
              /** @type {ContentFormat} */
              content
            );
          }
          break;
        }
      }
    }
    start = /** @type {Item} */
    start.right;
  }
  return cleanups;
};
var cleanupContextlessFormattingGap = (transaction, item) => {
  while (item && item.right && (item.right.deleted || !item.right.countable)) {
    item = item.right;
  }
  const attrs = /* @__PURE__ */ new Set();
  while (item && (item.deleted || !item.countable)) {
    if (!item.deleted && item.content.constructor === ContentFormat) {
      const key = (
        /** @type {ContentFormat} */
        item.content.key
      );
      if (attrs.has(key)) {
        item.delete(transaction);
      } else {
        attrs.add(key);
      }
    }
    item = item.left;
  }
};
var cleanupYTextFormatting = (type) => {
  let res = 0;
  transact(
    /** @type {Doc} */
    type.doc,
    (transaction) => {
      let start = (
        /** @type {Item} */
        type._start
      );
      let end = type._start;
      let startAttributes = create();
      const currentAttributes = copy(startAttributes);
      while (end) {
        if (end.deleted === false) {
          switch (end.content.constructor) {
            case ContentFormat:
              updateCurrentAttributes(
                currentAttributes,
                /** @type {ContentFormat} */
                end.content
              );
              break;
            default:
              res += cleanupFormattingGap(transaction, start, end, startAttributes, currentAttributes);
              startAttributes = copy(currentAttributes);
              start = end;
              break;
          }
        }
        end = end.right;
      }
    }
  );
  return res;
};
var cleanupYTextAfterTransaction = (transaction) => {
  const needFullCleanup = /* @__PURE__ */ new Set();
  const doc2 = transaction.doc;
  for (const [client, afterClock] of transaction.afterState.entries()) {
    const clock = transaction.beforeState.get(client) || 0;
    if (afterClock === clock) {
      continue;
    }
    iterateStructs(
      transaction,
      /** @type {Array<Item|GC>} */
      doc2.store.clients.get(client),
      clock,
      afterClock,
      (item) => {
        if (!item.deleted && /** @type {Item} */
        item.content.constructor === ContentFormat && item.constructor !== GC) {
          needFullCleanup.add(
            /** @type {any} */
            item.parent
          );
        }
      }
    );
  }
  transact(doc2, (t) => {
    iterateDeletedStructs(transaction, transaction.deleteSet, (item) => {
      if (item instanceof GC || !/** @type {YText} */
      item.parent._hasFormatting || needFullCleanup.has(
        /** @type {YText} */
        item.parent
      )) {
        return;
      }
      const parent = (
        /** @type {YText} */
        item.parent
      );
      if (item.content.constructor === ContentFormat) {
        needFullCleanup.add(parent);
      } else {
        cleanupContextlessFormattingGap(t, item);
      }
    });
    for (const yText of needFullCleanup) {
      cleanupYTextFormatting(yText);
    }
  });
};
var deleteText = (transaction, currPos, length2) => {
  const startLength = length2;
  const startAttrs = copy(currPos.currentAttributes);
  const start = currPos.right;
  while (length2 > 0 && currPos.right !== null) {
    if (currPos.right.deleted === false) {
      switch (currPos.right.content.constructor) {
        case ContentType:
        case ContentEmbed:
        case ContentString:
          if (length2 < currPos.right.length) {
            getItemCleanStart(transaction, createID(currPos.right.id.client, currPos.right.id.clock + length2));
          }
          length2 -= currPos.right.length;
          currPos.right.delete(transaction);
          break;
      }
    }
    currPos.forward();
  }
  if (start) {
    cleanupFormattingGap(transaction, start, currPos.right, startAttrs, currPos.currentAttributes);
  }
  const parent = (
    /** @type {AbstractType<any>} */
    /** @type {Item} */
    (currPos.left || currPos.right).parent
  );
  if (parent._searchMarker) {
    updateMarkerChanges(parent._searchMarker, currPos.index, -startLength + length2);
  }
  return currPos;
};
var YTextEvent = class extends YEvent {
  /**
   * @param {YText} ytext
   * @param {Transaction} transaction
   * @param {Set<any>} subs The keys that changed
   */
  constructor(ytext, transaction, subs) {
    super(ytext, transaction);
    this.childListChanged = false;
    this.keysChanged = /* @__PURE__ */ new Set();
    subs.forEach((sub) => {
      if (sub === null) {
        this.childListChanged = true;
      } else {
        this.keysChanged.add(sub);
      }
    });
  }
  /**
   * @type {{added:Set<Item>,deleted:Set<Item>,keys:Map<string,{action:'add'|'update'|'delete',oldValue:any}>,delta:Array<{insert?:Array<any>|string, delete?:number, retain?:number}>}}
   */
  get changes() {
    if (this._changes === null) {
      const changes = {
        keys: this.keys,
        delta: this.delta,
        added: /* @__PURE__ */ new Set(),
        deleted: /* @__PURE__ */ new Set()
      };
      this._changes = changes;
    }
    return (
      /** @type {any} */
      this._changes
    );
  }
  /**
   * Compute the changes in the delta format.
   * A {@link https://quilljs.com/docs/delta/|Quill Delta}) that represents the changes on the document.
   *
   * @type {Array<{insert?:string|object|AbstractType<any>, delete?:number, retain?:number, attributes?: Object<string,any>}>}
   *
   * @public
   */
  get delta() {
    if (this._delta === null) {
      const y = (
        /** @type {Doc} */
        this.target.doc
      );
      const delta = [];
      transact(y, (transaction) => {
        const currentAttributes = /* @__PURE__ */ new Map();
        const oldAttributes = /* @__PURE__ */ new Map();
        let item = this.target._start;
        let action = null;
        const attributes = {};
        let insert = "";
        let retain = 0;
        let deleteLen = 0;
        const addOp = () => {
          if (action !== null) {
            let op = null;
            switch (action) {
              case "delete":
                if (deleteLen > 0) {
                  op = { delete: deleteLen };
                }
                deleteLen = 0;
                break;
              case "insert":
                if (typeof insert === "object" || insert.length > 0) {
                  op = { insert };
                  if (currentAttributes.size > 0) {
                    op.attributes = {};
                    currentAttributes.forEach((value, key) => {
                      if (value !== null) {
                        op.attributes[key] = value;
                      }
                    });
                  }
                }
                insert = "";
                break;
              case "retain":
                if (retain > 0) {
                  op = { retain };
                  if (!isEmpty(attributes)) {
                    op.attributes = assign({}, attributes);
                  }
                }
                retain = 0;
                break;
            }
            if (op) delta.push(op);
            action = null;
          }
        };
        while (item !== null) {
          switch (item.content.constructor) {
            case ContentType:
            case ContentEmbed:
              if (this.adds(item)) {
                if (!this.deletes(item)) {
                  addOp();
                  action = "insert";
                  insert = item.content.getContent()[0];
                  addOp();
                }
              } else if (this.deletes(item)) {
                if (action !== "delete") {
                  addOp();
                  action = "delete";
                }
                deleteLen += 1;
              } else if (!item.deleted) {
                if (action !== "retain") {
                  addOp();
                  action = "retain";
                }
                retain += 1;
              }
              break;
            case ContentString:
              if (this.adds(item)) {
                if (!this.deletes(item)) {
                  if (action !== "insert") {
                    addOp();
                    action = "insert";
                  }
                  insert += /** @type {ContentString} */
                  item.content.str;
                }
              } else if (this.deletes(item)) {
                if (action !== "delete") {
                  addOp();
                  action = "delete";
                }
                deleteLen += item.length;
              } else if (!item.deleted) {
                if (action !== "retain") {
                  addOp();
                  action = "retain";
                }
                retain += item.length;
              }
              break;
            case ContentFormat: {
              const { key, value } = (
                /** @type {ContentFormat} */
                item.content
              );
              if (this.adds(item)) {
                if (!this.deletes(item)) {
                  const curVal = currentAttributes.get(key) ?? null;
                  if (!equalAttrs(curVal, value)) {
                    if (action === "retain") {
                      addOp();
                    }
                    if (equalAttrs(value, oldAttributes.get(key) ?? null)) {
                      delete attributes[key];
                    } else {
                      attributes[key] = value;
                    }
                  } else if (value !== null) {
                    item.delete(transaction);
                  }
                }
              } else if (this.deletes(item)) {
                oldAttributes.set(key, value);
                const curVal = currentAttributes.get(key) ?? null;
                if (!equalAttrs(curVal, value)) {
                  if (action === "retain") {
                    addOp();
                  }
                  attributes[key] = curVal;
                }
              } else if (!item.deleted) {
                oldAttributes.set(key, value);
                const attr = attributes[key];
                if (attr !== void 0) {
                  if (!equalAttrs(attr, value)) {
                    if (action === "retain") {
                      addOp();
                    }
                    if (value === null) {
                      delete attributes[key];
                    } else {
                      attributes[key] = value;
                    }
                  } else if (attr !== null) {
                    item.delete(transaction);
                  }
                }
              }
              if (!item.deleted) {
                if (action === "insert") {
                  addOp();
                }
                updateCurrentAttributes(
                  currentAttributes,
                  /** @type {ContentFormat} */
                  item.content
                );
              }
              break;
            }
          }
          item = item.right;
        }
        addOp();
        while (delta.length > 0) {
          const lastOp = delta[delta.length - 1];
          if (lastOp.retain !== void 0 && lastOp.attributes === void 0) {
            delta.pop();
          } else {
            break;
          }
        }
      });
      this._delta = delta;
    }
    return (
      /** @type {any} */
      this._delta
    );
  }
};
var YText = class _YText extends AbstractType {
  /**
   * @param {String} [string] The initial value of the YText.
   */
  constructor(string) {
    super();
    this._pending = string !== void 0 ? [() => this.insert(0, string)] : [];
    this._searchMarker = [];
    this._hasFormatting = false;
  }
  /**
   * Number of characters of this text type.
   *
   * @type {number}
   */
  get length() {
    this.doc ?? warnPrematureAccess();
    return this._length;
  }
  /**
   * @param {Doc} y
   * @param {Item} item
   */
  _integrate(y, item) {
    super._integrate(y, item);
    try {
      this._pending.forEach((f) => f());
    } catch (e) {
      console.error(e);
    }
    this._pending = null;
  }
  _copy() {
    return new _YText();
  }
  /**
   * Makes a copy of this data type that can be included somewhere else.
   *
   * Note that the content is only readable _after_ it has been included somewhere in the Ydoc.
   *
   * @return {YText}
   */
  clone() {
    const text2 = new _YText();
    text2.applyDelta(this.toDelta());
    return text2;
  }
  /**
   * Creates YTextEvent and calls observers.
   *
   * @param {Transaction} transaction
   * @param {Set<null|string>} parentSubs Keys changed on this type. `null` if list was modified.
   */
  _callObserver(transaction, parentSubs) {
    super._callObserver(transaction, parentSubs);
    const event = new YTextEvent(this, transaction, parentSubs);
    callTypeObservers(this, transaction, event);
    if (!transaction.local && this._hasFormatting) {
      transaction._needFormattingCleanup = true;
    }
  }
  /**
   * Returns the unformatted string representation of this YText type.
   *
   * @public
   */
  toString() {
    this.doc ?? warnPrematureAccess();
    let str = "";
    let n = this._start;
    while (n !== null) {
      if (!n.deleted && n.countable && n.content.constructor === ContentString) {
        str += /** @type {ContentString} */
        n.content.str;
      }
      n = n.right;
    }
    return str;
  }
  /**
   * Returns the unformatted string representation of this YText type.
   *
   * @return {string}
   * @public
   */
  toJSON() {
    return this.toString();
  }
  /**
   * Apply a {@link Delta} on this shared YText type.
   *
   * @param {Array<any>} delta The changes to apply on this element.
   * @param {object}  opts
   * @param {boolean} [opts.sanitize] Sanitize input delta. Removes ending newlines if set to true.
   *
   *
   * @public
   */
  applyDelta(delta, { sanitize = true } = {}) {
    if (this.doc !== null) {
      transact(this.doc, (transaction) => {
        const currPos = new ItemTextListPosition(null, this._start, 0, /* @__PURE__ */ new Map());
        for (let i2 = 0; i2 < delta.length; i2++) {
          const op = delta[i2];
          if (op.insert !== void 0) {
            const ins = !sanitize && typeof op.insert === "string" && i2 === delta.length - 1 && currPos.right === null && op.insert.slice(-1) === "\n" ? op.insert.slice(0, -1) : op.insert;
            if (typeof ins !== "string" || ins.length > 0) {
              insertText(transaction, this, currPos, ins, op.attributes || {});
            }
          } else if (op.retain !== void 0) {
            formatText(transaction, this, currPos, op.retain, op.attributes || {});
          } else if (op.delete !== void 0) {
            deleteText(transaction, currPos, op.delete);
          }
        }
      });
    } else {
      this._pending.push(() => this.applyDelta(delta));
    }
  }
  /**
   * Returns the Delta representation of this YText type.
   *
   * @param {Snapshot} [snapshot]
   * @param {Snapshot} [prevSnapshot]
   * @param {function('removed' | 'added', ID):any} [computeYChange]
   * @return {any} The Delta representation of this type.
   *
   * @public
   */
  toDelta(snapshot, prevSnapshot, computeYChange) {
    this.doc ?? warnPrematureAccess();
    const ops = [];
    const currentAttributes = /* @__PURE__ */ new Map();
    const doc2 = (
      /** @type {Doc} */
      this.doc
    );
    let str = "";
    let n = this._start;
    function packStr() {
      if (str.length > 0) {
        const attributes = {};
        let addAttributes = false;
        currentAttributes.forEach((value, key) => {
          addAttributes = true;
          attributes[key] = value;
        });
        const op = { insert: str };
        if (addAttributes) {
          op.attributes = attributes;
        }
        ops.push(op);
        str = "";
      }
    }
    const computeDelta = () => {
      while (n !== null) {
        if (isVisible(n, snapshot) || prevSnapshot !== void 0 && isVisible(n, prevSnapshot)) {
          switch (n.content.constructor) {
            case ContentString: {
              const cur = currentAttributes.get("ychange");
              if (snapshot !== void 0 && !isVisible(n, snapshot)) {
                if (cur === void 0 || cur.user !== n.id.client || cur.type !== "removed") {
                  packStr();
                  currentAttributes.set("ychange", computeYChange ? computeYChange("removed", n.id) : { type: "removed" });
                }
              } else if (prevSnapshot !== void 0 && !isVisible(n, prevSnapshot)) {
                if (cur === void 0 || cur.user !== n.id.client || cur.type !== "added") {
                  packStr();
                  currentAttributes.set("ychange", computeYChange ? computeYChange("added", n.id) : { type: "added" });
                }
              } else if (cur !== void 0) {
                packStr();
                currentAttributes.delete("ychange");
              }
              str += /** @type {ContentString} */
              n.content.str;
              break;
            }
            case ContentType:
            case ContentEmbed: {
              packStr();
              const op = {
                insert: n.content.getContent()[0]
              };
              if (currentAttributes.size > 0) {
                const attrs = (
                  /** @type {Object<string,any>} */
                  {}
                );
                op.attributes = attrs;
                currentAttributes.forEach((value, key) => {
                  attrs[key] = value;
                });
              }
              ops.push(op);
              break;
            }
            case ContentFormat:
              if (isVisible(n, snapshot)) {
                packStr();
                updateCurrentAttributes(
                  currentAttributes,
                  /** @type {ContentFormat} */
                  n.content
                );
              }
              break;
          }
        }
        n = n.right;
      }
      packStr();
    };
    if (snapshot || prevSnapshot) {
      transact(doc2, (transaction) => {
        if (snapshot) {
          splitSnapshotAffectedStructs(transaction, snapshot);
        }
        if (prevSnapshot) {
          splitSnapshotAffectedStructs(transaction, prevSnapshot);
        }
        computeDelta();
      }, "cleanup");
    } else {
      computeDelta();
    }
    return ops;
  }
  /**
   * Insert text at a given index.
   *
   * @param {number} index The index at which to start inserting.
   * @param {String} text The text to insert at the specified position.
   * @param {TextAttributes} [attributes] Optionally define some formatting
   *                                    information to apply on the inserted
   *                                    Text.
   * @public
   */
  insert(index, text2, attributes) {
    if (text2.length <= 0) {
      return;
    }
    const y = this.doc;
    if (y !== null) {
      transact(y, (transaction) => {
        const pos = findPosition(transaction, this, index, !attributes);
        if (!attributes) {
          attributes = {};
          pos.currentAttributes.forEach((v, k) => {
            attributes[k] = v;
          });
        }
        insertText(transaction, this, pos, text2, attributes);
      });
    } else {
      this._pending.push(() => this.insert(index, text2, attributes));
    }
  }
  /**
   * Inserts an embed at a index.
   *
   * @param {number} index The index to insert the embed at.
   * @param {Object | AbstractType<any>} embed The Object that represents the embed.
   * @param {TextAttributes} [attributes] Attribute information to apply on the
   *                                    embed
   *
   * @public
   */
  insertEmbed(index, embed, attributes) {
    const y = this.doc;
    if (y !== null) {
      transact(y, (transaction) => {
        const pos = findPosition(transaction, this, index, !attributes);
        insertText(transaction, this, pos, embed, attributes || {});
      });
    } else {
      this._pending.push(() => this.insertEmbed(index, embed, attributes || {}));
    }
  }
  /**
   * Deletes text starting from an index.
   *
   * @param {number} index Index at which to start deleting.
   * @param {number} length The number of characters to remove. Defaults to 1.
   *
   * @public
   */
  delete(index, length2) {
    if (length2 === 0) {
      return;
    }
    const y = this.doc;
    if (y !== null) {
      transact(y, (transaction) => {
        deleteText(transaction, findPosition(transaction, this, index, true), length2);
      });
    } else {
      this._pending.push(() => this.delete(index, length2));
    }
  }
  /**
   * Assigns properties to a range of text.
   *
   * @param {number} index The position where to start formatting.
   * @param {number} length The amount of characters to assign properties to.
   * @param {TextAttributes} attributes Attribute information to apply on the
   *                                    text.
   *
   * @public
   */
  format(index, length2, attributes) {
    if (length2 === 0) {
      return;
    }
    const y = this.doc;
    if (y !== null) {
      transact(y, (transaction) => {
        const pos = findPosition(transaction, this, index, false);
        if (pos.right === null) {
          return;
        }
        formatText(transaction, this, pos, length2, attributes);
      });
    } else {
      this._pending.push(() => this.format(index, length2, attributes));
    }
  }
  /**
   * Removes an attribute.
   *
   * @note Xml-Text nodes don't have attributes. You can use this feature to assign properties to complete text-blocks.
   *
   * @param {String} attributeName The attribute name that is to be removed.
   *
   * @public
   */
  removeAttribute(attributeName) {
    if (this.doc !== null) {
      transact(this.doc, (transaction) => {
        typeMapDelete(transaction, this, attributeName);
      });
    } else {
      this._pending.push(() => this.removeAttribute(attributeName));
    }
  }
  /**
   * Sets or updates an attribute.
   *
   * @note Xml-Text nodes don't have attributes. You can use this feature to assign properties to complete text-blocks.
   *
   * @param {String} attributeName The attribute name that is to be set.
   * @param {any} attributeValue The attribute value that is to be set.
   *
   * @public
   */
  setAttribute(attributeName, attributeValue) {
    if (this.doc !== null) {
      transact(this.doc, (transaction) => {
        typeMapSet(transaction, this, attributeName, attributeValue);
      });
    } else {
      this._pending.push(() => this.setAttribute(attributeName, attributeValue));
    }
  }
  /**
   * Returns an attribute value that belongs to the attribute name.
   *
   * @note Xml-Text nodes don't have attributes. You can use this feature to assign properties to complete text-blocks.
   *
   * @param {String} attributeName The attribute name that identifies the
   *                               queried value.
   * @return {any} The queried attribute value.
   *
   * @public
   */
  getAttribute(attributeName) {
    return (
      /** @type {any} */
      typeMapGet(this, attributeName)
    );
  }
  /**
   * Returns all attribute name/value pairs in a JSON Object.
   *
   * @note Xml-Text nodes don't have attributes. You can use this feature to assign properties to complete text-blocks.
   *
   * @return {Object<string, any>} A JSON Object that describes the attributes.
   *
   * @public
   */
  getAttributes() {
    return typeMapGetAll(this);
  }
  /**
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder
   */
  _write(encoder2) {
    encoder2.writeTypeRef(YTextRefID);
  }
};
var readYText = (_decoder) => new YText();
var YXmlTreeWalker = class {
  /**
   * @param {YXmlFragment | YXmlElement} root
   * @param {function(AbstractType<any>):boolean} [f]
   */
  constructor(root, f = () => true) {
    this._filter = f;
    this._root = root;
    this._currentNode = /** @type {Item} */
    root._start;
    this._firstCall = true;
    root.doc ?? warnPrematureAccess();
  }
  [Symbol.iterator]() {
    return this;
  }
  /**
   * Get the next node.
   *
   * @return {IteratorResult<YXmlElement|YXmlText|YXmlHook>} The next node.
   *
   * @public
   */
  next() {
    let n = this._currentNode;
    let type = n && n.content && /** @type {any} */
    n.content.type;
    if (n !== null && (!this._firstCall || n.deleted || !this._filter(type))) {
      do {
        type = /** @type {any} */
        n.content.type;
        if (!n.deleted && (type.constructor === YXmlElement || type.constructor === YXmlFragment) && type._start !== null) {
          n = type._start;
        } else {
          while (n !== null) {
            const nxt = n.next;
            if (nxt !== null) {
              n = nxt;
              break;
            } else if (n.parent === this._root) {
              n = null;
            } else {
              n = /** @type {AbstractType<any>} */
              n.parent._item;
            }
          }
        }
      } while (n !== null && (n.deleted || !this._filter(
        /** @type {ContentType} */
        n.content.type
      )));
    }
    this._firstCall = false;
    if (n === null) {
      return { value: void 0, done: true };
    }
    this._currentNode = n;
    return { value: (
      /** @type {any} */
      n.content.type
    ), done: false };
  }
};
var YXmlFragment = class _YXmlFragment extends AbstractType {
  constructor() {
    super();
    this._prelimContent = [];
  }
  /**
   * @type {YXmlElement|YXmlText|null}
   */
  get firstChild() {
    const first = this._first;
    return first ? first.content.getContent()[0] : null;
  }
  /**
   * Integrate this type into the Yjs instance.
   *
   * * Save this struct in the os
   * * This type is sent to other client
   * * Observer functions are fired
   *
   * @param {Doc} y The Yjs instance
   * @param {Item} item
   */
  _integrate(y, item) {
    super._integrate(y, item);
    this.insert(
      0,
      /** @type {Array<any>} */
      this._prelimContent
    );
    this._prelimContent = null;
  }
  _copy() {
    return new _YXmlFragment();
  }
  /**
   * Makes a copy of this data type that can be included somewhere else.
   *
   * Note that the content is only readable _after_ it has been included somewhere in the Ydoc.
   *
   * @return {YXmlFragment}
   */
  clone() {
    const el = new _YXmlFragment();
    el.insert(0, this.toArray().map((item) => item instanceof AbstractType ? item.clone() : item));
    return el;
  }
  get length() {
    this.doc ?? warnPrematureAccess();
    return this._prelimContent === null ? this._length : this._prelimContent.length;
  }
  /**
   * Create a subtree of childNodes.
   *
   * @example
   * const walker = elem.createTreeWalker(dom => dom.nodeName === 'div')
   * for (let node in walker) {
   *   // `node` is a div node
   *   nop(node)
   * }
   *
   * @param {function(AbstractType<any>):boolean} filter Function that is called on each child element and
   *                          returns a Boolean indicating whether the child
   *                          is to be included in the subtree.
   * @return {YXmlTreeWalker} A subtree and a position within it.
   *
   * @public
   */
  createTreeWalker(filter) {
    return new YXmlTreeWalker(this, filter);
  }
  /**
   * Returns the first YXmlElement that matches the query.
   * Similar to DOM's {@link querySelector}.
   *
   * Query support:
   *   - tagname
   * TODO:
   *   - id
   *   - attribute
   *
   * @param {CSS_Selector} query The query on the children.
   * @return {YXmlElement|YXmlText|YXmlHook|null} The first element that matches the query or null.
   *
   * @public
   */
  querySelector(query) {
    query = query.toUpperCase();
    const iterator = new YXmlTreeWalker(this, (element2) => element2.nodeName && element2.nodeName.toUpperCase() === query);
    const next = iterator.next();
    if (next.done) {
      return null;
    } else {
      return next.value;
    }
  }
  /**
   * Returns all YXmlElements that match the query.
   * Similar to Dom's {@link querySelectorAll}.
   *
   * @todo Does not yet support all queries. Currently only query by tagName.
   *
   * @param {CSS_Selector} query The query on the children
   * @return {Array<YXmlElement|YXmlText|YXmlHook|null>} The elements that match this query.
   *
   * @public
   */
  querySelectorAll(query) {
    query = query.toUpperCase();
    return from(new YXmlTreeWalker(this, (element2) => element2.nodeName && element2.nodeName.toUpperCase() === query));
  }
  /**
   * Creates YXmlEvent and calls observers.
   *
   * @param {Transaction} transaction
   * @param {Set<null|string>} parentSubs Keys changed on this type. `null` if list was modified.
   */
  _callObserver(transaction, parentSubs) {
    callTypeObservers(this, transaction, new YXmlEvent(this, parentSubs, transaction));
  }
  /**
   * Get the string representation of all the children of this YXmlFragment.
   *
   * @return {string} The string representation of all children.
   */
  toString() {
    return typeListMap(this, (xml) => xml.toString()).join("");
  }
  /**
   * @return {string}
   */
  toJSON() {
    return this.toString();
  }
  /**
   * Creates a Dom Element that mirrors this YXmlElement.
   *
   * @param {Document} [_document=document] The document object (you must define
   *                                        this when calling this method in
   *                                        nodejs)
   * @param {Object<string, any>} [hooks={}] Optional property to customize how hooks
   *                                             are presented in the DOM
   * @param {any} [binding] You should not set this property. This is
   *                               used if DomBinding wants to create a
   *                               association to the created DOM type.
   * @return {Node} The {@link https://developer.mozilla.org/en-US/docs/Web/API/Element|Dom Element}
   *
   * @public
   */
  toDOM(_document = document, hooks = {}, binding) {
    const fragment = _document.createDocumentFragment();
    if (binding !== void 0) {
      binding._createAssociation(fragment, this);
    }
    typeListForEach(this, (xmlType) => {
      fragment.insertBefore(xmlType.toDOM(_document, hooks, binding), null);
    });
    return fragment;
  }
  /**
   * Inserts new content at an index.
   *
   * @example
   *  // Insert character 'a' at position 0
   *  xml.insert(0, [new Y.XmlText('text')])
   *
   * @param {number} index The index to insert content at
   * @param {Array<YXmlElement|YXmlText>} content The array of content
   */
  insert(index, content) {
    if (this.doc !== null) {
      transact(this.doc, (transaction) => {
        typeListInsertGenerics(transaction, this, index, content);
      });
    } else {
      this._prelimContent.splice(index, 0, ...content);
    }
  }
  /**
   * Inserts new content at an index.
   *
   * @example
   *  // Insert character 'a' at position 0
   *  xml.insert(0, [new Y.XmlText('text')])
   *
   * @param {null|Item|YXmlElement|YXmlText} ref The index to insert content at
   * @param {Array<YXmlElement|YXmlText>} content The array of content
   */
  insertAfter(ref, content) {
    if (this.doc !== null) {
      transact(this.doc, (transaction) => {
        const refItem = ref && ref instanceof AbstractType ? ref._item : ref;
        typeListInsertGenericsAfter(transaction, this, refItem, content);
      });
    } else {
      const pc = (
        /** @type {Array<any>} */
        this._prelimContent
      );
      const index = ref === null ? 0 : pc.findIndex((el) => el === ref) + 1;
      if (index === 0 && ref !== null) {
        throw create3("Reference item not found");
      }
      pc.splice(index, 0, ...content);
    }
  }
  /**
   * Deletes elements starting from an index.
   *
   * @param {number} index Index at which to start deleting elements
   * @param {number} [length=1] The number of elements to remove. Defaults to 1.
   */
  delete(index, length2 = 1) {
    if (this.doc !== null) {
      transact(this.doc, (transaction) => {
        typeListDelete(transaction, this, index, length2);
      });
    } else {
      this._prelimContent.splice(index, length2);
    }
  }
  /**
   * Transforms this YArray to a JavaScript Array.
   *
   * @return {Array<YXmlElement|YXmlText|YXmlHook>}
   */
  toArray() {
    return typeListToArray(this);
  }
  /**
   * Appends content to this YArray.
   *
   * @param {Array<YXmlElement|YXmlText>} content Array of content to append.
   */
  push(content) {
    this.insert(this.length, content);
  }
  /**
   * Prepends content to this YArray.
   *
   * @param {Array<YXmlElement|YXmlText>} content Array of content to prepend.
   */
  unshift(content) {
    this.insert(0, content);
  }
  /**
   * Returns the i-th element from a YArray.
   *
   * @param {number} index The index of the element to return from the YArray
   * @return {YXmlElement|YXmlText}
   */
  get(index) {
    return typeListGet(this, index);
  }
  /**
   * Returns a portion of this YXmlFragment into a JavaScript Array selected
   * from start to end (end not included).
   *
   * @param {number} [start]
   * @param {number} [end]
   * @return {Array<YXmlElement|YXmlText>}
   */
  slice(start = 0, end = this.length) {
    return typeListSlice(this, start, end);
  }
  /**
   * Executes a provided function on once on every child element.
   *
   * @param {function(YXmlElement|YXmlText,number, typeof self):void} f A function to execute on every element of this YArray.
   */
  forEach(f) {
    typeListForEach(this, f);
  }
  /**
   * Transform the properties of this type to binary and write it to an
   * BinaryEncoder.
   *
   * This is called when this Item is sent to a remote peer.
   *
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder The encoder to write data to.
   */
  _write(encoder2) {
    encoder2.writeTypeRef(YXmlFragmentRefID);
  }
};
var readYXmlFragment = (_decoder) => new YXmlFragment();
var YXmlElement = class _YXmlElement extends YXmlFragment {
  constructor(nodeName = "UNDEFINED") {
    super();
    this.nodeName = nodeName;
    this._prelimAttrs = /* @__PURE__ */ new Map();
  }
  /**
   * @type {YXmlElement|YXmlText|null}
   */
  get nextSibling() {
    const n = this._item ? this._item.next : null;
    return n ? (
      /** @type {YXmlElement|YXmlText} */
      /** @type {ContentType} */
      n.content.type
    ) : null;
  }
  /**
   * @type {YXmlElement|YXmlText|null}
   */
  get prevSibling() {
    const n = this._item ? this._item.prev : null;
    return n ? (
      /** @type {YXmlElement|YXmlText} */
      /** @type {ContentType} */
      n.content.type
    ) : null;
  }
  /**
   * Integrate this type into the Yjs instance.
   *
   * * Save this struct in the os
   * * This type is sent to other client
   * * Observer functions are fired
   *
   * @param {Doc} y The Yjs instance
   * @param {Item} item
   */
  _integrate(y, item) {
    super._integrate(y, item);
    /** @type {Map<string, any>} */
    this._prelimAttrs.forEach((value, key) => {
      this.setAttribute(key, value);
    });
    this._prelimAttrs = null;
  }
  /**
   * Creates an Item with the same effect as this Item (without position effect)
   *
   * @return {YXmlElement}
   */
  _copy() {
    return new _YXmlElement(this.nodeName);
  }
  /**
   * Makes a copy of this data type that can be included somewhere else.
   *
   * Note that the content is only readable _after_ it has been included somewhere in the Ydoc.
   *
   * @return {YXmlElement<KV>}
   */
  clone() {
    const el = new _YXmlElement(this.nodeName);
    const attrs = this.getAttributes();
    forEach(attrs, (value, key) => {
      el.setAttribute(
        key,
        /** @type {any} */
        value
      );
    });
    el.insert(0, this.toArray().map((v) => v instanceof AbstractType ? v.clone() : v));
    return el;
  }
  /**
   * Returns the XML serialization of this YXmlElement.
   * The attributes are ordered by attribute-name, so you can easily use this
   * method to compare YXmlElements
   *
   * @return {string} The string representation of this type.
   *
   * @public
   */
  toString() {
    const attrs = this.getAttributes();
    const stringBuilder = [];
    const keys2 = [];
    for (const key in attrs) {
      keys2.push(key);
    }
    keys2.sort();
    const keysLen = keys2.length;
    for (let i2 = 0; i2 < keysLen; i2++) {
      const key = keys2[i2];
      stringBuilder.push(key + '="' + attrs[key] + '"');
    }
    const nodeName = this.nodeName.toLocaleLowerCase();
    const attrsString = stringBuilder.length > 0 ? " " + stringBuilder.join(" ") : "";
    return `<${nodeName}${attrsString}>${super.toString()}</${nodeName}>`;
  }
  /**
   * Removes an attribute from this YXmlElement.
   *
   * @param {string} attributeName The attribute name that is to be removed.
   *
   * @public
   */
  removeAttribute(attributeName) {
    if (this.doc !== null) {
      transact(this.doc, (transaction) => {
        typeMapDelete(transaction, this, attributeName);
      });
    } else {
      this._prelimAttrs.delete(attributeName);
    }
  }
  /**
   * Sets or updates an attribute.
   *
   * @template {keyof KV & string} KEY
   *
   * @param {KEY} attributeName The attribute name that is to be set.
   * @param {KV[KEY]} attributeValue The attribute value that is to be set.
   *
   * @public
   */
  setAttribute(attributeName, attributeValue) {
    if (this.doc !== null) {
      transact(this.doc, (transaction) => {
        typeMapSet(transaction, this, attributeName, attributeValue);
      });
    } else {
      this._prelimAttrs.set(attributeName, attributeValue);
    }
  }
  /**
   * Returns an attribute value that belongs to the attribute name.
   *
   * @template {keyof KV & string} KEY
   *
   * @param {KEY} attributeName The attribute name that identifies the
   *                               queried value.
   * @return {KV[KEY]|undefined} The queried attribute value.
   *
   * @public
   */
  getAttribute(attributeName) {
    return (
      /** @type {any} */
      typeMapGet(this, attributeName)
    );
  }
  /**
   * Returns whether an attribute exists
   *
   * @param {string} attributeName The attribute name to check for existence.
   * @return {boolean} whether the attribute exists.
   *
   * @public
   */
  hasAttribute(attributeName) {
    return (
      /** @type {any} */
      typeMapHas(this, attributeName)
    );
  }
  /**
   * Returns all attribute name/value pairs in a JSON Object.
   *
   * @param {Snapshot} [snapshot]
   * @return {{ [Key in Extract<keyof KV,string>]?: KV[Key]}} A JSON Object that describes the attributes.
   *
   * @public
   */
  getAttributes(snapshot) {
    return (
      /** @type {any} */
      snapshot ? typeMapGetAllSnapshot(this, snapshot) : typeMapGetAll(this)
    );
  }
  /**
   * Creates a Dom Element that mirrors this YXmlElement.
   *
   * @param {Document} [_document=document] The document object (you must define
   *                                        this when calling this method in
   *                                        nodejs)
   * @param {Object<string, any>} [hooks={}] Optional property to customize how hooks
   *                                             are presented in the DOM
   * @param {any} [binding] You should not set this property. This is
   *                               used if DomBinding wants to create a
   *                               association to the created DOM type.
   * @return {Node} The {@link https://developer.mozilla.org/en-US/docs/Web/API/Element|Dom Element}
   *
   * @public
   */
  toDOM(_document = document, hooks = {}, binding) {
    const dom = _document.createElement(this.nodeName);
    const attrs = this.getAttributes();
    for (const key in attrs) {
      const value = attrs[key];
      if (typeof value === "string") {
        dom.setAttribute(key, value);
      }
    }
    typeListForEach(this, (yxml) => {
      dom.appendChild(yxml.toDOM(_document, hooks, binding));
    });
    if (binding !== void 0) {
      binding._createAssociation(dom, this);
    }
    return dom;
  }
  /**
   * Transform the properties of this type to binary and write it to an
   * BinaryEncoder.
   *
   * This is called when this Item is sent to a remote peer.
   *
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder The encoder to write data to.
   */
  _write(encoder2) {
    encoder2.writeTypeRef(YXmlElementRefID);
    encoder2.writeKey(this.nodeName);
  }
};
var readYXmlElement = (decoder) => new YXmlElement(decoder.readKey());
var YXmlEvent = class extends YEvent {
  /**
   * @param {YXmlElement|YXmlText|YXmlFragment} target The target on which the event is created.
   * @param {Set<string|null>} subs The set of changed attributes. `null` is included if the
   *                   child list changed.
   * @param {Transaction} transaction The transaction instance with which the
   *                                  change was created.
   */
  constructor(target, subs, transaction) {
    super(target, transaction);
    this.childListChanged = false;
    this.attributesChanged = /* @__PURE__ */ new Set();
    subs.forEach((sub) => {
      if (sub === null) {
        this.childListChanged = true;
      } else {
        this.attributesChanged.add(sub);
      }
    });
  }
};
var YXmlHook = class _YXmlHook extends YMap {
  /**
   * @param {string} hookName nodeName of the Dom Node.
   */
  constructor(hookName) {
    super();
    this.hookName = hookName;
  }
  /**
   * Creates an Item with the same effect as this Item (without position effect)
   */
  _copy() {
    return new _YXmlHook(this.hookName);
  }
  /**
   * Makes a copy of this data type that can be included somewhere else.
   *
   * Note that the content is only readable _after_ it has been included somewhere in the Ydoc.
   *
   * @return {YXmlHook}
   */
  clone() {
    const el = new _YXmlHook(this.hookName);
    this.forEach((value, key) => {
      el.set(key, value);
    });
    return el;
  }
  /**
   * Creates a Dom Element that mirrors this YXmlElement.
   *
   * @param {Document} [_document=document] The document object (you must define
   *                                        this when calling this method in
   *                                        nodejs)
   * @param {Object.<string, any>} [hooks] Optional property to customize how hooks
   *                                             are presented in the DOM
   * @param {any} [binding] You should not set this property. This is
   *                               used if DomBinding wants to create a
   *                               association to the created DOM type
   * @return {Element} The {@link https://developer.mozilla.org/en-US/docs/Web/API/Element|Dom Element}
   *
   * @public
   */
  toDOM(_document = document, hooks = {}, binding) {
    const hook = hooks[this.hookName];
    let dom;
    if (hook !== void 0) {
      dom = hook.createDom(this);
    } else {
      dom = document.createElement(this.hookName);
    }
    dom.setAttribute("data-yjs-hook", this.hookName);
    if (binding !== void 0) {
      binding._createAssociation(dom, this);
    }
    return dom;
  }
  /**
   * Transform the properties of this type to binary and write it to an
   * BinaryEncoder.
   *
   * This is called when this Item is sent to a remote peer.
   *
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder The encoder to write data to.
   */
  _write(encoder2) {
    encoder2.writeTypeRef(YXmlHookRefID);
    encoder2.writeKey(this.hookName);
  }
};
var readYXmlHook = (decoder) => new YXmlHook(decoder.readKey());
var YXmlText = class _YXmlText extends YText {
  /**
   * @type {YXmlElement|YXmlText|null}
   */
  get nextSibling() {
    const n = this._item ? this._item.next : null;
    return n ? (
      /** @type {YXmlElement|YXmlText} */
      /** @type {ContentType} */
      n.content.type
    ) : null;
  }
  /**
   * @type {YXmlElement|YXmlText|null}
   */
  get prevSibling() {
    const n = this._item ? this._item.prev : null;
    return n ? (
      /** @type {YXmlElement|YXmlText} */
      /** @type {ContentType} */
      n.content.type
    ) : null;
  }
  _copy() {
    return new _YXmlText();
  }
  /**
   * Makes a copy of this data type that can be included somewhere else.
   *
   * Note that the content is only readable _after_ it has been included somewhere in the Ydoc.
   *
   * @return {YXmlText}
   */
  clone() {
    const text2 = new _YXmlText();
    text2.applyDelta(this.toDelta());
    return text2;
  }
  /**
   * Creates a Dom Element that mirrors this YXmlText.
   *
   * @param {Document} [_document=document] The document object (you must define
   *                                        this when calling this method in
   *                                        nodejs)
   * @param {Object<string, any>} [hooks] Optional property to customize how hooks
   *                                             are presented in the DOM
   * @param {any} [binding] You should not set this property. This is
   *                               used if DomBinding wants to create a
   *                               association to the created DOM type.
   * @return {Text} The {@link https://developer.mozilla.org/en-US/docs/Web/API/Element|Dom Element}
   *
   * @public
   */
  toDOM(_document = document, hooks, binding) {
    const dom = _document.createTextNode(this.toString());
    if (binding !== void 0) {
      binding._createAssociation(dom, this);
    }
    return dom;
  }
  toString() {
    return this.toDelta().map((delta) => {
      const nestedNodes = [];
      for (const nodeName in delta.attributes) {
        const attrs = [];
        for (const key in delta.attributes[nodeName]) {
          attrs.push({ key, value: delta.attributes[nodeName][key] });
        }
        attrs.sort((a, b) => a.key < b.key ? -1 : 1);
        nestedNodes.push({ nodeName, attrs });
      }
      nestedNodes.sort((a, b) => a.nodeName < b.nodeName ? -1 : 1);
      let str = "";
      for (let i2 = 0; i2 < nestedNodes.length; i2++) {
        const node = nestedNodes[i2];
        str += `<${node.nodeName}`;
        for (let j = 0; j < node.attrs.length; j++) {
          const attr = node.attrs[j];
          str += ` ${attr.key}="${attr.value}"`;
        }
        str += ">";
      }
      str += delta.insert;
      for (let i2 = nestedNodes.length - 1; i2 >= 0; i2--) {
        str += `</${nestedNodes[i2].nodeName}>`;
      }
      return str;
    }).join("");
  }
  /**
   * @return {string}
   */
  toJSON() {
    return this.toString();
  }
  /**
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder
   */
  _write(encoder2) {
    encoder2.writeTypeRef(YXmlTextRefID);
  }
};
var readYXmlText = (decoder) => new YXmlText();
var AbstractStruct = class {
  /**
   * @param {ID} id
   * @param {number} length
   */
  constructor(id2, length2) {
    this.id = id2;
    this.length = length2;
  }
  /**
   * @type {boolean}
   */
  get deleted() {
    throw methodUnimplemented();
  }
  /**
   * Merge this struct with the item to the right.
   * This method is already assuming that `this.id.clock + this.length === this.id.clock`.
   * Also this method does *not* remove right from StructStore!
   * @param {AbstractStruct} right
   * @return {boolean} whether this merged with right
   */
  mergeWith(right) {
    return false;
  }
  /**
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder The encoder to write data to.
   * @param {number} offset
   * @param {number} encodingRef
   */
  write(encoder2, offset, encodingRef) {
    throw methodUnimplemented();
  }
  /**
   * @param {Transaction} transaction
   * @param {number} offset
   */
  integrate(transaction, offset) {
    throw methodUnimplemented();
  }
};
var structGCRefNumber = 0;
var GC = class extends AbstractStruct {
  get deleted() {
    return true;
  }
  delete() {
  }
  /**
   * @param {GC} right
   * @return {boolean}
   */
  mergeWith(right) {
    if (this.constructor !== right.constructor) {
      return false;
    }
    this.length += right.length;
    return true;
  }
  /**
   * @param {Transaction} transaction
   * @param {number} offset
   */
  integrate(transaction, offset) {
    if (offset > 0) {
      this.id.clock += offset;
      this.length -= offset;
    }
    addStruct(transaction.doc.store, this);
  }
  /**
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder
   * @param {number} offset
   */
  write(encoder2, offset) {
    encoder2.writeInfo(structGCRefNumber);
    encoder2.writeLen(this.length - offset);
  }
  /**
   * @param {Transaction} transaction
   * @param {StructStore} store
   * @return {null | number}
   */
  getMissing(transaction, store) {
    return null;
  }
};
var ContentBinary = class _ContentBinary {
  /**
   * @param {Uint8Array} content
   */
  constructor(content) {
    this.content = content;
  }
  /**
   * @return {number}
   */
  getLength() {
    return 1;
  }
  /**
   * @return {Array<any>}
   */
  getContent() {
    return [this.content];
  }
  /**
   * @return {boolean}
   */
  isCountable() {
    return true;
  }
  /**
   * @return {ContentBinary}
   */
  copy() {
    return new _ContentBinary(this.content);
  }
  /**
   * @param {number} offset
   * @return {ContentBinary}
   */
  splice(offset) {
    throw methodUnimplemented();
  }
  /**
   * @param {ContentBinary} right
   * @return {boolean}
   */
  mergeWith(right) {
    return false;
  }
  /**
   * @param {Transaction} transaction
   * @param {Item} item
   */
  integrate(transaction, item) {
  }
  /**
   * @param {Transaction} transaction
   */
  delete(transaction) {
  }
  /**
   * @param {StructStore} store
   */
  gc(store) {
  }
  /**
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder
   * @param {number} offset
   */
  write(encoder2, offset) {
    encoder2.writeBuf(this.content);
  }
  /**
   * @return {number}
   */
  getRef() {
    return 3;
  }
};
var readContentBinary = (decoder) => new ContentBinary(decoder.readBuf());
var ContentDeleted = class _ContentDeleted {
  /**
   * @param {number} len
   */
  constructor(len) {
    this.len = len;
  }
  /**
   * @return {number}
   */
  getLength() {
    return this.len;
  }
  /**
   * @return {Array<any>}
   */
  getContent() {
    return [];
  }
  /**
   * @return {boolean}
   */
  isCountable() {
    return false;
  }
  /**
   * @return {ContentDeleted}
   */
  copy() {
    return new _ContentDeleted(this.len);
  }
  /**
   * @param {number} offset
   * @return {ContentDeleted}
   */
  splice(offset) {
    const right = new _ContentDeleted(this.len - offset);
    this.len = offset;
    return right;
  }
  /**
   * @param {ContentDeleted} right
   * @return {boolean}
   */
  mergeWith(right) {
    this.len += right.len;
    return true;
  }
  /**
   * @param {Transaction} transaction
   * @param {Item} item
   */
  integrate(transaction, item) {
    addToDeleteSet(transaction.deleteSet, item.id.client, item.id.clock, this.len);
    item.markDeleted();
  }
  /**
   * @param {Transaction} transaction
   */
  delete(transaction) {
  }
  /**
   * @param {StructStore} store
   */
  gc(store) {
  }
  /**
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder
   * @param {number} offset
   */
  write(encoder2, offset) {
    encoder2.writeLen(this.len - offset);
  }
  /**
   * @return {number}
   */
  getRef() {
    return 1;
  }
};
var readContentDeleted = (decoder) => new ContentDeleted(decoder.readLen());
var createDocFromOpts = (guid, opts) => new Doc({ guid, ...opts, shouldLoad: opts.shouldLoad || opts.autoLoad || false });
var ContentDoc = class _ContentDoc {
  /**
   * @param {Doc} doc
   */
  constructor(doc2) {
    if (doc2._item) {
      console.error("This document was already integrated as a sub-document. You should create a second instance instead with the same guid.");
    }
    this.doc = doc2;
    const opts = {};
    this.opts = opts;
    if (!doc2.gc) {
      opts.gc = false;
    }
    if (doc2.autoLoad) {
      opts.autoLoad = true;
    }
    if (doc2.meta !== null) {
      opts.meta = doc2.meta;
    }
  }
  /**
   * @return {number}
   */
  getLength() {
    return 1;
  }
  /**
   * @return {Array<any>}
   */
  getContent() {
    return [this.doc];
  }
  /**
   * @return {boolean}
   */
  isCountable() {
    return true;
  }
  /**
   * @return {ContentDoc}
   */
  copy() {
    return new _ContentDoc(createDocFromOpts(this.doc.guid, this.opts));
  }
  /**
   * @param {number} offset
   * @return {ContentDoc}
   */
  splice(offset) {
    throw methodUnimplemented();
  }
  /**
   * @param {ContentDoc} right
   * @return {boolean}
   */
  mergeWith(right) {
    return false;
  }
  /**
   * @param {Transaction} transaction
   * @param {Item} item
   */
  integrate(transaction, item) {
    this.doc._item = item;
    transaction.subdocsAdded.add(this.doc);
    if (this.doc.shouldLoad) {
      transaction.subdocsLoaded.add(this.doc);
    }
  }
  /**
   * @param {Transaction} transaction
   */
  delete(transaction) {
    if (transaction.subdocsAdded.has(this.doc)) {
      transaction.subdocsAdded.delete(this.doc);
    } else {
      transaction.subdocsRemoved.add(this.doc);
    }
  }
  /**
   * @param {StructStore} store
   */
  gc(store) {
  }
  /**
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder
   * @param {number} offset
   */
  write(encoder2, offset) {
    encoder2.writeString(this.doc.guid);
    encoder2.writeAny(this.opts);
  }
  /**
   * @return {number}
   */
  getRef() {
    return 9;
  }
};
var readContentDoc = (decoder) => new ContentDoc(createDocFromOpts(decoder.readString(), decoder.readAny()));
var ContentEmbed = class _ContentEmbed {
  /**
   * @param {Object} embed
   */
  constructor(embed) {
    this.embed = embed;
  }
  /**
   * @return {number}
   */
  getLength() {
    return 1;
  }
  /**
   * @return {Array<any>}
   */
  getContent() {
    return [this.embed];
  }
  /**
   * @return {boolean}
   */
  isCountable() {
    return true;
  }
  /**
   * @return {ContentEmbed}
   */
  copy() {
    return new _ContentEmbed(this.embed);
  }
  /**
   * @param {number} offset
   * @return {ContentEmbed}
   */
  splice(offset) {
    throw methodUnimplemented();
  }
  /**
   * @param {ContentEmbed} right
   * @return {boolean}
   */
  mergeWith(right) {
    return false;
  }
  /**
   * @param {Transaction} transaction
   * @param {Item} item
   */
  integrate(transaction, item) {
  }
  /**
   * @param {Transaction} transaction
   */
  delete(transaction) {
  }
  /**
   * @param {StructStore} store
   */
  gc(store) {
  }
  /**
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder
   * @param {number} offset
   */
  write(encoder2, offset) {
    encoder2.writeJSON(this.embed);
  }
  /**
   * @return {number}
   */
  getRef() {
    return 5;
  }
};
var readContentEmbed = (decoder) => new ContentEmbed(decoder.readJSON());
var ContentFormat = class _ContentFormat {
  /**
   * @param {string} key
   * @param {Object} value
   */
  constructor(key, value) {
    this.key = key;
    this.value = value;
  }
  /**
   * @return {number}
   */
  getLength() {
    return 1;
  }
  /**
   * @return {Array<any>}
   */
  getContent() {
    return [];
  }
  /**
   * @return {boolean}
   */
  isCountable() {
    return false;
  }
  /**
   * @return {ContentFormat}
   */
  copy() {
    return new _ContentFormat(this.key, this.value);
  }
  /**
   * @param {number} _offset
   * @return {ContentFormat}
   */
  splice(_offset) {
    throw methodUnimplemented();
  }
  /**
   * @param {ContentFormat} _right
   * @return {boolean}
   */
  mergeWith(_right) {
    return false;
  }
  /**
   * @param {Transaction} _transaction
   * @param {Item} item
   */
  integrate(_transaction, item) {
    const p = (
      /** @type {YText} */
      item.parent
    );
    p._searchMarker = null;
    p._hasFormatting = true;
  }
  /**
   * @param {Transaction} transaction
   */
  delete(transaction) {
  }
  /**
   * @param {StructStore} store
   */
  gc(store) {
  }
  /**
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder
   * @param {number} offset
   */
  write(encoder2, offset) {
    encoder2.writeKey(this.key);
    encoder2.writeJSON(this.value);
  }
  /**
   * @return {number}
   */
  getRef() {
    return 6;
  }
};
var readContentFormat = (decoder) => new ContentFormat(decoder.readKey(), decoder.readJSON());
var ContentJSON = class _ContentJSON {
  /**
   * @param {Array<any>} arr
   */
  constructor(arr) {
    this.arr = arr;
  }
  /**
   * @return {number}
   */
  getLength() {
    return this.arr.length;
  }
  /**
   * @return {Array<any>}
   */
  getContent() {
    return this.arr;
  }
  /**
   * @return {boolean}
   */
  isCountable() {
    return true;
  }
  /**
   * @return {ContentJSON}
   */
  copy() {
    return new _ContentJSON(this.arr);
  }
  /**
   * @param {number} offset
   * @return {ContentJSON}
   */
  splice(offset) {
    const right = new _ContentJSON(this.arr.slice(offset));
    this.arr = this.arr.slice(0, offset);
    return right;
  }
  /**
   * @param {ContentJSON} right
   * @return {boolean}
   */
  mergeWith(right) {
    this.arr = this.arr.concat(right.arr);
    return true;
  }
  /**
   * @param {Transaction} transaction
   * @param {Item} item
   */
  integrate(transaction, item) {
  }
  /**
   * @param {Transaction} transaction
   */
  delete(transaction) {
  }
  /**
   * @param {StructStore} store
   */
  gc(store) {
  }
  /**
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder
   * @param {number} offset
   */
  write(encoder2, offset) {
    const len = this.arr.length;
    encoder2.writeLen(len - offset);
    for (let i2 = offset; i2 < len; i2++) {
      const c = this.arr[i2];
      encoder2.writeString(c === void 0 ? "undefined" : JSON.stringify(c));
    }
  }
  /**
   * @return {number}
   */
  getRef() {
    return 2;
  }
};
var readContentJSON = (decoder) => {
  const len = decoder.readLen();
  const cs = [];
  for (let i2 = 0; i2 < len; i2++) {
    const c = decoder.readString();
    if (c === "undefined") {
      cs.push(void 0);
    } else {
      cs.push(JSON.parse(c));
    }
  }
  return new ContentJSON(cs);
};
var isDevMode = getVariable("node_env") === "development";
var ContentAny = class _ContentAny {
  /**
   * @param {Array<any>} arr
   */
  constructor(arr) {
    this.arr = arr;
    isDevMode && deepFreeze(arr);
  }
  /**
   * @return {number}
   */
  getLength() {
    return this.arr.length;
  }
  /**
   * @return {Array<any>}
   */
  getContent() {
    return this.arr;
  }
  /**
   * @return {boolean}
   */
  isCountable() {
    return true;
  }
  /**
   * @return {ContentAny}
   */
  copy() {
    return new _ContentAny(this.arr);
  }
  /**
   * @param {number} offset
   * @return {ContentAny}
   */
  splice(offset) {
    const right = new _ContentAny(this.arr.slice(offset));
    this.arr = this.arr.slice(0, offset);
    return right;
  }
  /**
   * @param {ContentAny} right
   * @return {boolean}
   */
  mergeWith(right) {
    this.arr = this.arr.concat(right.arr);
    return true;
  }
  /**
   * @param {Transaction} transaction
   * @param {Item} item
   */
  integrate(transaction, item) {
  }
  /**
   * @param {Transaction} transaction
   */
  delete(transaction) {
  }
  /**
   * @param {StructStore} store
   */
  gc(store) {
  }
  /**
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder
   * @param {number} offset
   */
  write(encoder2, offset) {
    const len = this.arr.length;
    encoder2.writeLen(len - offset);
    for (let i2 = offset; i2 < len; i2++) {
      const c = this.arr[i2];
      encoder2.writeAny(c);
    }
  }
  /**
   * @return {number}
   */
  getRef() {
    return 8;
  }
};
var readContentAny = (decoder) => {
  const len = decoder.readLen();
  const cs = [];
  for (let i2 = 0; i2 < len; i2++) {
    cs.push(decoder.readAny());
  }
  return new ContentAny(cs);
};
var ContentString = class _ContentString {
  /**
   * @param {string} str
   */
  constructor(str) {
    this.str = str;
  }
  /**
   * @return {number}
   */
  getLength() {
    return this.str.length;
  }
  /**
   * @return {Array<any>}
   */
  getContent() {
    return this.str.split("");
  }
  /**
   * @return {boolean}
   */
  isCountable() {
    return true;
  }
  /**
   * @return {ContentString}
   */
  copy() {
    return new _ContentString(this.str);
  }
  /**
   * @param {number} offset
   * @return {ContentString}
   */
  splice(offset) {
    const right = new _ContentString(this.str.slice(offset));
    this.str = this.str.slice(0, offset);
    const firstCharCode = this.str.charCodeAt(offset - 1);
    if (firstCharCode >= 55296 && firstCharCode <= 56319) {
      this.str = this.str.slice(0, offset - 1) + "\uFFFD";
      right.str = "\uFFFD" + right.str.slice(1);
    }
    return right;
  }
  /**
   * @param {ContentString} right
   * @return {boolean}
   */
  mergeWith(right) {
    this.str += right.str;
    return true;
  }
  /**
   * @param {Transaction} transaction
   * @param {Item} item
   */
  integrate(transaction, item) {
  }
  /**
   * @param {Transaction} transaction
   */
  delete(transaction) {
  }
  /**
   * @param {StructStore} store
   */
  gc(store) {
  }
  /**
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder
   * @param {number} offset
   */
  write(encoder2, offset) {
    encoder2.writeString(offset === 0 ? this.str : this.str.slice(offset));
  }
  /**
   * @return {number}
   */
  getRef() {
    return 4;
  }
};
var readContentString = (decoder) => new ContentString(decoder.readString());
var typeRefs = [
  readYArray,
  readYMap,
  readYText,
  readYXmlElement,
  readYXmlFragment,
  readYXmlHook,
  readYXmlText
];
var YArrayRefID = 0;
var YMapRefID = 1;
var YTextRefID = 2;
var YXmlElementRefID = 3;
var YXmlFragmentRefID = 4;
var YXmlHookRefID = 5;
var YXmlTextRefID = 6;
var ContentType = class _ContentType {
  /**
   * @param {AbstractType<any>} type
   */
  constructor(type) {
    this.type = type;
  }
  /**
   * @return {number}
   */
  getLength() {
    return 1;
  }
  /**
   * @return {Array<any>}
   */
  getContent() {
    return [this.type];
  }
  /**
   * @return {boolean}
   */
  isCountable() {
    return true;
  }
  /**
   * @return {ContentType}
   */
  copy() {
    return new _ContentType(this.type._copy());
  }
  /**
   * @param {number} offset
   * @return {ContentType}
   */
  splice(offset) {
    throw methodUnimplemented();
  }
  /**
   * @param {ContentType} right
   * @return {boolean}
   */
  mergeWith(right) {
    return false;
  }
  /**
   * @param {Transaction} transaction
   * @param {Item} item
   */
  integrate(transaction, item) {
    this.type._integrate(transaction.doc, item);
  }
  /**
   * @param {Transaction} transaction
   */
  delete(transaction) {
    let item = this.type._start;
    while (item !== null) {
      if (!item.deleted) {
        item.delete(transaction);
      } else if (item.id.clock < (transaction.beforeState.get(item.id.client) || 0)) {
        transaction._mergeStructs.push(item);
      }
      item = item.right;
    }
    this.type._map.forEach((item2) => {
      if (!item2.deleted) {
        item2.delete(transaction);
      } else if (item2.id.clock < (transaction.beforeState.get(item2.id.client) || 0)) {
        transaction._mergeStructs.push(item2);
      }
    });
    transaction.changed.delete(this.type);
  }
  /**
   * @param {StructStore} store
   */
  gc(store) {
    let item = this.type._start;
    while (item !== null) {
      item.gc(store, true);
      item = item.right;
    }
    this.type._start = null;
    this.type._map.forEach(
      /** @param {Item | null} item */
      (item2) => {
        while (item2 !== null) {
          item2.gc(store, true);
          item2 = item2.left;
        }
      }
    );
    this.type._map = /* @__PURE__ */ new Map();
  }
  /**
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder
   * @param {number} offset
   */
  write(encoder2, offset) {
    this.type._write(encoder2);
  }
  /**
   * @return {number}
   */
  getRef() {
    return 7;
  }
};
var readContentType = (decoder) => new ContentType(typeRefs[decoder.readTypeRef()](decoder));
var splitItem = (transaction, leftItem, diff) => {
  const { client, clock } = leftItem.id;
  const rightItem = new Item(
    createID(client, clock + diff),
    leftItem,
    createID(client, clock + diff - 1),
    leftItem.right,
    leftItem.rightOrigin,
    leftItem.parent,
    leftItem.parentSub,
    leftItem.content.splice(diff)
  );
  if (leftItem.deleted) {
    rightItem.markDeleted();
  }
  if (leftItem.keep) {
    rightItem.keep = true;
  }
  if (leftItem.redone !== null) {
    rightItem.redone = createID(leftItem.redone.client, leftItem.redone.clock + diff);
  }
  leftItem.right = rightItem;
  if (rightItem.right !== null) {
    rightItem.right.left = rightItem;
  }
  transaction._mergeStructs.push(rightItem);
  if (rightItem.parentSub !== null && rightItem.right === null) {
    rightItem.parent._map.set(rightItem.parentSub, rightItem);
  }
  leftItem.length = diff;
  return rightItem;
};
var Item = class _Item extends AbstractStruct {
  /**
   * @param {ID} id
   * @param {Item | null} left
   * @param {ID | null} origin
   * @param {Item | null} right
   * @param {ID | null} rightOrigin
   * @param {AbstractType<any>|ID|null} parent Is a type if integrated, is null if it is possible to copy parent from left or right, is ID before integration to search for it.
   * @param {string | null} parentSub
   * @param {AbstractContent} content
   */
  constructor(id2, left, origin, right, rightOrigin, parent, parentSub, content) {
    super(id2, content.getLength());
    this.origin = origin;
    this.left = left;
    this.right = right;
    this.rightOrigin = rightOrigin;
    this.parent = parent;
    this.parentSub = parentSub;
    this.redone = null;
    this.content = content;
    this.info = this.content.isCountable() ? BIT2 : 0;
  }
  /**
   * This is used to mark the item as an indexed fast-search marker
   *
   * @type {boolean}
   */
  set marker(isMarked) {
    if ((this.info & BIT4) > 0 !== isMarked) {
      this.info ^= BIT4;
    }
  }
  get marker() {
    return (this.info & BIT4) > 0;
  }
  /**
   * If true, do not garbage collect this Item.
   */
  get keep() {
    return (this.info & BIT1) > 0;
  }
  set keep(doKeep) {
    if (this.keep !== doKeep) {
      this.info ^= BIT1;
    }
  }
  get countable() {
    return (this.info & BIT2) > 0;
  }
  /**
   * Whether this item was deleted or not.
   * @type {Boolean}
   */
  get deleted() {
    return (this.info & BIT3) > 0;
  }
  set deleted(doDelete) {
    if (this.deleted !== doDelete) {
      this.info ^= BIT3;
    }
  }
  markDeleted() {
    this.info |= BIT3;
  }
  /**
   * Return the creator clientID of the missing op or define missing items and return null.
   *
   * @param {Transaction} transaction
   * @param {StructStore} store
   * @return {null | number}
   */
  getMissing(transaction, store) {
    if (this.origin && this.origin.client !== this.id.client && this.origin.clock >= getState(store, this.origin.client)) {
      return this.origin.client;
    }
    if (this.rightOrigin && this.rightOrigin.client !== this.id.client && this.rightOrigin.clock >= getState(store, this.rightOrigin.client)) {
      return this.rightOrigin.client;
    }
    if (this.parent && this.parent.constructor === ID && this.id.client !== this.parent.client && this.parent.clock >= getState(store, this.parent.client)) {
      return this.parent.client;
    }
    if (this.origin) {
      this.left = getItemCleanEnd(transaction, store, this.origin);
      this.origin = this.left.lastId;
    }
    if (this.rightOrigin) {
      this.right = getItemCleanStart(transaction, this.rightOrigin);
      this.rightOrigin = this.right.id;
    }
    if (this.left && this.left.constructor === GC || this.right && this.right.constructor === GC) {
      this.parent = null;
    } else if (!this.parent) {
      if (this.left && this.left.constructor === _Item) {
        this.parent = this.left.parent;
        this.parentSub = this.left.parentSub;
      } else if (this.right && this.right.constructor === _Item) {
        this.parent = this.right.parent;
        this.parentSub = this.right.parentSub;
      }
    } else if (this.parent.constructor === ID) {
      const parentItem = getItem(store, this.parent);
      if (parentItem.constructor === GC) {
        this.parent = null;
      } else {
        this.parent = /** @type {ContentType} */
        parentItem.content.type;
      }
    }
    return null;
  }
  /**
   * @param {Transaction} transaction
   * @param {number} offset
   */
  integrate(transaction, offset) {
    if (offset > 0) {
      this.id.clock += offset;
      this.left = getItemCleanEnd(transaction, transaction.doc.store, createID(this.id.client, this.id.clock - 1));
      this.origin = this.left.lastId;
      this.content = this.content.splice(offset);
      this.length -= offset;
    }
    if (this.parent) {
      if (!this.left && (!this.right || this.right.left !== null) || this.left && this.left.right !== this.right) {
        let left = this.left;
        let o;
        if (left !== null) {
          o = left.right;
        } else if (this.parentSub !== null) {
          o = /** @type {AbstractType<any>} */
          this.parent._map.get(this.parentSub) || null;
          while (o !== null && o.left !== null) {
            o = o.left;
          }
        } else {
          o = /** @type {AbstractType<any>} */
          this.parent._start;
        }
        const conflictingItems = /* @__PURE__ */ new Set();
        const itemsBeforeOrigin = /* @__PURE__ */ new Set();
        while (o !== null && o !== this.right) {
          itemsBeforeOrigin.add(o);
          conflictingItems.add(o);
          if (compareIDs(this.origin, o.origin)) {
            if (o.id.client < this.id.client) {
              left = o;
              conflictingItems.clear();
            } else if (compareIDs(this.rightOrigin, o.rightOrigin)) {
              break;
            }
          } else if (o.origin !== null && itemsBeforeOrigin.has(getItem(transaction.doc.store, o.origin))) {
            if (!conflictingItems.has(getItem(transaction.doc.store, o.origin))) {
              left = o;
              conflictingItems.clear();
            }
          } else {
            break;
          }
          o = o.right;
        }
        this.left = left;
      }
      if (this.left !== null) {
        const right = this.left.right;
        this.right = right;
        this.left.right = this;
      } else {
        let r;
        if (this.parentSub !== null) {
          r = /** @type {AbstractType<any>} */
          this.parent._map.get(this.parentSub) || null;
          while (r !== null && r.left !== null) {
            r = r.left;
          }
        } else {
          r = /** @type {AbstractType<any>} */
          this.parent._start;
          this.parent._start = this;
        }
        this.right = r;
      }
      if (this.right !== null) {
        this.right.left = this;
      } else if (this.parentSub !== null) {
        this.parent._map.set(this.parentSub, this);
        if (this.left !== null) {
          this.left.delete(transaction);
        }
      }
      if (this.parentSub === null && this.countable && !this.deleted) {
        this.parent._length += this.length;
      }
      addStruct(transaction.doc.store, this);
      this.content.integrate(transaction, this);
      addChangedTypeToTransaction(
        transaction,
        /** @type {AbstractType<any>} */
        this.parent,
        this.parentSub
      );
      if (
        /** @type {AbstractType<any>} */
        this.parent._item !== null && /** @type {AbstractType<any>} */
        this.parent._item.deleted || this.parentSub !== null && this.right !== null
      ) {
        this.delete(transaction);
      }
    } else {
      new GC(this.id, this.length).integrate(transaction, 0);
    }
  }
  /**
   * Returns the next non-deleted item
   */
  get next() {
    let n = this.right;
    while (n !== null && n.deleted) {
      n = n.right;
    }
    return n;
  }
  /**
   * Returns the previous non-deleted item
   */
  get prev() {
    let n = this.left;
    while (n !== null && n.deleted) {
      n = n.left;
    }
    return n;
  }
  /**
   * Computes the last content address of this Item.
   */
  get lastId() {
    return this.length === 1 ? this.id : createID(this.id.client, this.id.clock + this.length - 1);
  }
  /**
   * Try to merge two items
   *
   * @param {Item} right
   * @return {boolean}
   */
  mergeWith(right) {
    if (this.constructor === right.constructor && compareIDs(right.origin, this.lastId) && this.right === right && compareIDs(this.rightOrigin, right.rightOrigin) && this.id.client === right.id.client && this.id.clock + this.length === right.id.clock && this.deleted === right.deleted && this.redone === null && right.redone === null && this.content.constructor === right.content.constructor && this.content.mergeWith(right.content)) {
      const searchMarker = (
        /** @type {AbstractType<any>} */
        this.parent._searchMarker
      );
      if (searchMarker) {
        searchMarker.forEach((marker) => {
          if (marker.p === right) {
            marker.p = this;
            if (!this.deleted && this.countable) {
              marker.index -= this.length;
            }
          }
        });
      }
      if (right.keep) {
        this.keep = true;
      }
      this.right = right.right;
      if (this.right !== null) {
        this.right.left = this;
      }
      this.length += right.length;
      return true;
    }
    return false;
  }
  /**
   * Mark this Item as deleted.
   *
   * @param {Transaction} transaction
   */
  delete(transaction) {
    if (!this.deleted) {
      const parent = (
        /** @type {AbstractType<any>} */
        this.parent
      );
      if (this.countable && this.parentSub === null) {
        parent._length -= this.length;
      }
      this.markDeleted();
      addToDeleteSet(transaction.deleteSet, this.id.client, this.id.clock, this.length);
      addChangedTypeToTransaction(transaction, parent, this.parentSub);
      this.content.delete(transaction);
    }
  }
  /**
   * @param {StructStore} store
   * @param {boolean} parentGCd
   */
  gc(store, parentGCd) {
    if (!this.deleted) {
      throw unexpectedCase();
    }
    this.content.gc(store);
    if (parentGCd) {
      replaceStruct(store, this, new GC(this.id, this.length));
    } else {
      this.content = new ContentDeleted(this.length);
    }
  }
  /**
   * Transform the properties of this type to binary and write it to an
   * BinaryEncoder.
   *
   * This is called when this Item is sent to a remote peer.
   *
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder The encoder to write data to.
   * @param {number} offset
   */
  write(encoder2, offset) {
    const origin = offset > 0 ? createID(this.id.client, this.id.clock + offset - 1) : this.origin;
    const rightOrigin = this.rightOrigin;
    const parentSub = this.parentSub;
    const info = this.content.getRef() & BITS5 | (origin === null ? 0 : BIT8) | // origin is defined
    (rightOrigin === null ? 0 : BIT7) | // right origin is defined
    (parentSub === null ? 0 : BIT6);
    encoder2.writeInfo(info);
    if (origin !== null) {
      encoder2.writeLeftID(origin);
    }
    if (rightOrigin !== null) {
      encoder2.writeRightID(rightOrigin);
    }
    if (origin === null && rightOrigin === null) {
      const parent = (
        /** @type {AbstractType<any>} */
        this.parent
      );
      if (parent._item !== void 0) {
        const parentItem = parent._item;
        if (parentItem === null) {
          const ykey = findRootTypeKey(parent);
          encoder2.writeParentInfo(true);
          encoder2.writeString(ykey);
        } else {
          encoder2.writeParentInfo(false);
          encoder2.writeLeftID(parentItem.id);
        }
      } else if (parent.constructor === String) {
        encoder2.writeParentInfo(true);
        encoder2.writeString(parent);
      } else if (parent.constructor === ID) {
        encoder2.writeParentInfo(false);
        encoder2.writeLeftID(parent);
      } else {
        unexpectedCase();
      }
      if (parentSub !== null) {
        encoder2.writeString(parentSub);
      }
    }
    this.content.write(encoder2, offset);
  }
};
var readItemContent = (decoder, info) => contentRefs[info & BITS5](decoder);
var contentRefs = [
  () => {
    unexpectedCase();
  },
  // GC is not ItemContent
  readContentDeleted,
  // 1
  readContentJSON,
  // 2
  readContentBinary,
  // 3
  readContentString,
  // 4
  readContentEmbed,
  // 5
  readContentFormat,
  // 6
  readContentType,
  // 7
  readContentAny,
  // 8
  readContentDoc,
  // 9
  () => {
    unexpectedCase();
  }
  // 10 - Skip is not ItemContent
];
var structSkipRefNumber = 10;
var Skip = class extends AbstractStruct {
  get deleted() {
    return true;
  }
  delete() {
  }
  /**
   * @param {Skip} right
   * @return {boolean}
   */
  mergeWith(right) {
    if (this.constructor !== right.constructor) {
      return false;
    }
    this.length += right.length;
    return true;
  }
  /**
   * @param {Transaction} transaction
   * @param {number} offset
   */
  integrate(transaction, offset) {
    unexpectedCase();
  }
  /**
   * @param {UpdateEncoderV1 | UpdateEncoderV2} encoder
   * @param {number} offset
   */
  write(encoder2, offset) {
    encoder2.writeInfo(structSkipRefNumber);
    writeVarUint(encoder2.restEncoder, this.length - offset);
  }
  /**
   * @param {Transaction} transaction
   * @param {StructStore} store
   * @return {null | number}
   */
  getMissing(transaction, store) {
    return null;
  }
};
var glo = (
  /** @type {any} */
  typeof globalThis !== "undefined" ? globalThis : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {}
);
var importIdentifier = "__ $YJS$ __";
if (glo[importIdentifier] === true) {
  console.error("Yjs was already imported. This breaks constructor checks and will lead to issues! - https://github.com/yjs/yjs/issues/438");
}
glo[importIdentifier] = true;

// src/crdt.ts
function bufferOf(bytes) {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}
function replaceText(doc2, nextText) {
  const text2 = doc2.getText("content");
  const current = text2.toString();
  if (current === nextText) return;
  let prefix = 0;
  while (prefix < current.length && prefix < nextText.length && current[prefix] === nextText[prefix]) prefix++;
  if (prefix > 0 && /[\uD800-\uDBFF]/.test(current[prefix - 1] ?? "")) prefix--;
  let suffix = 0;
  while (suffix < current.length - prefix && suffix < nextText.length - prefix && current[current.length - 1 - suffix] === nextText[nextText.length - 1 - suffix]) suffix++;
  if (suffix > 0 && /[\uDC00-\uDFFF]/.test(current[current.length - suffix] ?? "")) suffix--;
  const deleteLength = current.length - prefix - suffix;
  const insert = nextText.slice(prefix, nextText.length - suffix);
  doc2.transact(() => {
    if (deleteLength) text2.delete(prefix, deleteLength);
    if (insert) text2.insert(prefix, insert);
  });
}
function createCrdtSeed(text2) {
  const doc2 = new Doc();
  doc2.getText("content").insert(0, text2);
  return bufferOf(encodeStateAsUpdate(doc2));
}
function mergeCrdtText(updates, localText) {
  const merged = new Doc();
  for (const update of updates) applyUpdate(merged, new Uint8Array(update));
  const stateVector = encodeStateVector(merged);
  const base = encodeStateAsUpdate(merged);
  const localBranch = new Doc();
  applyUpdate(localBranch, base);
  replaceText(localBranch, localText);
  applyUpdate(merged, encodeStateAsUpdate(localBranch));
  const delta = encodeStateAsUpdate(merged, stateVector);
  return {
    text: merged.getText("content").toString(),
    update: bufferOf(delta)
  };
}

// src/backup.ts
var BACKUP_FOLDER = ".ocloudsync-backups";
var BACKUP_INTERVALS = [
  [0, "Off"],
  [1, "Every day"],
  [2, "Every 2 days"],
  [4, "Every 4 days"],
  [7, "Every week"],
  [30, "Every month"]
];
function isBackupPath(path) {
  return path === BACKUP_FOLDER || path.startsWith(`${BACKUP_FOLDER}/`);
}
function validBackupInterval(value) {
  return BACKUP_INTERVALS.find(([days]) => days === value)?.[0] ?? 0;
}
function validBackupTimestamp(value) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= Date.now() ? value : 0;
}
function nextBackupAt(lastBackupAt, intervalDays) {
  if (lastBackupAt === 0) return 0;
  if (intervalDays !== 30) return lastBackupAt + intervalDays * 864e5;
  const next = new Date(lastBackupAt);
  const day = next.getDate();
  next.setDate(1);
  next.setMonth(next.getMonth() + 1);
  const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
  next.setDate(Math.min(day, lastDay));
  return next.getTime();
}
async function createVaultBackup(adapter, files, kind, shouldCancel, remoteFiles = [], readRemote) {
  const stamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-");
  const name = `${stamp}-${kind}-${crypto.randomUUID().slice(0, 8)}`;
  const destination = `${BACKUP_FOLDER}/${name}`;
  const staging = `${BACKUP_FOLDER}/.partial-${name}`;
  if (!await adapter.exists(BACKUP_FOLDER)) await adapter.mkdir(BACKUP_FOLDER);
  await adapter.mkdir(staging);
  const createdFolders = /* @__PURE__ */ new Set([staging]);
  const checkCancelled = () => {
    if (shouldCancel()) throw new Error("SYNC_CANCELLED");
  };
  const backupPath = async (group, path) => {
    const parts = path.split("/");
    if (parts.some((part) => !part || part === "." || part === ".." || part.includes("\\"))) {
      throw new Error("Cannot back up a file with an unsafe path.");
    }
    let folder = staging;
    for (const part of [group, ...parts.slice(0, -1)]) {
      folder += `/${part}`;
      if (!createdFolders.has(folder)) {
        if (!await adapter.exists(folder)) await adapter.mkdir(folder);
        createdFolders.add(folder);
      }
    }
    const target = `${folder}/${parts[parts.length - 1]}`;
    if (await adapter.exists(target)) throw new Error("Two files map to the same backup path.");
    return target;
  };
  try {
    checkCancelled();
    const vaultSnapshot = `${staging}/vault`;
    await adapter.mkdir(vaultSnapshot);
    createdFolders.add(vaultSnapshot);
    for (const file of files) {
      checkCancelled();
      if (isBackupPath(file.path) || file.path.startsWith(".trash/")) continue;
      await adapter.copy(file.path, await backupPath("vault", file.path));
    }
    if (readRemote) {
      for (const file of remoteFiles) {
        checkCancelled();
        const target = await backupPath("remote", file.path);
        await adapter.writeBinary(target, await readRemote(file.path), { mtime: file.mtime });
      }
    }
    checkCancelled();
    await adapter.rename(staging, destination);
    return destination;
  } catch (error) {
    await adapter.rmdir(staging, true).catch((cleanupError) => console.error("Could not remove partial OCloudSync backup", cleanupError));
    throw error;
  }
}

// src/qr-modals.ts
var import_obsidian3 = require("obsidian");
var import_qrcode = __toESM(require_browser());
var import_jsqr = __toESM(require_jsQR());

// node_modules/fflate/esm/browser.js
var u8 = Uint8Array;
var u16 = Uint16Array;
var i32 = Int32Array;
var fleb = new u8([
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  1,
  1,
  1,
  1,
  2,
  2,
  2,
  2,
  3,
  3,
  3,
  3,
  4,
  4,
  4,
  4,
  5,
  5,
  5,
  5,
  0,
  /* unused */
  0,
  0,
  /* impossible */
  0
]);
var fdeb = new u8([
  0,
  0,
  0,
  0,
  1,
  1,
  2,
  2,
  3,
  3,
  4,
  4,
  5,
  5,
  6,
  6,
  7,
  7,
  8,
  8,
  9,
  9,
  10,
  10,
  11,
  11,
  12,
  12,
  13,
  13,
  /* unused */
  0,
  0
]);
var clim = new u8([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
var freb = function(eb, start) {
  var b = new u16(31);
  for (var i2 = 0; i2 < 31; ++i2) {
    b[i2] = start += 1 << eb[i2 - 1];
  }
  var r = new i32(b[30]);
  for (var i2 = 1; i2 < 30; ++i2) {
    for (var j = b[i2]; j < b[i2 + 1]; ++j) {
      r[j] = j - b[i2] << 5 | i2;
    }
  }
  return { b, r };
};
var _a = freb(fleb, 2);
var fl = _a.b;
var revfl = _a.r;
fl[28] = 258, revfl[258] = 28;
var _b = freb(fdeb, 0);
var fd = _b.b;
var revfd = _b.r;
var rev = new u16(32768);
for (i = 0; i < 32768; ++i) {
  x = (i & 43690) >> 1 | (i & 21845) << 1;
  x = (x & 52428) >> 2 | (x & 13107) << 2;
  x = (x & 61680) >> 4 | (x & 3855) << 4;
  rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
}
var x;
var i;
var hMap = (function(cd, mb, r) {
  var s = cd.length;
  var i2 = 0;
  var l = new u16(mb);
  for (; i2 < s; ++i2) {
    if (cd[i2])
      ++l[cd[i2] - 1];
  }
  var le = new u16(mb);
  for (i2 = 1; i2 < mb; ++i2) {
    le[i2] = le[i2 - 1] + l[i2 - 1] << 1;
  }
  var co;
  if (r) {
    co = new u16(1 << mb);
    var rvb = 15 - mb;
    for (i2 = 0; i2 < s; ++i2) {
      if (cd[i2]) {
        var sv = i2 << 4 | cd[i2];
        var r_1 = mb - cd[i2];
        var v = le[cd[i2] - 1]++ << r_1;
        for (var m = v | (1 << r_1) - 1; v <= m; ++v) {
          co[rev[v] >> rvb] = sv;
        }
      }
    }
  } else {
    co = new u16(s);
    for (i2 = 0; i2 < s; ++i2) {
      if (cd[i2]) {
        co[i2] = rev[le[cd[i2] - 1]++] >> 15 - cd[i2];
      }
    }
  }
  return co;
});
var flt = new u8(288);
for (i = 0; i < 144; ++i)
  flt[i] = 8;
var i;
for (i = 144; i < 256; ++i)
  flt[i] = 9;
var i;
for (i = 256; i < 280; ++i)
  flt[i] = 7;
var i;
for (i = 280; i < 288; ++i)
  flt[i] = 8;
var i;
var fdt = new u8(32);
for (i = 0; i < 32; ++i)
  fdt[i] = 5;
var i;
var flm = /* @__PURE__ */ hMap(flt, 9, 0);
var flrm = /* @__PURE__ */ hMap(flt, 9, 1);
var fdm = /* @__PURE__ */ hMap(fdt, 5, 0);
var fdrm = /* @__PURE__ */ hMap(fdt, 5, 1);
var max2 = function(a) {
  var m = a[0];
  for (var i2 = 1; i2 < a.length; ++i2) {
    if (a[i2] > m)
      m = a[i2];
  }
  return m;
};
var bits = function(d, p, m) {
  var o = p / 8 | 0;
  return (d[o] | d[o + 1] << 8) >> (p & 7) & m;
};
var bits16 = function(d, p) {
  var o = p / 8 | 0;
  return (d[o] | d[o + 1] << 8 | d[o + 2] << 16) >> (p & 7);
};
var shft = function(p) {
  return (p + 7) / 8 | 0;
};
var slc = function(v, s, e) {
  if (s == null || s < 0)
    s = 0;
  if (e == null || e > v.length)
    e = v.length;
  return new u8(v.subarray(s, e));
};
var ec = [
  "unexpected EOF",
  "invalid block type",
  "invalid length/literal",
  "invalid distance",
  "stream finished",
  "no stream handler",
  ,
  // determined by compression function
  "no callback",
  "invalid UTF-8 data",
  "extra field too long",
  "date not in range 1980-2099",
  "filename too long",
  "stream finishing",
  "invalid zip data"
  // determined by unknown compression method
];
var err = function(ind, msg, nt) {
  var e = new Error(msg || ec[ind]);
  e.code = ind;
  if (Error.captureStackTrace)
    Error.captureStackTrace(e, err);
  if (!nt)
    throw e;
  return e;
};
var inflt = function(dat, st, buf, dict) {
  var sl = dat.length, dl = dict ? dict.length : 0;
  if (!sl || st.f && !st.l)
    return buf || new u8(0);
  var noBuf = !buf;
  var resize = noBuf || st.i != 2;
  var noSt = st.i;
  if (noBuf)
    buf = new u8(sl * 3);
  var cbuf = function(l2) {
    var bl = buf.length;
    if (l2 > bl) {
      var nbuf = new u8(Math.max(bl * 2, l2));
      nbuf.set(buf);
      buf = nbuf;
    }
  };
  var final = st.f || 0, pos = st.p || 0, bt = st.b || 0, lm = st.l, dm = st.d, lbt = st.m, dbt = st.n;
  var tbts = sl * 8;
  do {
    if (!lm) {
      final = bits(dat, pos, 1);
      var type = bits(dat, pos + 1, 3);
      pos += 3;
      if (!type) {
        var s = shft(pos) + 4, l = dat[s - 4] | dat[s - 3] << 8, t = s + l;
        if (t > sl) {
          if (noSt)
            err(0);
          break;
        }
        if (resize)
          cbuf(bt + l);
        buf.set(dat.subarray(s, t), bt);
        st.b = bt += l, st.p = pos = t * 8, st.f = final;
        continue;
      } else if (type == 1)
        lm = flrm, dm = fdrm, lbt = 9, dbt = 5;
      else if (type == 2) {
        var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4;
        var tl = hLit + bits(dat, pos + 5, 31) + 1;
        pos += 14;
        var ldt = new u8(tl);
        var clt = new u8(19);
        for (var i2 = 0; i2 < hcLen; ++i2) {
          clt[clim[i2]] = bits(dat, pos + i2 * 3, 7);
        }
        pos += hcLen * 3;
        var clb = max2(clt), clbmsk = (1 << clb) - 1;
        var clm = hMap(clt, clb, 1);
        for (var i2 = 0; i2 < tl; ) {
          var r = clm[bits(dat, pos, clbmsk)];
          pos += r & 15;
          var s = r >> 4;
          if (s < 16) {
            ldt[i2++] = s;
          } else {
            var c = 0, n = 0;
            if (s == 16)
              n = 3 + bits(dat, pos, 3), pos += 2, c = ldt[i2 - 1];
            else if (s == 17)
              n = 3 + bits(dat, pos, 7), pos += 3;
            else if (s == 18)
              n = 11 + bits(dat, pos, 127), pos += 7;
            while (n--)
              ldt[i2++] = c;
          }
        }
        var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);
        lbt = max2(lt);
        dbt = max2(dt);
        lm = hMap(lt, lbt, 1);
        dm = hMap(dt, dbt, 1);
      } else
        err(1);
      if (pos > tbts) {
        if (noSt)
          err(0);
        break;
      }
    }
    if (resize)
      cbuf(bt + 131072);
    var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1;
    var lpos = pos;
    for (; ; lpos = pos) {
      var c = lm[bits16(dat, pos) & lms], sym = c >> 4;
      pos += c & 15;
      if (pos > tbts) {
        if (noSt)
          err(0);
        break;
      }
      if (!c)
        err(2);
      if (sym < 256)
        buf[bt++] = sym;
      else if (sym == 256) {
        lpos = pos, lm = null;
        break;
      } else {
        var add = sym - 254;
        if (sym > 264) {
          var i2 = sym - 257, b = fleb[i2];
          add = bits(dat, pos, (1 << b) - 1) + fl[i2];
          pos += b;
        }
        var d = dm[bits16(dat, pos) & dms], dsym = d >> 4;
        if (!d)
          err(3);
        pos += d & 15;
        var dt = fd[dsym];
        if (dsym > 3) {
          var b = fdeb[dsym];
          dt += bits16(dat, pos) & (1 << b) - 1, pos += b;
        }
        if (pos > tbts) {
          if (noSt)
            err(0);
          break;
        }
        if (resize)
          cbuf(bt + 131072);
        var end = bt + add;
        if (bt < dt) {
          var shift = dl - dt, dend = Math.min(dt, end);
          if (shift + bt < 0)
            err(3);
          for (; bt < dend; ++bt)
            buf[bt] = dict[shift + bt];
        }
        for (; bt < end; ++bt)
          buf[bt] = buf[bt - dt];
      }
    }
    st.l = lm, st.p = lpos, st.b = bt, st.f = final;
    if (lm)
      final = 1, st.m = lbt, st.d = dm, st.n = dbt;
  } while (!final);
  return bt != buf.length && noBuf ? slc(buf, 0, bt) : buf.subarray(0, bt);
};
var wbits = function(d, p, v) {
  v <<= p & 7;
  var o = p / 8 | 0;
  d[o] |= v;
  d[o + 1] |= v >> 8;
};
var wbits16 = function(d, p, v) {
  v <<= p & 7;
  var o = p / 8 | 0;
  d[o] |= v;
  d[o + 1] |= v >> 8;
  d[o + 2] |= v >> 16;
};
var hTree = function(d, mb) {
  var t = [];
  for (var i2 = 0; i2 < d.length; ++i2) {
    if (d[i2])
      t.push({ s: i2, f: d[i2] });
  }
  var s = t.length;
  var t2 = t.slice();
  if (!s)
    return { t: et, l: 0 };
  if (s == 1) {
    var v = new u8(t[0].s + 1);
    v[t[0].s] = 1;
    return { t: v, l: 1 };
  }
  t.sort(function(a, b) {
    return a.f - b.f;
  });
  t.push({ s: -1, f: 25001 });
  var l = t[0], r = t[1], i0 = 0, i1 = 1, i22 = 2;
  t[0] = { s: -1, f: l.f + r.f, l, r };
  while (i1 != s - 1) {
    l = t[t[i0].f < t[i22].f ? i0++ : i22++];
    r = t[i0 != i1 && t[i0].f < t[i22].f ? i0++ : i22++];
    t[i1++] = { s: -1, f: l.f + r.f, l, r };
  }
  var maxSym = t2[0].s;
  for (var i2 = 1; i2 < s; ++i2) {
    if (t2[i2].s > maxSym)
      maxSym = t2[i2].s;
  }
  var tr = new u16(maxSym + 1);
  var mbt = ln(t[i1 - 1], tr, 0);
  if (mbt > mb) {
    var i2 = 0, dt = 0;
    var lft = mbt - mb, cst = 1 << lft;
    t2.sort(function(a, b) {
      return tr[b.s] - tr[a.s] || a.f - b.f;
    });
    for (; i2 < s; ++i2) {
      var i2_1 = t2[i2].s;
      if (tr[i2_1] > mb) {
        dt += cst - (1 << mbt - tr[i2_1]);
        tr[i2_1] = mb;
      } else
        break;
    }
    dt >>= lft;
    while (dt > 0) {
      var i2_2 = t2[i2].s;
      if (tr[i2_2] < mb)
        dt -= 1 << mb - tr[i2_2]++ - 1;
      else
        ++i2;
    }
    for (; i2 >= 0 && dt; --i2) {
      var i2_3 = t2[i2].s;
      if (tr[i2_3] == mb) {
        --tr[i2_3];
        ++dt;
      }
    }
    mbt = mb;
  }
  return { t: new u8(tr), l: mbt };
};
var ln = function(n, l, d) {
  return n.s == -1 ? Math.max(ln(n.l, l, d + 1), ln(n.r, l, d + 1)) : l[n.s] = d;
};
var lc = function(c) {
  var s = c.length;
  while (s && !c[--s])
    ;
  var cl = new u16(++s);
  var cli = 0, cln = c[0], cls = 1;
  var w = function(v) {
    cl[cli++] = v;
  };
  for (var i2 = 1; i2 <= s; ++i2) {
    if (c[i2] == cln && i2 != s)
      ++cls;
    else {
      if (!cln && cls > 2) {
        for (; cls > 138; cls -= 138)
          w(32754);
        if (cls > 2) {
          w(cls > 10 ? cls - 11 << 5 | 28690 : cls - 3 << 5 | 12305);
          cls = 0;
        }
      } else if (cls > 3) {
        w(cln), --cls;
        for (; cls > 6; cls -= 6)
          w(8304);
        if (cls > 2)
          w(cls - 3 << 5 | 8208), cls = 0;
      }
      while (cls--)
        w(cln);
      cls = 1;
      cln = c[i2];
    }
  }
  return { c: cl.subarray(0, cli), n: s };
};
var clen = function(cf, cl) {
  var l = 0;
  for (var i2 = 0; i2 < cl.length; ++i2)
    l += cf[i2] * cl[i2];
  return l;
};
var wfblk = function(out, pos, dat) {
  var s = dat.length;
  var o = shft(pos + 2);
  out[o] = s & 255;
  out[o + 1] = s >> 8;
  out[o + 2] = out[o] ^ 255;
  out[o + 3] = out[o + 1] ^ 255;
  for (var i2 = 0; i2 < s; ++i2)
    out[o + i2 + 4] = dat[i2];
  return (o + 4 + s) * 8;
};
var wblk = function(dat, out, final, syms, lf, df, eb, li, bs, bl, p) {
  wbits(out, p++, final);
  ++lf[256];
  var _a2 = hTree(lf, 15), dlt = _a2.t, mlb = _a2.l;
  var _b2 = hTree(df, 15), ddt = _b2.t, mdb = _b2.l;
  var _c = lc(dlt), lclt = _c.c, nlc = _c.n;
  var _d = lc(ddt), lcdt = _d.c, ndc = _d.n;
  var lcfreq = new u16(19);
  for (var i2 = 0; i2 < lclt.length; ++i2)
    ++lcfreq[lclt[i2] & 31];
  for (var i2 = 0; i2 < lcdt.length; ++i2)
    ++lcfreq[lcdt[i2] & 31];
  var _e = hTree(lcfreq, 7), lct = _e.t, mlcb = _e.l;
  var nlcc = 19;
  for (; nlcc > 4 && !lct[clim[nlcc - 1]]; --nlcc)
    ;
  var flen = bl + 5 << 3;
  var ftlen = clen(lf, flt) + clen(df, fdt) + eb;
  var dtlen = clen(lf, dlt) + clen(df, ddt) + eb + 14 + 3 * nlcc + clen(lcfreq, lct) + 2 * lcfreq[16] + 3 * lcfreq[17] + 7 * lcfreq[18];
  if (bs >= 0 && flen <= ftlen && flen <= dtlen)
    return wfblk(out, p, dat.subarray(bs, bs + bl));
  var lm, ll, dm, dl;
  wbits(out, p, 1 + (dtlen < ftlen)), p += 2;
  if (dtlen < ftlen) {
    lm = hMap(dlt, mlb, 0), ll = dlt, dm = hMap(ddt, mdb, 0), dl = ddt;
    var llm = hMap(lct, mlcb, 0);
    wbits(out, p, nlc - 257);
    wbits(out, p + 5, ndc - 1);
    wbits(out, p + 10, nlcc - 4);
    p += 14;
    for (var i2 = 0; i2 < nlcc; ++i2)
      wbits(out, p + 3 * i2, lct[clim[i2]]);
    p += 3 * nlcc;
    var lcts = [lclt, lcdt];
    for (var it = 0; it < 2; ++it) {
      var clct = lcts[it];
      for (var i2 = 0; i2 < clct.length; ++i2) {
        var len = clct[i2] & 31;
        wbits(out, p, llm[len]), p += lct[len];
        if (len > 15)
          wbits(out, p, clct[i2] >> 5 & 127), p += clct[i2] >> 12;
      }
    }
  } else {
    lm = flm, ll = flt, dm = fdm, dl = fdt;
  }
  for (var i2 = 0; i2 < li; ++i2) {
    var sym = syms[i2];
    if (sym > 255) {
      var len = sym >> 18 & 31;
      wbits16(out, p, lm[len + 257]), p += ll[len + 257];
      if (len > 7)
        wbits(out, p, sym >> 23 & 31), p += fleb[len];
      var dst = sym & 31;
      wbits16(out, p, dm[dst]), p += dl[dst];
      if (dst > 3)
        wbits16(out, p, sym >> 5 & 8191), p += fdeb[dst];
    } else {
      wbits16(out, p, lm[sym]), p += ll[sym];
    }
  }
  wbits16(out, p, lm[256]);
  return p + ll[256];
};
var deo = /* @__PURE__ */ new i32([65540, 131080, 131088, 131104, 262176, 1048704, 1048832, 2114560, 2117632]);
var et = /* @__PURE__ */ new u8(0);
var dflt = function(dat, lvl, plvl, pre, post, st) {
  var s = st.z || dat.length;
  var o = new u8(pre + s + 5 * (1 + Math.ceil(s / 7e3)) + post);
  var w = o.subarray(pre, o.length - post);
  var lst = st.l;
  var pos = (st.r || 0) & 7;
  if (lvl) {
    if (pos)
      w[0] = st.r >> 3;
    var opt = deo[lvl - 1];
    var n = opt >> 13, c = opt & 8191;
    var msk_1 = (1 << plvl) - 1;
    var prev = st.p || new u16(32768), head = st.h || new u16(msk_1 + 1);
    var bs1_1 = Math.ceil(plvl / 3), bs2_1 = 2 * bs1_1;
    var hsh = function(i3) {
      return (dat[i3] ^ dat[i3 + 1] << bs1_1 ^ dat[i3 + 2] << bs2_1) & msk_1;
    };
    var syms = new i32(25e3);
    var lf = new u16(288), df = new u16(32);
    var lc_1 = 0, eb = 0, i2 = st.i || 0, li = 0, wi = st.w || 0, bs = 0;
    for (; i2 + 2 < s; ++i2) {
      var hv = hsh(i2);
      var imod = i2 & 32767, pimod = head[hv];
      prev[imod] = pimod;
      head[hv] = imod;
      if (wi <= i2) {
        var rem = s - i2;
        if ((lc_1 > 7e3 || li > 24576) && (rem > 423 || !lst)) {
          pos = wblk(dat, w, 0, syms, lf, df, eb, li, bs, i2 - bs, pos);
          li = lc_1 = eb = 0, bs = i2;
          for (var j = 0; j < 286; ++j)
            lf[j] = 0;
          for (var j = 0; j < 30; ++j)
            df[j] = 0;
        }
        var l = 2, d = 0, ch_1 = c, dif = imod - pimod & 32767;
        if (rem > 2 && hv == hsh(i2 - dif)) {
          var maxn = Math.min(n, rem) - 1;
          var maxd = Math.min(32767, i2);
          var ml = Math.min(258, rem);
          while (dif <= maxd && --ch_1 && imod != pimod) {
            if (dat[i2 + l] == dat[i2 + l - dif]) {
              var nl = 0;
              for (; nl < ml && dat[i2 + nl] == dat[i2 + nl - dif]; ++nl)
                ;
              if (nl > l) {
                l = nl, d = dif;
                if (nl > maxn)
                  break;
                var mmd = Math.min(dif, nl - 2);
                var md = 0;
                for (var j = 0; j < mmd; ++j) {
                  var ti = i2 - dif + j & 32767;
                  var pti = prev[ti];
                  var cd = ti - pti & 32767;
                  if (cd > md)
                    md = cd, pimod = ti;
                }
              }
            }
            imod = pimod, pimod = prev[imod];
            dif += imod - pimod & 32767;
          }
        }
        if (d) {
          syms[li++] = 268435456 | revfl[l] << 18 | revfd[d];
          var lin = revfl[l] & 31, din = revfd[d] & 31;
          eb += fleb[lin] + fdeb[din];
          ++lf[257 + lin];
          ++df[din];
          wi = i2 + l;
          ++lc_1;
        } else {
          syms[li++] = dat[i2];
          ++lf[dat[i2]];
        }
      }
    }
    for (i2 = Math.max(i2, wi); i2 < s; ++i2) {
      syms[li++] = dat[i2];
      ++lf[dat[i2]];
    }
    pos = wblk(dat, w, lst, syms, lf, df, eb, li, bs, i2 - bs, pos);
    if (!lst) {
      st.r = pos & 7 | w[pos / 8 | 0] << 3;
      pos -= 7;
      st.h = head, st.p = prev, st.i = i2, st.w = wi;
    }
  } else {
    for (var i2 = st.w || 0; i2 < s + lst; i2 += 65535) {
      var e = i2 + 65535;
      if (e >= s) {
        w[pos / 8 | 0] = lst;
        e = s;
      }
      pos = wfblk(w, pos + 1, dat.subarray(i2, e));
    }
    st.i = s;
  }
  return slc(o, 0, pre + shft(pos) + post);
};
var dopt = function(dat, opt, pre, post, st) {
  if (!st) {
    st = { l: 1 };
    if (opt.dictionary) {
      var dict = opt.dictionary.subarray(-32768);
      var newDat = new u8(dict.length + dat.length);
      newDat.set(dict);
      newDat.set(dat, dict.length);
      dat = newDat;
      st.w = dict.length;
    }
  }
  return dflt(dat, opt.level == null ? 6 : opt.level, opt.mem == null ? st.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(dat.length))) * 1.5) : 20 : 12 + opt.mem, pre, post, st);
};
function deflateSync(data, opts) {
  return dopt(data, opts || {}, 0, 0);
}
var Inflate = /* @__PURE__ */ (function() {
  function Inflate2(opts, cb) {
    if (typeof opts == "function")
      cb = opts, opts = {};
    this.ondata = cb;
    var dict = opts && opts.dictionary && opts.dictionary.subarray(-32768);
    this.s = { i: 0, b: dict ? dict.length : 0 };
    this.o = new u8(32768);
    this.p = new u8(0);
    if (dict)
      this.o.set(dict);
  }
  Inflate2.prototype.e = function(c) {
    if (!this.ondata)
      err(5);
    if (this.d)
      err(4);
    if (!this.p.length)
      this.p = c;
    else if (c.length) {
      var n = new u8(this.p.length + c.length);
      n.set(this.p), n.set(c, this.p.length), this.p = n;
    }
  };
  Inflate2.prototype.c = function(final) {
    this.s.i = +(this.d = final || false);
    var bts = this.s.b;
    var dt = inflt(this.p, this.s, this.o);
    this.ondata(slc(dt, bts, this.s.b), this.d);
    this.o = slc(dt, this.s.b - 32768), this.s.b = this.o.length;
    this.p = slc(this.p, this.s.p / 8 | 0), this.s.p &= 7;
  };
  Inflate2.prototype.push = function(chunk, final) {
    this.e(chunk), this.c(final);
  };
  return Inflate2;
})();
var td = typeof TextDecoder != "undefined" && /* @__PURE__ */ new TextDecoder();
var tds = 0;
try {
  td.decode(et, { stream: true });
  tds = 1;
} catch (e) {
}

// src/qr-transfer.ts
var MAX_SETTINGS_BYTES = 2 * 1024 * 1024;
var PART_LENGTH = 1150;
var MAX_PARTS = 128;
var FRAME = /^OCS1:([a-f0-9-]{36}):([1-9]\d{0,2}):([1-9]\d{0,2}):([A-Za-z0-9_-]+)$/;
function encodeBytes(bytes) {
  const chunks = [];
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    chunks.push(String.fromCharCode(...bytes.subarray(offset, offset + 8192)));
  }
  return btoa(chunks.join("")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function decodeSettings(encoded) {
  const binary = atob(encoded.replace(/-/g, "+").replace(/_/g, "/"));
  const compressed = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const chunks = [];
  let decodedBytes = 0;
  const inflate = new Inflate((bytes, final) => {
    decodedBytes += bytes.length;
    if (decodedBytes > MAX_SETTINGS_BYTES) throw new Error("The QR settings export is too large.");
    chunks.push(decoder.decode(bytes, { stream: !final }));
  });
  for (let offset = 0; offset < compressed.length; offset += 256) {
    inflate.push(compressed.subarray(offset, offset + 256), offset + 256 >= compressed.length);
  }
  return chunks.join("");
}
function makeSettingsQrFrames(settings, transferId = crypto.randomUUID()) {
  const bytes = new TextEncoder().encode(settings);
  if (bytes.length > MAX_SETTINGS_BYTES) throw new Error("The settings export is too large.");
  const encoded = encodeBytes(deflateSync(bytes));
  const total = Math.ceil(encoded.length / PART_LENGTH);
  if (total > MAX_PARTS) throw new Error("These settings are too large for QR transfer. Use the JSON export instead.");
  return Array.from({ length: total }, (_, index) => `OCS1:${transferId}:${index + 1}:${total}:${encoded.slice(index * PART_LENGTH, (index + 1) * PART_LENGTH)}`);
}
var SettingsQrReader = class {
  constructor() {
    this.total = 0;
    this.parts = /* @__PURE__ */ new Map();
  }
  clear() {
    this.transferId = void 0;
    this.total = 0;
    this.parts.clear();
  }
  accept(frame) {
    if (frame.length > PART_LENGTH + 54) throw new Error("This QR code is too large.");
    const match2 = FRAME.exec(frame);
    if (!match2) throw new Error("This QR code is not an OCloudSync settings export.");
    const [, transferId, indexText, totalText, data] = match2;
    const index = Number(indexText);
    const total = Number(totalText);
    if (total > MAX_PARTS || index > total || data.length > PART_LENGTH) {
      throw new Error("This QR code has an invalid part number or size.");
    }
    if (this.transferId && (this.transferId !== transferId || this.total !== total)) {
      throw new Error("This QR code belongs to another export. Close the scanner to start over.");
    }
    if (this.parts.has(index) && this.parts.get(index) !== data) {
      throw new Error("This QR code conflicts with a part already scanned. Close the scanner to start over.");
    }
    this.transferId = transferId;
    this.total = total;
    this.parts.set(index, data);
    if (this.parts.size < total) return { received: this.parts.size, total };
    const encoded = Array.from({ length: total }, (_, offset) => this.parts.get(offset + 1)).join("");
    return { received: total, total, settings: decodeSettings(encoded) };
  }
};

// src/qr-modals.ts
var ShowSettingsQrModal = class extends import_obsidian3.Modal {
  constructor(app, frames) {
    super(app);
    this.frames = frames;
  }
  onOpen() {
    this.setTitle("Transfer OCloudSync settings");
    const { contentEl } = this;
    contentEl.createEl("p", { text: "On the phone, open OCloudSync \u2192 Export \u2192 Scan QR code. These codes contain your cloud credentials and encryption password. Keep them private." });
    const canvas = contentEl.createEl("canvas", { cls: "ocs-transfer-qr", attr: { role: "img", "aria-label": "Settings transfer QR code" } });
    const status = contentEl.createEl("p", { cls: "ocs-qr-status", attr: { role: "status" } });
    const buttons = contentEl.createDiv({ cls: "modal-button-container" });
    let index = 0;
    const render = () => {
      previous.disabled = index === 0;
      next.disabled = index === this.frames.length - 1;
      status.textContent = this.frames.length > 1 ? `QR code ${index + 1} of ${this.frames.length}` : "";
      void import_qrcode.default.toCanvas(canvas, this.frames[index], { errorCorrectionLevel: "M", scale: 6 }).catch(() => {
        status.textContent = "Could not display the QR code. Use the JSON export instead.";
      });
    };
    const previous = buttons.createEl("button", { text: "Previous" });
    const next = buttons.createEl("button", { text: "Next", cls: "mod-cta" });
    const close = buttons.createEl("button", { text: "Close" });
    previous.onclick = () => {
      index--;
      render();
    };
    next.onclick = () => {
      index++;
      render();
    };
    close.onclick = () => this.close();
    if (this.frames.length === 1) {
      previous.hidden = true;
      next.hidden = true;
    }
    render();
  }
  onClose() {
    this.frames.length = 0;
    this.contentEl.empty();
  }
};
var ScanSettingsQrModal = class extends import_obsidian3.Modal {
  constructor(app, onSettings) {
    super(app);
    this.onSettings = onSettings;
    this.reader = new SettingsQrReader();
    this.closed = false;
  }
  onOpen() {
    this.setTitle("Scan OCloudSync settings");
    const { contentEl } = this;
    const status = contentEl.createEl("p", { text: "Scan the QR code shown on the other device.", attr: { role: "status" } });
    const video = contentEl.createEl("video", { cls: "ocs-qr-video", attr: { playsinline: "", "aria-label": "Camera preview" } });
    video.muted = true;
    video.hidden = true;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true });
    const buttons = contentEl.createDiv({ cls: "modal-button-container" });
    const start = buttons.createEl("button", { text: "Start camera", cls: "mod-cta" });
    const photo = buttons.createEl("button", { text: "Scan photo" });
    const input = contentEl.createEl("input", { cls: "ocs-hidden-file-input", attr: { type: "file", accept: "image/*" } });
    photo.onclick = () => input.click();
    const scan = (source, width, height, maxSide) => {
      if (!context || !width || !height || this.closed) return false;
      const scale = Math.min(1, maxSide / Math.max(width, height));
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      context.drawImage(source, 0, 0, canvas.width, canvas.height);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = (0, import_jsqr.default)(pixels.data, pixels.width, pixels.height, { inversionAttempts: "dontInvert" });
      if (!code) return false;
      if (code.data === this.lastFrame) return true;
      this.lastFrame = code.data;
      try {
        const result = this.reader.accept(code.data);
        if (result.settings !== void 0) {
          this.close();
          this.onSettings(result.settings);
        } else {
          status.textContent = `Scanned ${result.received} of ${result.total}. Show the next code on the other device.`;
        }
      } catch (error) {
        status.textContent = error instanceof Error ? error.message : "Could not read the settings code.";
      }
      return true;
    };
    start.onclick = async () => {
      start.disabled = true;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" } } });
        if (this.closed) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        this.stream = stream;
        video.srcObject = stream;
        video.hidden = false;
        await video.play();
        if (this.closed) return;
        this.timer = window.setInterval(() => {
          if (video.readyState >= 2) scan(video, video.videoWidth, video.videoHeight, 1e3);
        }, 220);
      } catch {
        this.stopCamera();
        video.srcObject = null;
        video.hidden = true;
        start.disabled = false;
        if (!this.closed) status.textContent = "Camera unavailable. Allow camera access or choose a photo of the QR code.";
      }
    };
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        this.lastFrame = void 0;
        if (!scan(image, image.naturalWidth, image.naturalHeight, 1600) && !this.closed) {
          status.textContent = "No QR code found. Try a clear photo with the whole code visible.";
        }
      } catch {
        if (!this.closed) status.textContent = "Could not read the selected photo.";
      } finally {
        URL.revokeObjectURL(url);
        input.value = "";
      }
    };
  }
  stopCamera() {
    if (this.timer !== void 0) window.clearInterval(this.timer);
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = void 0;
  }
  onClose() {
    this.closed = true;
    this.reader.clear();
    this.lastFrame = void 0;
    this.stopCamera();
    const video = this.contentEl.querySelector("video");
    if (video) video.srcObject = null;
    this.contentEl.empty();
  }
};

// src/provider-setup.ts
var PROVIDER_SETUP = {
  ...NAMED_WEBDAV_SETUP,
  webdav: {
    instructions: "Copy the HTTPS WebDAV address from your server. In Nextcloud, create an app password under Personal settings \u2192 Security, then enter it with your username.",
    links: [{ label: "Nextcloud WebDAV setup", url: "https://docs.nextcloud.com/server/stable/user_manual/en/files/access_webdav.html" }]
  },
  "google-drive": {
    instructions: "Enable the Google Drive API, then create a Desktop app OAuth client in Google Auth Platform. Enter the client ID and its secret if required, then connect from desktop Obsidian.",
    links: [
      { label: "Enable Google Drive API", url: "https://console.cloud.google.com/apis/library/drive.googleapis.com" },
      { label: "Create OAuth client", url: "https://console.cloud.google.com/auth/clients" }
    ]
  },
  s3: {
    instructions: "Create a bucket and an access key restricted to listing, reading, writing and deleting its objects. Enter the bucket, region, and key pair. For S3-compatible services, also enter their endpoint URL.",
    links: [
      { label: "Open AWS S3", url: "https://s3.console.aws.amazon.com/s3/buckets" },
      { label: "Open AWS IAM", url: "https://console.aws.amazon.com/iam/" }
    ]
  },
  "azure-blob": {
    instructions: "Open your Storage account \u2192 Containers \u2192 your container \u2192 Generate SAS. Grant Read, Create, Write, Delete and List, then paste the full container SAS URL.",
    links: [{ label: "Open Azure Storage accounts", url: "https://portal.azure.com/#view/HubsExtension/BrowseResource/resourceType/Microsoft.Storage%2FstorageAccounts" }]
  },
  dropbox: {
    instructions: "Create a Scoped access app. In Permissions, enable account_info.read, files.metadata.read, files.content.read and files.content.write, then click Submit. Copy the App key and connect using the browser code.",
    links: [
      { label: "Create Dropbox app", url: "https://www.dropbox.com/developers/apps/create" },
      { label: "Manage Dropbox app permissions", url: "https://www.dropbox.com/developers/apps" }
    ]
  },
  onedrive: {
    instructions: "Register an application that accepts personal Microsoft accounts. Add the Desktop redirect URI http://localhost and enable public client flows for mobile. Paste the Application (client) ID, then connect.",
    links: [
      { label: "Open Microsoft App registrations", url: "https://entra.microsoft.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade" },
      { label: "Microsoft app setup guide", url: "https://learn.microsoft.com/en-us/entra/identity-platform/quickstart-register-app" }
    ]
  },
  "yandex-disk": {
    instructions: "Create a Yandex OAuth app for API access with read and write permissions for Yandex Disk. Enter its application ID, open Yandex authorization below, then paste the access token.",
    links: [
      { label: "Create Yandex OAuth app", url: "https://oauth.yandex.ru/client/new/" },
      { label: "Yandex token guide", url: "https://yandex.ru/dev/id/doc/ru/tokens/debug-token" }
    ]
  },
  pcloud: {
    instructions: "Create a pCloud app in My Apps. Follow pCloud's OAuth token flow to obtain an access token, paste it below, and select your account region.",
    links: [
      { label: "Open pCloud My Apps", url: "https://docs.pcloud.com/my_apps/" },
      { label: "pCloud token guide", url: "https://docs.pcloud.com/methods/oauth_2.0/authorize.html" }
    ]
  },
  webdis: {
    instructions: "Set up Webdis on your own server with HTTPS and HTTP authentication. Allow SCAN, GET, SET and DEL for the sync account. Enter your gateway URL and login below.",
    links: [{ label: "Webdis setup and access control", url: "https://github.com/nicolasff/webdis" }]
  },
  box: {
    instructions: "Create a standard OAuth 2.0 app with read and write access. Copy its client ID and secret, and register each localhost redirect URL you enter below. Connect from desktop Obsidian.",
    links: [{ label: "Open Box Developer Console", url: "https://app.box.com/developers/console" }]
  },
  github: {
    instructions: "1. Create a private repository and select Add a README to initialize the branch. 2. Create a fine-grained token, choose Only select repositories, and select that repository. The token form opens with Contents: Read and write prefilled.",
    links: [
      { label: "1. Create GitHub repository", url: "https://github.com/new" },
      { label: "2. Create GitHub access token", url: "https://github.com/settings/personal-access-tokens/new?name=OCloudSync&contents=write" }
    ]
  }
};

// src/main.ts
function toArrayBuffer4(bytes) {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  return buffer;
}
var MAX_PATH_SEGMENT_BYTES = 100;
var MAX_NOTE_EDIT_IDLE_SECONDS = 3600;
var BACKUP_RETRY_DELAY = 10 * 6e4;
var LARGE_SYNC_FILE_COUNT = 20;
var LARGE_SYNC_DELETION_COUNT = 5;
var utf8Encoder = new TextEncoder();
function pathHasOverlongSegment(path) {
  return path.split("/").some((segment) => utf8Encoder.encode(segment).byteLength > MAX_PATH_SEGMENT_BYTES);
}
function validEncryptedFolderNameLimit(value) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : 0;
}
function vaultFolderExceedsEncryptionLimit(path, method, limit) {
  if (path.startsWith(".ocs-system/") || path.startsWith(".my-cloud-sync-crdt/")) return false;
  return exceedsEncryptedFolderNameLimit(path, method, limit);
}
function isValidNoteEditIdleSeconds(value) {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= MAX_NOTE_EDIT_IDLE_SECONDS;
}
function validDeletionThreshold(value) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : DEFAULT_SETTINGS.deletionConfirmationThreshold;
}
function parsePluginIds(value) {
  return new Set(value.toLowerCase().split(/[\s,]+/).filter(Boolean));
}
function readSettingsExport(content) {
  const payload = JSON.parse(content);
  if (payload?.format !== "OCloudSync settings" || payload.formatVersion !== 1) {
    throw new Error("This is not a supported OCloudSync settings export.");
  }
  if (!payload.settings || typeof payload.settings !== "object" || Array.isArray(payload.settings)) {
    throw new Error("The export does not contain a valid settings object.");
  }
  return payload.settings;
}
var ProviderSyncError = class extends Error {
  constructor(error) {
    super(error instanceof Error ? error.message : String(error));
    this.storageFull = error instanceof CloudStorageFullError;
    this.transient = !this.storageFull && (networkIsOffline() || isTransientNetworkError(error));
  }
};
function trackProviderErrors(provider) {
  const request = async (operation) => {
    try {
      if (networkIsOffline()) throw new Error("Network error: offline.");
      return await operation();
    } catch (error) {
      if (error instanceof GitBranchChangedError) throw error;
      throw new ProviderSyncError(error);
    }
  };
  return {
    list: () => request(() => provider.list()),
    read: (path) => request(() => provider.read(path)),
    write: (path, data, mtime) => request(() => provider.write(path, data, mtime)),
    delete: (path) => request(() => provider.delete(path)),
    commit: provider.commit ? () => request(() => provider.commit()) : void 0
  };
}
var MyCloudSyncPlugin = class extends import_obsidian4.Plugin {
  constructor() {
    super(...arguments);
    this.isSyncing = false;
    this.isChangingEncryption = false;
    this.githubGitCache = new GitHubGitCache();
    this.cancelSyncRequested = false;
    this.syncPending = false;
    this.networkRetryTimer = null;
    this.editedDuringSync = /* @__PURE__ */ new Set();
    this.notesAwaitingSave = /* @__PURE__ */ new Set();
    this.queuedNoteUploads = /* @__PURE__ */ new Set();
    this.applyingMarkdown = /* @__PURE__ */ new Map();
    this.applyingSyncPaths = /* @__PURE__ */ new Set();
    this.syncDebounceId = null;
    this.editingRetryTimer = null;
    this.scheduledSyncId = null;
    this.backupRetryAt = 0;
    this.unloading = false;
    this.logPersistTimeout = null;
  }
  async onload() {
    const stored = await this.loadData();
    const saved = stored && typeof stored === "object" ? stored : {};
    this.settings = {
      ...DEFAULT_SETTINGS,
      ...saved,
      remoteFolder: typeof saved.remoteFolder === "string" ? saved.remoteFolder : `Obsidian/${this.app.vault.getName()}`,
      baseline: saved.baseline && typeof saved.baseline === "object" ? saved.baseline : {},
      githubSyncMode: saved.githubSyncMode === "git" ? "git" : "api",
      syncOnSave: saved.syncOnSave !== false,
      noteEditIdleSeconds: isValidNoteEditIdleSeconds(saved.noteEditIdleSeconds) ? saved.noteEditIdleSeconds : DEFAULT_SETTINGS.noteEditIdleSeconds,
      showStorageUsage: saved.showStorageUsage === true,
      autoProviderFailover: saved.autoProviderFailover === true,
      scheduledSync: saved.scheduledSync === true,
      scheduledSyncMinutes: this.validInterval(saved.scheduledSyncMinutes),
      backupIntervalDays: validBackupInterval(saved.backupIntervalDays),
      backupBeforeLargeSync: saved.backupBeforeLargeSync === true,
      lastScheduledBackupAt: validBackupTimestamp(saved.lastScheduledBackupAt),
      maxFileSizeMb: this.validMaxSize(saved.maxFileSizeMb),
      ignorePatterns: typeof saved.ignorePatterns === "string" ? saved.ignorePatterns : "",
      includeUnderscorePaths: saved.includeUnderscorePaths === true,
      syncConfigFolder: saved.syncConfigFolder === true,
      syncBookmarks: saved.syncBookmarks === true,
      syncPlugins: saved.syncPlugins === true,
      excludedPluginIds: typeof saved.excludedPluginIds === "string" ? saved.excludedPluginIds : "",
      conflictAction: saved.conflictAction === "keep-newer-local-tie" || saved.conflictAction === "keep-larger" || saved.conflictAction === "keep-both" || saved.conflictAction === "merge-markdown" || saved.conflictAction === "crdt" || saved.conflictAction === "prefer-local" ? saved.conflictAction : "keep-newer",
      deviceId: typeof saved.deviceId === "string" && saved.deviceId ? saved.deviceId : crypto.randomUUID(),
      oneDriveFullAccess: saved.oneDriveFullAccess === true,
      encryptionMigrationPending: saved.encryptionMigrationPending === true,
      encryptionPassword: typeof saved.encryptionPassword === "string" ? saved.encryptionPassword : "",
      encryptionMethod: saved.encryptionMethod === "openssl-aes-cbc" ? "openssl-aes-cbc" : "aes-gcm",
      encryptedFolderNameLimit: validEncryptedFolderNameLimit(saved.encryptedFolderNameLimit),
      encryptionMethodTarget: saved.encryptionMethodTarget === "openssl-aes-cbc" ? "openssl-aes-cbc" : "aes-gcm",
      syncDeletions: saved.syncDeletions !== false,
      confirmMassDeletions: saved.confirmMassDeletions === true,
      deletionConfirmationThreshold: validDeletionThreshold(saved.deletionConfirmationThreshold),
      syncDeleteLocation: saved.syncDeleteLocation === "system" ? "system" : "obsidian",
      syncConcurrency: this.validConcurrency(saved.syncConcurrency, import_obsidian4.Platform.isMobile ? 2 : 5),
      syncRecoveryPending: saved.syncRecoveryPending === true,
      ribbonAction: saved.ribbonAction === "settings" ? "settings" : "sync",
      logText: typeof saved.logText === "string" ? saved.logText.split("\n").slice(-500).join("\n") : ""
    };
    this.addCommand({
      id: "sync-now",
      name: "Sync now",
      callback: () => this.syncNow(true)
    });
    this.addCommand({ id: "cancel-sync", name: "Cancel cloud sync", callback: () => this.cancelSync() });
    this.addCommand({ id: "emergency-stop-sync", name: "Emergency stop cloud sync", callback: () => this.cancelSync() });
    this.addRibbonIcon("cloud", "OCloudSync", () => {
      if (this.settings.ribbonAction === "settings") this.openPluginSettings();
      else void this.syncNow(true);
    });
    this.settingsTab = new MyCloudSyncSettingTab(this.app, this);
    this.addSettingTab(this.settingsTab);
    this.registerEvent(this.app.workspace.on("editor-change", (editor, info) => {
      const file = info.file;
      if (!file || file.extension.toLowerCase() !== "md") return;
      const appliedText = this.applyingMarkdown.get(file.path);
      if (appliedText !== void 0 && appliedText === editor.getValue()) return;
      this.lastNoteEditAt = Date.now();
      this.scheduleEditingRetry();
      if (!this.isSyncing || !this.shouldSync(file.path, file.stat.size)) return;
      this.notesAwaitingSave.add(file.path);
      this.editedDuringSync.add(file.path);
    }));
    this.registerEvent(this.app.vault.on("create", (file) => this.onVaultChange(file.path)));
    this.registerEvent(this.app.vault.on("modify", (file) => {
      if (file instanceof import_obsidian4.TFile && this.shouldSync(file.path, file.stat.size)) {
        this.onVaultChange(file.path, this.settings.syncOnSave, file.extension === "md");
      }
    }));
    this.registerEvent(this.app.vault.on("delete", (file) => {
      this.notesAwaitingSave.delete(file.path);
      this.queuedNoteUploads.delete(file.path);
      this.onVaultChange(file.path);
    }));
    this.registerEvent(this.app.vault.on("rename", (file, oldPath) => {
      if (this.notesAwaitingSave.delete(oldPath)) this.notesAwaitingSave.add(file.path);
      if (this.queuedNoteUploads.delete(oldPath)) this.queuedNoteUploads.add(file.path);
      this.onVaultChange(oldPath);
      this.onVaultChange(file.path);
    }));
    this.registerDomEvent(window, "online", () => this.scheduleNetworkRetry(true));
    this.registerDomEvent(window, "offline", () => this.clearNetworkRetryTimer());
    this.register(() => {
      this.unloading = true;
      this.clearNetworkRetryTimer();
      this.clearEditingRetry();
      this.cancelSyncRequested = true;
      this.syncConfirmation?.close();
      this.settingsQrModal?.close();
      this.closeGitCacheOnUnload();
      if (this.syncDebounceId !== null) {
        window.clearTimeout(this.syncDebounceId);
      }
      if (this.scheduledSyncId !== null) window.clearInterval(this.scheduledSyncId);
      if (this.logPersistTimeout !== null) window.clearTimeout(this.logPersistTimeout);
      void this.saveSettings();
    });
    this.refreshScheduledSync();
    this.app.workspace.onLayoutReady(() => {
      if (this.unloading) return;
      this.registerInterval(window.setInterval(() => this.checkScheduledBackup(), 6e4));
      this.checkScheduledBackup();
    });
    if (this.settings.encryptionMigrationPending) {
      this.notify("Cloud encryption conversion is unfinished. Apply the same password and format again to continue.");
    } else if (this.settings.syncRecoveryPending) {
      this.notify("An interrupted sync was found. Resuming cloud sync\u2026");
      window.setTimeout(() => void this.syncNow(), 1200);
    }
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
  settingsExportPayload() {
    return {
      format: "OCloudSync settings",
      formatVersion: 1,
      pluginVersion: this.manifest.version,
      exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
      settings: {
        ...this.settings,
        deviceId: "",
        baseline: {},
        logText: "",
        syncRecoveryPending: false,
        encryptionMigrationPending: false,
        lastScheduledBackupAt: 0
      }
    };
  }
  showSettingsQr() {
    if (this.encryptionConversionInProgress) throw new Error("Finish the encryption conversion before sharing settings.");
    const frames = makeSettingsQrFrames(JSON.stringify(this.settingsExportPayload()));
    this.settingsQrModal?.close();
    this.settingsQrModal = new ShowSettingsQrModal(this.app, frames);
    this.settingsQrModal.open();
  }
  scanSettingsQr() {
    this.settingsQrModal?.close();
    this.settingsQrModal = new ScanSettingsQrModal(this.app, (content) => this.confirmQrImport(content));
    this.settingsQrModal.open();
  }
  confirmQrImport(content) {
    try {
      const source = readSettingsExport(content);
      const provider = PROVIDER_KINDS.find((kind) => kind === source.provider);
      if (!provider) throw new Error("The QR export contains an unsupported cloud provider.");
      const folder = typeof source.remoteFolder === "string" && source.remoteFolder ? ` / ${source.remoteFolder.slice(0, 100)}` : "";
      const receivingRole = source.conflictAction === "prefer-local" ? " This device will use Keep newer for conflicts. The original device remains primary." : "";
      const message = `Replace this vault's OCloudSync settings with the scanned settings and start syncing with ${provider}${folder}? Only connect to a QR code you generated yourself.${receivingRole}`;
      this.settingsQrModal = new ConfirmModal(this, message, async () => {
        this.settingsQrModal = void 0;
        try {
          await this.importSettings(source, "QR transfer", true);
          this.notify("Settings connected. Starting the first cloud sync.");
          await this.syncNow(true);
        } catch (error) {
          const message2 = error instanceof Error ? error.message : String(error);
          this.notify(`QR settings import failed: ${message2}`, "ERROR");
        }
      }, () => {
        this.settingsQrModal = void 0;
      }, "Connect and sync");
      this.settingsQrModal.open();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.notify(`QR settings import failed: ${message}`, "ERROR");
    }
  }
  async exportSettingsFile() {
    const content = JSON.stringify(this.settingsExportPayload(), null, 2);
    const safeVaultName = this.app.vault.getName().replace(/[^a-z0-9_-]+/gi, "-").replace(/^-+|-+$/g, "") || "vault";
    const date = (/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-");
    const fileName = `OCloudSync-${safeVaultName}-settings-${date}.json`;
    const file = new File([content], fileName, { type: "application/json" });
    if (import_obsidian4.Platform.isMobile && navigator.share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: "OCloudSync settings export" });
    } else {
      const url = URL.createObjectURL(file);
      const anchor = document.body.createEl("a");
      anchor.href = url;
      anchor.download = fileName;
      anchor.addClass("ocs-hidden-download");
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 3e4);
    }
    this.addLog("Settings exported to a JSON file.");
  }
  async importSettingsFile(file) {
    if (file.size > MAX_SETTINGS_BYTES) throw new Error("The settings file is unexpectedly large (over 2 MB).");
    await this.importSettings(readSettingsExport(await file.text()), file.name);
  }
  async importSettings(source, sourceName, pairedDevice = false) {
    if (this.isSyncing || this.scheduledBackup || this.encryptionConversionInProgress) {
      throw new Error("Finish the current sync, backup, or encryption conversion before importing settings.");
    }
    const imported = { ...DEFAULT_SETTINGS };
    const target = imported;
    for (const [key, defaultValue] of Object.entries(DEFAULT_SETTINGS)) {
      if (["baseline", "logText", "syncRecoveryPending", "encryptionMigrationPending", "lastScheduledBackupAt", "deviceId"].includes(key)) continue;
      const value = source[key];
      if (typeof defaultValue === "string" && typeof value === "string") target[key] = value;
      else if (typeof defaultValue === "number" && typeof value === "number" && Number.isFinite(value)) target[key] = value;
      else if (typeof defaultValue === "boolean" && typeof value === "boolean") target[key] = value;
    }
    const conflictActions = ["keep-newer", "keep-newer-local-tie", "keep-larger", "keep-both", "merge-markdown", "crdt", "prefer-local"];
    imported.provider = PROVIDER_KINDS.find((kind) => kind === source.provider) ?? DEFAULT_SETTINGS.provider;
    imported.deviceId = this.settings.deviceId;
    imported.githubSyncMode = source.githubSyncMode === "git" ? "git" : "api";
    if (pairedDevice && imported.conflictAction === "prefer-local") imported.conflictAction = "keep-newer";
    imported.conflictAction = conflictActions.includes(String(source.conflictAction)) ? source.conflictAction : DEFAULT_SETTINGS.conflictAction;
    imported.encryptionMethod = source.encryptionMethod === "openssl-aes-cbc" ? "openssl-aes-cbc" : "aes-gcm";
    imported.encryptedFolderNameLimit = validEncryptedFolderNameLimit(source.encryptedFolderNameLimit);
    imported.encryptionMethodTarget = source.encryptionMethodTarget === "openssl-aes-cbc" ? "openssl-aes-cbc" : "aes-gcm";
    imported.pcloudRegion = source.pcloudRegion === "eu" ? "eu" : "us";
    imported.noteEditIdleSeconds = isValidNoteEditIdleSeconds(source.noteEditIdleSeconds) ? source.noteEditIdleSeconds : DEFAULT_SETTINGS.noteEditIdleSeconds;
    imported.deletionConfirmationThreshold = validDeletionThreshold(source.deletionConfirmationThreshold);
    imported.syncDeleteLocation = source.syncDeleteLocation === "system" ? "system" : "obsidian";
    imported.ribbonAction = source.ribbonAction === "settings" ? "settings" : "sync";
    imported.scheduledSyncMinutes = this.validInterval(source.scheduledSyncMinutes);
    imported.backupIntervalDays = validBackupInterval(source.backupIntervalDays);
    imported.lastScheduledBackupAt = this.settings.lastScheduledBackupAt;
    imported.maxFileSizeMb = this.validMaxSize(source.maxFileSizeMb);
    imported.syncConcurrency = this.validConcurrency(source.syncConcurrency, import_obsidian4.Platform.isMobile ? 2 : 5);
    imported.baseline = {};
    imported.logText = this.settings.logText;
    imported.syncRecoveryPending = false;
    const previous = this.settings;
    this.settings = imported;
    try {
      await this.saveSettings();
    } catch (error) {
      this.settings = previous;
      throw error;
    }
    this.clearEditingRetry();
    this.networkRetry = void 0;
    this.clearNetworkRetryTimer();
    this.refreshScheduledSync();
    this.addLog(`Settings imported from ${sourceName}; sync history was reset.`);
    this.checkScheduledBackup();
  }
  addLog(message, level = "INFO") {
    const cleanMessage = message.replace(/[\r\n]+/g, " ").trim();
    const line = `[${(/* @__PURE__ */ new Date()).toLocaleString()}] [${level}] ${cleanMessage}`;
    this.settings.logText = [...this.settings.logText.split("\n").filter(Boolean), line].slice(-500).join("\n");
    if (this.logTextArea?.isConnected) {
      this.logTextArea.value = this.settings.logText;
      this.logTextArea.scrollTop = this.logTextArea.scrollHeight;
    }
    if (this.logPersistTimeout !== null) window.clearTimeout(this.logPersistTimeout);
    this.logPersistTimeout = window.setTimeout(() => {
      this.logPersistTimeout = null;
      void this.saveSettings().catch((error) => console.error("Could not persist plugin log", error));
    }, 800);
  }
  notify(message, level = "INFO", duration) {
    this.addLog(message, level);
    new import_obsidian4.Notice(message, duration);
  }
  setLogView(textarea) {
    this.logTextArea = textarea;
  }
  validInterval(value) {
    const options = [2, 5, 10, 20, 30];
    if (typeof value !== "number" || !Number.isFinite(value)) return 30;
    return options.reduce((closest, option) => Math.abs(option - value) < Math.abs(closest - value) ? option : closest, options[0]);
  }
  validMaxSize(value) {
    return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.min(102400, value)) : 0;
  }
  validConcurrency(value, fallback = 5) {
    return typeof value === "number" && Number.isFinite(value) ? Math.max(1, Math.min(20, Math.floor(value))) : fallback;
  }
  refreshScheduledSync() {
    if (this.scheduledSyncId !== null) window.clearInterval(this.scheduledSyncId);
    this.scheduledSyncId = null;
    if (this.settings.scheduledSync) {
      this.scheduledSyncId = window.setInterval(() => {
        if (!this.isSyncing) void this.syncNow();
      }, this.settings.scheduledSyncMinutes * 6e4);
    }
  }
  checkScheduledBackup() {
    const { backupIntervalDays, lastScheduledBackupAt } = this.settings;
    if (!backupIntervalDays || this.isSyncing || this.scheduledBackup || this.unloading) return;
    if (Date.now() < Math.max(this.backupRetryAt, nextBackupAt(lastScheduledBackupAt, backupIntervalDays))) return;
    this.scheduledBackup = this.runScheduledBackup().finally(() => {
      this.scheduledBackup = void 0;
    });
  }
  async runScheduledBackup() {
    try {
      const { vault } = this.app;
      const path = await createVaultBackup(vault.adapter, vault.getFiles(), "scheduled", () => this.unloading);
      this.settings.lastScheduledBackupAt = Date.now();
      await this.saveSettings();
      this.backupRetryAt = 0;
      if (this.unloading) return;
      this.addLog(`Scheduled backup saved to ${path}.`);
      this.notify("OCloudSync backup completed.");
    } catch (error) {
      if (this.unloading) return;
      this.backupRetryAt = Date.now() + BACKUP_RETRY_DELAY;
      const message = error instanceof Error ? error.message : String(error);
      this.notify(`OCloudSync backup failed: ${message}`, "ERROR");
    }
  }
  get pluginsFolder() {
    return `${this.app.vault.configDir}/plugins`;
  }
  isPluginFile(path) {
    const prefix = `${this.pluginsFolder}/`;
    if (!path.startsWith(prefix)) return false;
    const [id2, file, extra] = path.slice(prefix.length).split("/");
    return extra === void 0 && /^[a-z0-9][a-z0-9_-]*$/i.test(id2) && id2.toLowerCase() !== this.manifest.id.toLowerCase() && (file === "manifest.json" || file === "main.js" || file === "styles.css");
  }
  isExcludedPluginFile(path) {
    if (!this.isPluginFile(path)) return false;
    const id2 = path.slice(this.pluginsFolder.length + 1).split("/")[0].toLowerCase();
    return parsePluginIds(this.settings.excludedPluginIds ?? "").has(id2);
  }
  async getPluginFolders() {
    const { adapter } = this.app.vault;
    if (!await adapter.exists(this.pluginsFolder)) return [];
    const { folders } = await adapter.list(this.pluginsFolder);
    return folders.filter((folder) => this.isPluginFile(`${folder}/manifest.json`));
  }
  async listInstalledPlugins() {
    const { adapter } = this.app.vault;
    const plugins = [];
    for (const folder of await this.getPluginFolders()) {
      const id2 = folder.slice(this.pluginsFolder.length + 1);
      let name = id2;
      try {
        const manifest = JSON.parse(await adapter.read(`${folder}/manifest.json`));
        if (typeof manifest.name === "string" && manifest.name.trim()) name = manifest.name.trim();
      } catch {
      }
      plugins.push({ id: id2, name });
    }
    return plugins.sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  }
  async getPluginFiles() {
    if (!this.settings.syncPlugins) return [];
    const { adapter } = this.app.vault;
    const folders = await this.getPluginFolders();
    const files = [];
    for (const folder of folders) {
      for (const filename of ["manifest.json", "main.js", "styles.css"]) {
        const path = `${folder}/${filename}`;
        if (!this.isPluginFile(path) || this.isExcludedPluginFile(path)) continue;
        const stat = await adapter.stat(path);
        if (stat?.type === "file" && this.shouldSync(path, stat.size)) {
          files.push({ path, size: stat.size, mtime: stat.mtime, isFolder: false });
        }
      }
    }
    return files;
  }
  async createPluginFolders(path) {
    const { adapter } = this.app.vault;
    const parent = path.slice(0, path.lastIndexOf("/"));
    for (const folder of [this.app.vault.configDir, this.pluginsFolder, parent]) {
      if (await adapter.exists(folder)) continue;
      try {
        await adapter.mkdir(folder);
      } catch (error) {
        if ((await adapter.stat(folder))?.type !== "folder") throw error;
      }
    }
  }
  shouldSync(path, size2) {
    if (isBackupPath(path) || pathHasOverlongSegment(path)) return false;
    if (path.startsWith(".trash/") || path === ".trash") return false;
    const configDir = this.app.vault.configDir;
    if (path === this.pluginsFolder || path.startsWith(`${this.pluginsFolder}/`)) {
      if (!this.settings.syncPlugins || !this.isPluginFile(path) || this.isExcludedPluginFile(path)) return false;
    } else {
      if (path === `${configDir}/bookmarks.json`) return this.settings.syncBookmarks;
      if (path.startsWith(`${configDir}/`) || path === configDir) return this.settings.syncConfigFolder;
      if (path.split("/").some((part) => part.startsWith("."))) return false;
    }
    if (!this.settings.includeUnderscorePaths && path.split("/").some((part) => part.startsWith("_"))) return false;
    const limit = this.settings.maxFileSizeMb * 1024 * 1024;
    const encryptionOverhead = this.settings.encryptionPassword ? 48 : 0;
    if (limit > 0 && size2 > limit + encryptionOverhead) return false;
    for (const raw of this.settings.ignorePatterns.split(/\r?\n/)) {
      const pattern = raw.trim();
      if (!pattern) continue;
      try {
        if (new RegExp(pattern).test(path)) return false;
      } catch (error) {
        console.warn(`Ignoring invalid sync exclusion pattern: ${pattern}`, error);
      }
    }
    return true;
  }
  async setAutoSync(enabled) {
    this.settings.autoSync = enabled;
    if (!enabled) {
      this.syncPending = false;
      if (this.syncDebounceId !== null) {
        window.clearTimeout(this.syncDebounceId);
        this.syncDebounceId = null;
      }
    }
    await this.saveSettings();
  }
  onVaultChange(path, force = false, savedNote = false) {
    if (isBackupPath(path) || this.applyingSyncPaths.has(path)) return;
    const queuedSave = savedNote && (this.notesAwaitingSave.delete(path) || this.isSyncing);
    if (queuedSave) this.queuedNoteUploads.add(path);
    if (this.isSyncing) {
      this.editedDuringSync.add(path);
      this.syncPending = true;
      return;
    }
    this.scheduleSync(this.editedDuringSync.delete(path) || queuedSave || force);
  }
  async applySyncChange(path, operation) {
    this.applyingSyncPaths.add(path);
    try {
      await operation();
    } finally {
      this.applyingSyncPaths.delete(path);
      this.applyingMarkdown.delete(path);
    }
  }
  scheduleSync(force = false) {
    if (!this.settings.autoSync && !force) {
      return;
    }
    if (this.isSyncing) {
      this.syncPending = true;
      return;
    }
    if (this.syncDebounceId !== null) {
      window.clearTimeout(this.syncDebounceId);
    }
    this.syncDebounceId = window.setTimeout(() => {
      this.syncDebounceId = null;
      void this.syncNow(false, false, true);
    }, 250);
  }
  async getLocalFiles() {
    const indexed = this.app.vault.getFiles().filter((file) => !this.isPluginFile(file.path) && this.shouldSync(file.path, file.stat.size)).map((file) => ({
      path: file.path,
      mtime: file.stat.mtime,
      size: file.stat.size,
      isFolder: false
    }));
    return [...indexed, ...await this.getPluginFiles()];
  }
  async readLocal(path) {
    if (this.isPluginFile(path)) return this.app.vault.adapter.readBinary(path);
    const file = this.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof import_obsidian4.TFile)) {
      throw new Error(`Local file disappeared during sync: ${path}`);
    }
    return this.app.vault.readBinary(file);
  }
  async writeLocal(path, data, checkUnedited) {
    if (path.startsWith("/") || path.split("/").some((segment) => segment === "." || segment === "..") || !this.shouldSync(path, data.byteLength)) {
      throw new Error(`Refusing to write an unsafe vault path: ${path}`);
    }
    const existing = this.app.vault.getAbstractFileByPath(path);
    if (existing instanceof import_obsidian4.TFile) {
      checkUnedited();
      if (existing.extension === "md") {
        const content = new TextDecoder("utf-8", { fatal: true }).decode(data);
        await this.app.vault.process(existing, (current) => {
          checkUnedited();
          const unsaved = this.app.workspace.getLeavesOfType("markdown").some(({ view }) => view instanceof import_obsidian4.MarkdownView && view.file === existing && view.getMode() === "source" && view.editor.getValue().replace(/\r\n/g, "\n") !== current.replace(/\r\n/g, "\n"));
          if (unsaved) {
            this.notesAwaitingSave.add(path);
            this.editedDuringSync.add(path);
            throw new LocalEditDuringSync(path);
          }
          this.applyingMarkdown.set(path, content);
          return content;
        });
      } else {
        await this.app.vault.modifyBinary(existing, data);
      }
    } else if (existing) {
      throw new Error(`A folder already exists at the remote file path: ${path}`);
    } else {
      const segments = path.split("/");
      let folderPath = "";
      for (const segment of segments.slice(0, -1)) {
        folderPath = folderPath ? `${folderPath}/${segment}` : segment;
        if (!this.app.vault.getAbstractFileByPath(folderPath)) {
          await this.app.vault.createFolder(folderPath);
        }
      }
      checkUnedited();
      await this.app.vault.createBinary(path, data);
    }
  }
  async getStorageUsage() {
    const localBytes = this.app.vault.getFiles().reduce((total, file) => total + file.stat.size, 0);
    if (networkIsOffline()) return { localBytes, status: "Cloud storage information is unavailable offline." };
    if (this.isSyncing || this.encryptionConversionInProgress) {
      return { localBytes, status: "Refresh after the current cloud operation." };
    }
    const { provider, remoteFolder } = this.settings;
    const pending = this.storageUsageRequest;
    if (pending) {
      if (pending.provider !== provider || pending.folder !== remoteFolder) {
        await pending.task;
        return this.getStorageUsage();
      }
      return { localBytes, ...await pending.task };
    }
    const task = this.readRemoteStorageUsage().finally(() => {
      this.storageUsageRequest = void 0;
    });
    this.storageUsageRequest = { provider, folder: remoteFolder, task };
    return { localBytes, ...await task };
  }
  async readRemoteStorageUsage() {
    const settings = this.settings;
    let provider;
    try {
      provider = createProvider(settings);
    } catch {
      return { status: "Connect a cloud provider to check storage." };
    }
    const refreshTokens = [settings.boxRefreshToken, settings.oneDriveRefreshToken];
    if (!provider.storageQuota) return { status: "Quota API unavailable" };
    let quota;
    let status;
    try {
      quota = await provider.storageQuota();
      if (quota.remaining === void 0) status = "Quota not reported";
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      const httpStatus = message.match(/\(HTTP (\d{3})\)/)?.[1];
      if (settings.provider === "dropbox" && message.startsWith("Dropbox requires ")) {
        status = "Enable account_info.read and reconnect Dropbox";
      } else if (settings.provider === "onedrive" && !settings.oneDriveFullAccess && httpStatus === "403") {
        status = "OneDrive app-folder access cannot read drive quota";
      } else {
        status = httpStatus ? `Quota request failed (HTTP ${httpStatus})` : "Quota request failed";
      }
    }
    if (settings === this.settings && (refreshTokens[0] !== settings.boxRefreshToken || refreshTokens[1] !== settings.oneDriveRefreshToken)) {
      await this.saveSettings().catch((error) => console.error("Could not save refreshed cloud credentials", error));
    }
    return { quota, status };
  }
  get editingDelay() {
    const idleMs = this.settings.noteEditIdleSeconds * 1e3;
    return this.lastNoteEditAt === void 0 ? 0 : Math.max(0, idleMs - (Date.now() - this.lastNoteEditAt));
  }
  async setNoteEditIdleSeconds(seconds) {
    if (!isValidNoteEditIdleSeconds(seconds)) return;
    this.settings.noteEditIdleSeconds = seconds;
    await this.saveSettings();
    this.scheduleEditingRetry();
  }
  clearEditingRetry() {
    if (this.editingRetryTimer !== null) window.clearTimeout(this.editingRetryTimer);
    this.editingRetryTimer = null;
    this.editingRetry = void 0;
  }
  scheduleEditingRetry() {
    const retry = this.editingRetry;
    if (!retry || this.isSyncing || this.unloading || this.encryptionConversionInProgress) return;
    if (this.editingRetryTimer !== null) window.clearTimeout(this.editingRetryTimer);
    this.editingRetryTimer = window.setTimeout(() => {
      this.editingRetryTimer = null;
      if (this.editingRetry === retry) void this.syncNow(retry.manual, retry.resumingNetworkRetry, retry.quiet);
    }, this.editingDelay);
  }
  queueUntilEditingStops(manual, resumingNetworkRetry, quiet) {
    const existing = this.editingRetry;
    this.editingRetry = {
      manual: manual || !!existing?.manual,
      resumingNetworkRetry: resumingNetworkRetry || !!existing?.resumingNetworkRetry,
      quiet
    };
    this.updateSyncToggleButton();
    this.scheduleEditingRetry();
    if (manual && !existing?.manual && !resumingNetworkRetry) this.notify("Sync will start after you pause editing.");
  }
  clearNetworkRetryTimer() {
    if (this.networkRetryTimer === null) return;
    window.clearTimeout(this.networkRetryTimer);
    this.networkRetryTimer = null;
  }
  scheduleNetworkRetry(reconnected = false) {
    const retry = this.networkRetry;
    if (!retry || this.isSyncing || this.unloading || this.encryptionConversionInProgress || networkIsOffline()) return;
    this.clearNetworkRetryTimer();
    const delay = reconnected ? 250 : Math.min(3e5, 2e3 * 2 ** Math.min(retry.failures - 1, 8));
    this.networkRetryTimer = window.setTimeout(() => {
      this.networkRetryTimer = null;
      if (this.networkRetry === retry && !networkIsOffline()) void this.syncNow(retry.manual, true, retry.quiet);
    }, delay);
  }
  async syncNow(manual = false, resumingNetworkRetry = false, quiet = false) {
    if (this.unloading || this.networkRetry && !resumingNetworkRetry) return;
    if (this.encryptionConversionInProgress) {
      if (manual) this.notify("Finish the cloud encryption conversion before syncing.", "WARN");
      return;
    }
    if (this.isSyncing) {
      this.notify("A cloud sync is already running.", "WARN");
      return;
    }
    manual || (manual = this.editingRetry?.manual === true);
    quiet = !manual && (quiet || this.editingRetry?.quiet === true);
    if (this.editingDelay > 0) {
      this.queueUntilEditingStops(manual, resumingNetworkRetry, quiet);
      return;
    }
    this.clearEditingRetry();
    this.cancelSyncRequested = false;
    if (this.syncDebounceId !== null) {
      window.clearTimeout(this.syncDebounceId);
      this.syncDebounceId = null;
    }
    this.editedDuringSync.clear();
    this.isSyncing = true;
    this.updateSyncToggleButton();
    this.settings.syncRecoveryPending = true;
    let completed = false;
    let waitingForNetwork = false;
    try {
      if (networkIsOffline()) throw new ProviderSyncError(new Error("Network error: offline."));
      await this.scheduledBackup;
      await this.storageUsageRequest?.task;
      if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
      await this.saveSettings();
      if (this.editingDelay > 0) {
        this.queueUntilEditingStops(manual, resumingNetworkRetry, quiet);
        return;
      }
      const started = `Cloud sync started${manual ? " (manual)" : " (automatic)"}.`;
      if (quiet || resumingNetworkRetry) this.addLog(started);
      else this.notify(started);
      const { result, switched } = await this.syncWithAvailableProvider(manual);
      if (switched) {
        this.settingsTab?.refreshProviderSettings();
        this.notify(`Switched cloud provider to ${this.settings.provider}.`);
      }
      const conflictSummary = result.conflicts.length ? `; conflicts left untouched: ${result.conflicts.join(", ")}` : "";
      const summary = `Cloud sync complete: ${result.uploaded} uploaded, ${result.downloaded} downloaded${conflictSummary}`;
      if (quiet) this.addLog(summary);
      else this.notify(summary);
      completed = true;
    } catch (error) {
      if (!this.cancelSyncRequested && error instanceof ProviderSyncError && error.transient) {
        const firstTry = !this.networkRetry;
        this.networkRetry = { manual, quiet, failures: (this.networkRetry?.failures ?? 0) + 1 };
        waitingForNetwork = true;
        this.syncPending = false;
        const message2 = networkIsOffline() ? "Sync queued. It will resume when the device reconnects." : "Cloud connection temporarily unavailable. Sync will retry automatically.";
        this.addLog(`Network detail: ${error.message}`, "WARN");
        if (firstTry) this.notify(message2, "WARN");
        return;
      }
      console.error("OCloudSync failed", error);
      const message = error instanceof Error ? error.message : String(error);
      if (message === "SYNC_CANCELLED") {
        this.settings.syncRecoveryPending = false;
        this.notify("Sync paused. Run Sync now to continue.", "WARN");
      } else if (error instanceof ProviderSyncError && error.storageFull) {
        this.syncPending = false;
        this.notify(message, "WARN", 1e4);
      } else if (message === "SYNC_DELETION_DECLINED") {
        this.settings.syncRecoveryPending = false;
        this.syncPending = false;
        this.notify("Sync cancelled. No planned deletions were applied.", "WARN");
      } else if (message === "SYNC_PROTECTED") {
        this.settings.syncRecoveryPending = false;
        this.notify("Sync stopped because it would change many files. Start it manually and confirm to continue.", "WARN");
      } else if (message === "SYNC_INCOMPLETE_REMOTE") {
        this.settings.syncRecoveryPending = false;
        this.notify("Cloud sync is incomplete on another device. Complete sync there before syncing here.", "WARN");
      } else {
        this.notify(`Cloud sync failed: ${message}`, "ERROR");
      }
    } finally {
      try {
        if (completed) this.settings.syncRecoveryPending = false;
        await this.saveSettings();
      } catch (error) {
        console.error("Could not save OCloudSync settings", error);
      }
      this.isSyncing = false;
      if (waitingForNetwork) this.scheduleNetworkRetry();
      else if (!this.editingRetry) {
        this.networkRetry = void 0;
        this.clearNetworkRetryTimer();
      }
      this.scheduleEditingRetry();
      this.closeGitCacheOnUnload();
      this.updateSyncToggleButton();
      void this.settingsTab?.refreshStorageUsage?.();
      this.checkScheduledBackup();
      if (this.syncPending && !waitingForNetwork && !this.unloading && !this.cancelSyncRequested) {
        this.syncPending = false;
        this.scheduleSync(true);
      } else {
        this.syncPending = false;
      }
    }
  }
  closeGitCacheOnUnload() {
    if (this.unloading && !this.isSyncing && !this.isChangingEncryption) {
      void this.githubGitCache.close().catch((error) => console.error("Could not remove the temporary OCloudSync Git repository", error));
    }
  }
  createSyncProvider(kind) {
    if (kind === "github" && this.settings.githubSyncMode === "git") {
      return import_obsidian4.Platform.isMobile ? new GitHubMobileGitProvider(this.settings) : new GitHubGitProvider(this.settings, this.githubGitCache);
    }
    return createProvider(this.settings, kind);
  }
  async syncWithAvailableProvider(manual) {
    const { provider: selected, baseline: savedBaseline, remoteFolder } = this.settings;
    const sameDestination = () => this.settings.provider === selected && this.settings.remoteFolder === remoteFolder && this.settings.baseline === savedBaseline;
    if (this.settings.distributeFiles || this.settings.distributionMembers) {
      const members = this.settings.distributionMembers.split(",").filter(Boolean);
      const providers = /* @__PURE__ */ new Map();
      for (const kind of PROVIDER_KINDS) {
        if (!this.settings.distributeFiles && !members.includes(kind) && kind !== selected) continue;
        try {
          providers.set(kind, createProvider(this.settings, kind));
        } catch (error) {
          if (kind === selected || members.includes(kind)) throw error;
        }
      }
      if (members.some((kind) => ![...providers.keys()].some((key) => key === kind))) {
        throw new Error("Reconnect all distributed providers before syncing.");
      }
      if (this.settings.distributeFiles && providers.size < 2) throw new Error("Connect at least two providers for distributed sync.");
      const password = this.settings.encryptionPassword;
      const group = new DistributedProvider(selected, providers, this.settings.distributeFiles, async (file) => {
        if (!remoteFolder.split("/").some((part) => part.trim() && part !== ".")) return false;
        const path = password ? await decryptPath(file.path, password) : file.path;
        return this.shouldSync(path, file.size);
      });
      this.settings.distributionMembers = [...providers.keys()].join(",");
      await this.saveSettings();
      this.addLog(`Cloud distribution: ${this.settings.distributionMembers}. Primary: ${selected}.`);
      const baseline = { ...savedBaseline };
      const result = await this.syncProvider(trackProviderErrors(group), baseline, manual, group);
      if (sameDestination()) {
        this.settings.baseline = baseline;
        if (!this.settings.distributeFiles) this.settings.distributionMembers = "";
      }
      return { result, switched: false };
    }
    const candidates = [selected, ...PROVIDER_KINDS.filter((kind) => kind !== selected)];
    let lastFailure;
    let transientFailure;
    let fullProvider;
    for (const kind of candidates) {
      if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
      const switched = kind !== selected;
      if (switched && (!this.settings.autoProviderFailover || !sameDestination())) break;
      let provider;
      try {
        provider = trackProviderErrors(this.createSyncProvider(kind));
      } catch (error) {
        if (switched) continue;
        lastFailure = new ProviderSyncError(error);
        this.addLog(`Cloud provider ${kind} could not start: ${lastFailure.message}`, "WARN");
        continue;
      }
      if (switched) this.addLog(`Trying fallback cloud provider ${kind}.`, "WARN");
      const baseline = switched ? {} : { ...savedBaseline };
      try {
        const result = await this.syncProvider(provider, baseline, manual);
        if (sameDestination()) {
          this.settings.provider = kind;
          this.settings.baseline = baseline;
          if (switched) this.addLog(`Switched cloud provider from ${selected} to ${kind}.`);
          return { result, switched };
        }
        return { result, switched: false };
      } catch (error) {
        if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
        if (!(error instanceof ProviderSyncError)) throw error;
        lastFailure = error;
        if (networkIsOffline() && error.transient) throw error;
        if (error.transient) transientFailure ?? (transientFailure = error);
        if (error.storageFull) fullProvider ?? (fullProvider = { kind, error });
        this.addLog(`Cloud provider ${kind} failed: ${error.message}`, "WARN");
      }
    }
    if (transientFailure) throw transientFailure;
    if (fullProvider) {
      fullProvider.error.message = `${fullProvider.kind}: ${fullProvider.error.message}`;
      throw fullProvider.error;
    }
    throw lastFailure ?? new Error("No cloud provider available.");
  }
  async syncProvider(provider, baseline, manual, group) {
    const { encryptionPassword: password, encryptionMethod: method, encryptedFolderNameLimit: folderLimit } = this.settings;
    const originalBaseline = this.settings.baseline;
    const folderTooLong = (path) => !!password && vaultFolderExceedsEncryptionLimit(path, method, folderLimit);
    const getEligibleLocalFiles = async () => (await this.getLocalFiles()).filter((file) => !folderTooLong(file.path));
    const queuedUploads = new Set(this.queuedNoteUploads);
    const deferred = (path) => this.editedDuringSync.has(path) || this.notesAwaitingSave.has(path);
    const existingRemotePaths = /* @__PURE__ */ new Map();
    let remoteChanged = false;
    const remotePath = (path) => password ? encryptPath(path, password, method) : Promise.resolve(path);
    const listRemote = async () => {
      const files = await provider.list();
      const mapped = await Promise.all(files.map(async (file) => {
        const path = password ? await decryptPath(file.path, password) : file.path;
        existingRemotePaths.set(path, file.path);
        return { ...file, path };
      }));
      return mapped;
    };
    const readRemoteData = async (path) => {
      const remoteData = await provider.read(existingRemotePaths.get(path) ?? await remotePath(path));
      return password ? decryptFile(remoteData, password) : remoteData;
    };
    const writeRemoteData = async (path, data, mtime) => {
      const oldPath = existingRemotePaths.get(path);
      const encryptedPath = await remotePath(path);
      const content = password ? await encryptFileWithMethod(data, password, method) : data;
      if (deferred(path)) throw new LocalEditDuringSync(path);
      await provider.write(encryptedPath, content, mtime);
      if (password && oldPath && oldPath !== encryptedPath) await provider.delete(oldPath);
      existingRemotePaths.set(path, encryptedPath);
      remoteChanged = true;
    };
    const deleteRemoteData = async (path) => {
      await provider.delete(existingRemotePaths.get(path) ?? await remotePath(path));
      remoteChanged = true;
    };
    const localFiles = await getEligibleLocalFiles();
    const allRemoteFiles = await listRemote();
    if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
    const allPaths = /* @__PURE__ */ new Set([
      ...this.app.vault.getFiles().map((file) => file.path),
      ...allRemoteFiles.map((file) => file.path)
    ]);
    const overlongPaths = [...allPaths].filter(pathHasOverlongSegment);
    if (overlongPaths.length > 0) {
      this.notify(`Skipped ${overlongPaths.length} file(s): a file or folder name exceeds ${MAX_PATH_SEGMENT_BYTES} UTF-8 bytes.`);
    }
    const skippedFolderPaths = [...allPaths].filter(folderTooLong);
    if (skippedFolderPaths.length > 0) {
      const message = `Skipped ${skippedFolderPaths.length} file(s): an encrypted folder name would exceed ${folderLimit} characters.`;
      this.notify(message, "WARN");
    }
    const syncStatePath = ".ocs-system/sync-state.json";
    const syncStateRemotePath = existingRemotePaths.get(syncStatePath) ?? await remotePath(syncStatePath);
    group?.pin(syncStateRemotePath);
    let interruptedRemoteSync = false;
    const existingSyncState = allRemoteFiles.find((file) => file.path === syncStatePath);
    if (existingSyncState) {
      try {
        const encoded = await provider.read(existingRemotePaths.get(syncStatePath) ?? syncStateRemotePath);
        const plain = password ? await decryptFile(encoded, password) : encoded;
        const state = JSON.parse(new TextDecoder().decode(plain));
        if (state.distribution && (!group || state.distribution.split(",").some((kind) => !this.settings.distributionMembers.split(",").includes(kind)))) {
          throw new ProviderSyncError(new Error("Connect all distributed providers and enable file distribution on this device."));
        }
        interruptedRemoteSync = state.status === "in-progress";
        if (interruptedRemoteSync && state.deviceId !== this.settings.deviceId) {
          throw new Error("SYNC_INCOMPLETE_REMOTE");
        }
      } catch (error) {
        if (error instanceof ProviderSyncError || error instanceof Error && error.message === "SYNC_INCOMPLETE_REMOTE") throw error;
        throw new Error("Cannot verify the cloud sync state. Resolve .ocs-system/sync-state.json before syncing.");
      }
    }
    const writeSyncState = async (status) => {
      const data = toArrayBuffer4(new TextEncoder().encode(JSON.stringify({
        status,
        deviceId: this.settings.deviceId,
        distribution: group && (this.settings.distributeFiles || status === "in-progress") ? this.settings.distributionMembers : void 0,
        updatedAt: Date.now()
      })));
      await provider.write(syncStateRemotePath, password ? await encryptFileWithMethod(data, password, method) : data, Date.now());
    };
    const eligibleRemote = (file) => !folderTooLong(file.path) && this.shouldSync(file.path, file.size);
    const remoteFiles = allRemoteFiles.filter(eligibleRemote);
    this.addLog(`Found ${localFiles.length} local and ${remoteFiles.length} remote files to compare.`);
    const localByPath = new Map(localFiles.map((file) => [file.path, file]));
    const checkUnedited = (path) => {
      const expected = localByPath.get(path);
      const current = this.app.vault.getAbstractFileByPath(path);
      if (deferred(path) || expected && (!(current instanceof import_obsidian4.TFile) || !sameSignature(expected, current.stat)) || !expected && current instanceof import_obsidian4.TFile) {
        if (!deferred(path)) this.syncPending = true;
        this.editedDuringSync.add(path);
        throw new LocalEditDuringSync(path);
      }
    };
    const checkPluginUnedited = async (path) => {
      const current = await this.app.vault.adapter.stat(path);
      const expected = localByPath.get(path);
      if (this.isExcludedPluginFile(path) || deferred(path) || (current ? current.type !== "file" || !expected || !sameSignature(expected, current) : !!expected)) {
        this.editedDuringSync.add(path);
        this.syncPending = true;
        throw new LocalEditDuringSync(path);
      }
    };
    const readUnedited = async (path) => {
      if (this.isPluginFile(path)) await checkPluginUnedited(path);
      if (deferred(path)) throw new LocalEditDuringSync(path);
      const bytes = await this.readLocal(path);
      if (deferred(path)) throw new LocalEditDuringSync(path);
      return bytes;
    };
    const writeUnedited = (path, data) => this.applySyncChange(path, async () => {
      if (!this.isPluginFile(path)) {
        await this.writeLocal(path, data, () => checkUnedited(path));
        return;
      }
      if (!this.shouldSync(path, data.byteLength)) throw new Error(`Refusing to write an excluded plugin file: ${path}`);
      await this.createPluginFolders(path);
      await checkPluginUnedited(path);
      await this.app.vault.adapter.writeBinary(path, data);
    });
    const remoteByPath = new Map(remoteFiles.map((file) => [file.path, file]));
    const excludedFromBaseline = (path) => folderTooLong(path) || this.isExcludedPluginFile(path);
    const knownPaths = Object.keys(baseline).filter((path) => !excludedFromBaseline(path));
    const changedKnownPaths = knownPaths.filter((path) => {
      const previous = baseline[path];
      const local = localByPath.get(path);
      const remote = remoteByPath.get(path);
      if (!local && !remote) return false;
      if (!local || !remote) return true;
      return !sameSignature(local, previous.local) || !sameSignature(remote, previous.remote);
    });
    const changedKnownFiles = changedKnownPaths.length;
    const largeKnownChange = knownPaths.length > 0 && changedKnownFiles * 2 >= knownPaths.length;
    const otherChanges = changedKnownPaths.filter((path) => !deferred(path) && !(queuedUploads.has(path) && localByPath.has(path))).length;
    const needsMassChangeConfirmation = otherChanges > 0 && otherChanges * 2 >= knownPaths.length;
    const { syncDeletions, confirmMassDeletions, deletionConfirmationThreshold } = this.settings;
    const localDeletions = localFiles.filter((file) => !deferred(file.path) && !queuedUploads.has(file.path) && !remoteByPath.has(file.path) && shouldPropagateDeletion(file, baseline[file.path]?.local, syncDeletions)).length;
    const remoteDeletions = new Set(remoteFiles.filter((file) => !deferred(file.path) && !localByPath.has(file.path) && shouldPropagateDeletion(file, baseline[file.path]?.remote, syncDeletions)).map((file) => file.path));
    const deletions = localDeletions + remoteDeletions.size;
    const exceedsDeletionLimit = confirmMassDeletions && deletions > deletionConfirmationThreshold;
    if (exceedsDeletionLimit || needsMassChangeConfirmation) {
      if (!manual && !exceedsDeletionLimit) throw new Error("SYNC_PROTECTED");
      if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
      const warnings = [];
      if (exceedsDeletionLimit) {
        const fileCount = deletions === 1 ? "1 file" : `${deletions} files`;
        warnings.push(`This sync will delete ${fileCount} (${localDeletions} on this device and ${remoteDeletions.size} in the cloud), exceeding your limit of ${deletionConfirmationThreshold}.`);
      }
      if (needsMassChangeConfirmation) {
        warnings.push(`This sync may change or remove ${otherChanges} of ${knownPaths.length} previously synced files.`);
      }
      const confirmed = await new Promise((resolve) => {
        this.syncConfirmation = new ConfirmModal(
          this,
          warnings.join(" "),
          () => resolve(true),
          () => resolve(false),
          exceedsDeletionLimit ? "Confirm deletions" : "Continue"
        );
        this.syncConfirmation.open();
      });
      this.syncConfirmation = void 0;
      if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
      if (!confirmed) throw new Error(exceedsDeletionLimit ? "SYNC_DELETION_DECLINED" : "SYNC_PROTECTED");
    }
    if (this.settings.backupBeforeLargeSync) {
      let affectedFiles = changedKnownFiles;
      const remoteAtRisk = [];
      for (const file of localFiles) {
        if (!baseline[file.path]) affectedFiles++;
      }
      for (const file of remoteFiles) {
        const previous = baseline[file.path];
        const local = localByPath.get(file.path);
        if (!previous && !local) affectedFiles++;
        if (remoteDeletions.has(file.path)) {
          remoteAtRisk.push(file);
        } else if (local && (!previous || !sameSignature(file, previous.remote) || !sameSignature(local, previous.local))) {
          remoteAtRisk.push(file);
        }
      }
      if (largeKnownChange || affectedFiles >= LARGE_SYNC_FILE_COUNT || deletions >= LARGE_SYNC_DELETION_COUNT) {
        try {
          const { vault } = this.app;
          const localBackupFiles = new Map(vault.getFiles().map((file) => [file.path, { path: file.path }]));
          for (const file of localFiles.filter((file2) => this.isPluginFile(file2.path))) {
            localBackupFiles.set(file.path, file);
          }
          const path = await createVaultBackup(
            vault.adapter,
            [...localBackupFiles.values()],
            "before-sync",
            () => this.cancelSyncRequested,
            remoteAtRisk,
            readRemoteData
          );
          this.addLog(`Pre-sync backup saved to ${path}.`);
          this.notify("OCloudSync saved a backup before syncing.");
        } catch (error) {
          if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
          if (error instanceof ProviderSyncError && error.transient) throw error;
          const message = error instanceof Error ? error.message : String(error);
          throw new Error(`Sync stopped because the pre-sync backup failed: ${message}`);
        }
      }
    }
    if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
    if (this.settings.conflictAction === "prefer-local") {
      const primaryPath = ".ocs-system/primary-device.json";
      const markerExists = allRemoteFiles.some((file) => file.path === primaryPath);
      let primary;
      if (markerExists) {
        try {
          const remoteData = await provider.read(existingRemotePaths.get(primaryPath) ?? await remotePath(primaryPath));
          const markerData = password ? await decryptFile(remoteData, password) : remoteData;
          primary = JSON.parse(new TextDecoder().decode(markerData));
        } catch (error) {
          if (error instanceof ProviderSyncError) throw error;
          throw new Error("Cannot verify the primary device marker. Resolve the cloud marker before using Prefer this device.");
        }
        if (primary.deviceId !== this.settings.deviceId) {
          throw new Error("Another device is already designated as primary. Only that device may use Prefer this device.");
        }
      } else {
        const marker = new TextEncoder().encode(JSON.stringify({ deviceId: this.settings.deviceId, claimedAt: Date.now() }));
        const markerBuffer = toArrayBuffer4(marker);
        const encryptedMarker = password ? await encryptFileWithMethod(markerBuffer, password, method) : markerBuffer;
        const primaryRemotePath = await remotePath(primaryPath);
        await provider.write(primaryRemotePath, encryptedMarker, Date.now());
        remoteChanged = true;
        const verificationData = await provider.read(primaryRemotePath);
        const plainVerification = password ? await decryptFile(verificationData, password) : verificationData;
        primary = JSON.parse(new TextDecoder().decode(plainVerification));
        if (primary.deviceId !== this.settings.deviceId) {
          throw new Error("Another device claimed primary status at the same time. This device is not primary.");
        }
      }
    }
    if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
    if (!provider.commit || group) await writeSyncState("in-progress");
    const crdtPrefix = async (path) => {
      const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(path)));
      let binary = "";
      for (const byte of digest) binary += String.fromCharCode(byte);
      const hash = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
      return `.my-cloud-sync-crdt/${hash}/`;
    };
    const crdtManagedPaths = /* @__PURE__ */ new Set();
    for (const remote of remoteFiles) {
      const path = remote.path;
      if (this.settings.conflictAction !== "crdt" || !path.toLowerCase().endsWith(".md") || !localByPath.has(path)) continue;
      if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
      if (deferred(path)) continue;
      try {
        const prefix = await crdtPrefix(path);
        let stateFiles = allRemoteFiles.filter((file) => file.path.startsWith(prefix));
        const localText = new TextDecoder("utf-8", { fatal: true }).decode(await readUnedited(path));
        if (!stateFiles.length) {
          const remoteText2 = new TextDecoder("utf-8", { fatal: true }).decode(await readRemoteData(path));
          const seedPath = `${prefix}${crypto.randomUUID()}.yjs`;
          await writeRemoteData(seedPath, createCrdtSeed(remoteText2), Date.now());
          existingRemotePaths.set(seedPath, await remotePath(seedPath));
          stateFiles = [{ path: seedPath, size: 0, mtime: Date.now(), isFolder: false }];
        }
        const updates = await Promise.all(stateFiles.map(async (stateFile) => {
          const encryptedUpdate = await provider.read(existingRemotePaths.get(stateFile.path) ?? await remotePath(stateFile.path));
          return password ? decryptFile(encryptedUpdate, password) : encryptedUpdate;
        }));
        const merged = mergeCrdtText(updates, localText);
        checkUnedited(path);
        if (merged.update.byteLength > 2) {
          const updatePath = `${prefix}${crypto.randomUUID()}.yjs`;
          await writeRemoteData(updatePath, merged.update, Date.now());
        }
        const mergedBytes = new TextEncoder().encode(merged.text);
        const mergedBuffer = toArrayBuffer4(mergedBytes);
        if (merged.text !== localText) await writeUnedited(path, mergedBuffer);
        const remoteText = new TextDecoder("utf-8", { fatal: true }).decode(await readRemoteData(path));
        if (merged.text !== remoteText) await writeRemoteData(path, mergedBuffer, Date.now());
        crdtManagedPaths.add(path);
      } catch (error) {
        if (!(error instanceof LocalEditDuringSync)) throw error;
      }
    }
    const excludedBaseline = Object.entries(baseline).filter(([path]) => excludedFromBaseline(path));
    const result = await synchronize(
      localFiles.filter((file) => !crdtManagedPaths.has(file.path)),
      remoteFiles.filter((file) => !crdtManagedPaths.has(file.path)),
      baseline,
      readRemoteData,
      readUnedited,
      writeRemoteData,
      writeUnedited,
      async () => ({
        localFiles: await getEligibleLocalFiles(),
        remoteFiles: (await listRemote()).filter(eligibleRemote)
      }),
      this.settings.conflictAction,
      async (path) => {
        if (this.isPluginFile(path)) await checkPluginUnedited(path);
        else checkUnedited(path);
        await deleteRemoteData(path);
      },
      async (path) => {
        if (this.isPluginFile(path)) {
          await this.applySyncChange(path, async () => {
            await checkPluginUnedited(path);
            const { adapter } = this.app.vault;
            if (this.settings.syncDeleteLocation === "system" && await adapter.trashSystem(path)) return;
            await adapter.trashLocal(path);
          });
          return;
        }
        const file = this.app.vault.getAbstractFileByPath(path);
        if (!(file instanceof import_obsidian4.TFile)) return;
        checkUnedited(path);
        await this.applySyncChange(path, () => this.app.fileManager.trashFile(file));
      },
      syncDeletions,
      () => this.cancelSyncRequested,
      import_obsidian4.Platform.isMobile ? Math.min(this.settings.syncConcurrency, 3) : this.settings.syncConcurrency,
      deferred,
      (path) => queuedUploads.has(path),
      (path) => !this.isPluginFile(path)
    );
    if (this.settings.conflictAction === "crdt") {
      const refreshedRemote = await listRemote();
      const refreshedRemoteFiles = refreshedRemote.filter(eligibleRemote);
      const refreshedLocalFiles = await getEligibleLocalFiles();
      const refreshedLocalByPath = new Map(refreshedLocalFiles.map((file) => [file.path, file]));
      for (const remote of refreshedRemoteFiles) {
        const path = remote.path;
        if (deferred(path) || !path.toLowerCase().endsWith(".md") || !refreshedLocalByPath.has(path)) continue;
        const prefix = await crdtPrefix(path);
        if (refreshedRemote.some((file) => file.path.startsWith(prefix))) continue;
        if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
        const localData = await this.readLocal(path);
        const remoteData = await readRemoteData(path);
        if (deferred(path)) continue;
        const localBytes = new Uint8Array(localData);
        const remoteBytes = new Uint8Array(remoteData);
        if (localBytes.length !== remoteBytes.length || !localBytes.every((byte, index) => byte === remoteBytes[index])) continue;
        const text2 = new TextDecoder("utf-8", { fatal: true }).decode(localData);
        await writeRemoteData(`${prefix}${crypto.randomUUID()}.yjs`, createCrdtSeed(text2), Date.now());
      }
    }
    if (group) {
      const moved = await group.rebalance(() => {
        if (this.cancelSyncRequested || this.settings.baseline !== originalBaseline) throw new Error("SYNC_CANCELLED");
      }, async (file) => {
        if (!this.settings.distributeFiles) return true;
        const path = password ? await decryptPath(file.path, password) : file.path;
        return path.startsWith(".my-cloud-sync-crdt/") || eligibleRemote({ ...file, path });
      }).catch((error) => {
        throw new ProviderSyncError(error);
      });
      for (const { before, after } of moved) {
        const path = password ? await decryptPath(after.path, password) : after.path;
        const entry = baseline[path];
        if (entry && sameSignature(entry.remote, before)) {
          entry.remote = { size: after.size, mtime: after.mtime, revision: after.revision };
        }
      }
      if (moved.length) this.addLog(`Relocated and verified ${moved.length} cloud files.`);
      if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
      await writeSyncState("complete");
    } else if (provider.commit) {
      if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
      if (remoteChanged || interruptedRemoteSync) await writeSyncState("complete");
      if (this.cancelSyncRequested) throw new Error("SYNC_CANCELLED");
      await provider.commit();
    } else {
      await writeSyncState("complete");
    }
    for (const [path, entry] of excludedBaseline) baseline[path] = entry;
    for (const path of queuedUploads) {
      if (!deferred(path)) this.queuedNoteUploads.delete(path);
    }
    if (this.editedDuringSync.size > 0) this.addLog("Local edits made during sync were kept for the next sync.");
    return result;
  }
  cancelSync() {
    if (!this.isSyncing && this.syncQueued) {
      this.clearEditingRetry();
      this.networkRetry = void 0;
      this.clearNetworkRetryTimer();
      if (this.syncDebounceId !== null) {
        window.clearTimeout(this.syncDebounceId);
        this.syncDebounceId = null;
      }
      this.settings.syncRecoveryPending = false;
      this.updateSyncToggleButton();
      void this.saveSettings().catch((error) => console.error("Could not save cancellation", error));
      this.notify("Queued sync cancelled.");
      return;
    }
    if (!this.isSyncing) {
      this.notify("No cloud sync is running.");
      return;
    }
    this.clearEditingRetry();
    this.cancelSyncRequested = true;
    this.syncConfirmation?.close();
    this.syncPending = false;
    if (this.syncDebounceId !== null) {
      window.clearTimeout(this.syncDebounceId);
      this.syncDebounceId = null;
    }
    this.notify("Stopping after the current file operations finish\u2026");
  }
  get encryptionConversionInProgress() {
    return this.isChangingEncryption || this.settings.encryptionMigrationPending;
  }
  get syncRunning() {
    return this.isSyncing;
  }
  get syncWaitingForNetwork() {
    return this.networkRetry !== void 0;
  }
  get syncQueued() {
    return this.syncWaitingForNetwork || this.editingRetry !== void 0;
  }
  openPluginSettings() {
    const settingManager = this.app.setting;
    if (!settingManager) {
      this.notify("Could not open plugin settings.", "ERROR");
      return;
    }
    settingManager.open();
    settingManager.openTabById(this.manifest.id);
  }
  bindSyncToggleButton(button) {
    this.syncToggleButton = button;
    this.updateSyncToggleButton();
  }
  updateSyncToggleButton() {
    if (!this.syncToggleButton) return;
    this.syncToggleButton.setButtonText(this.isSyncing ? "Cancel sync" : this.syncQueued ? "Cancel queued sync" : "Start sync");
    if (this.isSyncing || this.syncQueued) this.syncToggleButton.removeCta();
    else this.syncToggleButton.setCta();
  }
  async encryptRemoteStorage(newPassword) {
    if (this.settings.distributionMembers || this.settings.distributeFiles) {
      throw new Error("Turn off distribution and sync to the primary cloud before changing encryption.");
    }
    if (this.isChangingEncryption) return "cancelled";
    this.isChangingEncryption = true;
    try {
      while (this.isSyncing) await new Promise((resolve) => window.setTimeout(resolve, 100));
      await this.storageUsageRequest?.task;
      const settings = this.settings;
      const {
        encryptionPassword: oldPassword,
        encryptionMethod: oldMethod,
        encryptionMethodTarget: targetMethod,
        encryptionMigrationPending: wasPending,
        encryptedFolderNameLimit: folderLimit,
        provider: providerKind,
        remoteFolder,
        baseline
      } = settings;
      if (!wasPending && oldPassword === newPassword && oldMethod === targetMethod) return "unchanged";
      if (oldPassword || newPassword || wasPending) {
        const provider = this.createSyncProvider(providerKind);
        const files = await provider.list();
        if (files.length > 0) {
          const message = oldPassword === newPassword ? `Rewrite ${files.length} cloud file(s) using the selected encryption format?` : newPassword ? `${oldPassword ? "Re-encrypt" : "Encrypt"} ${files.length} cloud file(s) and their names with the new password?` : `Decrypt ${files.length} cloud file(s) and their names to remove the encryption password?`;
          const confirmed = await new Promise((resolve) => {
            new ConfirmModal(this, message, () => resolve(true), () => resolve(false), "Yes", "No").open();
          });
          if (!confirmed) return "cancelled";
          if (settings.provider !== providerKind || settings.remoteFolder !== remoteFolder || settings.baseline !== baseline || settings.encryptionMethodTarget !== targetMethod) {
            throw new Error("Cloud storage or encryption settings changed. Apply the password again.");
          }
          await this.reencryptCloudFiles(provider, files, oldPassword, newPassword, targetMethod, folderLimit);
          await provider.commit?.();
        }
      }
      const migrationPending = settings.encryptionMigrationPending;
      settings.encryptionPassword = newPassword;
      settings.encryptionMethod = targetMethod;
      settings.encryptionMigrationPending = false;
      settings.baseline = {};
      try {
        await this.saveSettings();
      } catch (error) {
        settings.encryptionPassword = oldPassword;
        settings.encryptionMethod = oldMethod;
        settings.encryptionMigrationPending = migrationPending;
        settings.baseline = baseline;
        throw error;
      }
      return "complete";
    } finally {
      this.isChangingEncryption = false;
      this.scheduleNetworkRetry();
      this.scheduleEditingRetry();
      this.closeGitCacheOnUnload();
    }
  }
  async reencryptCloudFiles(provider, files, oldPassword, newPassword, targetMethod, folderLimit) {
    const paths = [];
    for (const file of files) {
      let logicalPath;
      try {
        logicalPath = await decryptPath(file.path, oldPassword);
      } catch {
        logicalPath = await decryptPath(file.path, newPassword);
      }
      if (newPassword && vaultFolderExceedsEncryptionLimit(logicalPath, targetMethod, folderLimit)) {
        throw new Error(`The encrypted folder name in "${logicalPath}" would exceed ${folderLimit} characters. Increase the limit before converting remote storage.`);
      }
      paths.push({ file, logicalPath });
    }
    this.notify("Converting remote storage encryption\u2026");
    const wasPending = this.settings.encryptionMigrationPending;
    this.settings.encryptionMigrationPending = true;
    try {
      await this.saveSettings();
    } catch (error) {
      this.settings.encryptionMigrationPending = wasPending;
      throw error;
    }
    for (const { file, logicalPath } of paths) {
      const data = await provider.read(file.path);
      let plain;
      try {
        plain = await decryptFile(data, oldPassword || newPassword);
      } catch {
        plain = await decryptFile(data, newPassword);
      }
      const newRemotePath = newPassword ? await encryptPath(logicalPath, newPassword, targetMethod) : logicalPath;
      const output = newPassword ? await encryptFileWithMethod(plain, newPassword, targetMethod) : plain;
      await provider.write(newRemotePath, output, file.mtime);
      if (newRemotePath !== file.path) await provider.delete(file.path);
    }
  }
};
var ConfirmModal = class extends import_obsidian4.Modal {
  constructor(plugin, message, confirm, cancel = () => {
  }, confirmLabel = "OK", cancelLabel = "Cancel") {
    super(plugin.app);
    this.plugin = plugin;
    this.message = message;
    this.confirm = confirm;
    this.cancel = cancel;
    this.confirmLabel = confirmLabel;
    this.cancelLabel = cancelLabel;
    this.settled = false;
  }
  onOpen() {
    this.plugin.addLog(this.message, "WARN");
    this.contentEl.createEl("p", { text: this.message });
    const buttons = this.contentEl.createDiv({ cls: "modal-button-container" });
    const cancel = buttons.createEl("button", { text: this.cancelLabel });
    cancel.addEventListener("click", () => {
      this.settled = true;
      this.close();
      this.cancel();
    });
    const ok = buttons.createEl("button", { text: this.confirmLabel, cls: "mod-cta" });
    ok.addEventListener("click", () => {
      this.settled = true;
      this.close();
      void this.confirm();
    });
  }
  onClose() {
    if (!this.settled) this.cancel();
    this.contentEl.empty();
  }
};
var PluginExclusionsModal = class extends import_obsidian4.Modal {
  constructor(app, plugin, onSaved) {
    super(app);
    this.plugin = plugin;
    this.onSaved = onSaved;
    this.closed = false;
  }
  onOpen() {
    this.setTitle("Excluded community plugins");
    const toggles = /* @__PURE__ */ new Map();
    let ids = parsePluginIds(this.plugin.settings.excludedPluginIds);
    let updateText = (_value) => {
    };
    new import_obsidian4.Setting(this.contentEl).setName("Plugin IDs").setDesc("Select plugins below or enter their IDs one per line.").addTextArea((text2) => {
      updateText = (value) => {
        text2.setValue(value);
      };
      text2.setValue([...ids].join("\n")).onChange((value) => {
        ids = parsePluginIds(value);
        for (const [id2, toggle] of toggles) toggle.setValue(ids.has(id2));
      });
    });
    const list = this.contentEl.createDiv();
    const status = list.createEl("p", { text: "Loading installed plugins\u2026" });
    const buttons = this.contentEl.createDiv({ cls: "modal-button-container" });
    const cancel = buttons.createEl("button", { text: "Cancel" });
    const save = buttons.createEl("button", { text: "Save exclusions", cls: "mod-cta" });
    cancel.onclick = () => this.close();
    save.onclick = async () => {
      save.disabled = true;
      cancel.disabled = true;
      const previous = this.plugin.settings.excludedPluginIds;
      this.plugin.settings.excludedPluginIds = [...ids].join("\n");
      try {
        await this.plugin.saveSettings();
        this.onSaved();
        if (!this.closed) this.close();
      } catch {
        this.plugin.settings.excludedPluginIds = previous;
        this.plugin.notify("Could not save plugin exclusions.", "ERROR");
        save.disabled = false;
        cancel.disabled = false;
      }
    };
    void this.plugin.listInstalledPlugins().then((plugins) => {
      if (this.closed) return;
      if (!plugins.length) {
        status.textContent = "No installed community plugins found.";
        return;
      }
      status.remove();
      for (const { id: id2, name } of plugins) {
        const key = id2.toLowerCase();
        new import_obsidian4.Setting(list).setName(name).setDesc(id2).addToggle((toggle) => {
          toggles.set(key, toggle);
          toggle.setTooltip(`Exclude ${name} from sync`).setValue(ids.has(key)).onChange((excluded) => {
            if (excluded) ids.add(key);
            else ids.delete(key);
            updateText([...ids].join("\n"));
          });
        });
      }
    }).catch(() => {
      if (!this.closed) status.textContent = "Could not read the installed plugins. Enter their IDs above.";
    });
  }
  onClose() {
    this.closed = true;
    this.contentEl.empty();
  }
};
var MyCloudSyncSettingTab = class extends import_obsidian4.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.currentPage = "main";
    this.applyingEncryption = false;
    this.plugin = plugin;
  }
  refreshProviderSettings() {
    if (this.currentPage === "main" && this.containerEl.isShown()) this.display();
  }
  display() {
    const { containerEl } = this;
    containerEl.addClass("ocs-settings");
    this.plugin.setLogView();
    containerEl.empty();
    new import_obsidian4.Setting(containerEl).setName(this.plugin.manifest.name).setHeading();
    const pageNav = new import_obsidian4.Setting(containerEl);
    pageNav.settingEl.addClass("ocs-page-nav");
    pageNav.infoEl.hide();
    pageNav.addButton((button) => {
      button.setButtonText("Main");
      if (this.currentPage === "main") button.setCta();
      else button.removeCta();
      return button.onClick(() => {
        this.currentPage = "main";
        this.display();
      });
    }).addButton((button) => {
      button.setButtonText("Pro settings");
      if (this.currentPage === "pro") button.setCta();
      else button.removeCta();
      return button.onClick(() => {
        this.currentPage = "pro";
        this.display();
      });
    }).addButton((button) => {
      button.setButtonText("Log");
      if (this.currentPage === "log") button.setCta();
      else button.removeCta();
      return button.onClick(() => {
        this.currentPage = "log";
        this.display();
      });
    }).addButton((button) => {
      button.setButtonText("Export");
      if (this.currentPage === "export") button.setCta();
      else button.removeCta();
      return button.onClick(() => {
        this.currentPage = "export";
        this.display();
      });
    });
    if (this.currentPage === "log") {
      this.displayLog(containerEl);
      return;
    }
    if (this.currentPage === "pro") {
      this.displayProSettings(containerEl);
      return;
    }
    if (this.currentPage === "export") {
      this.displayExport(containerEl);
      return;
    }
    new import_obsidian4.Setting(containerEl).setName("General").setHeading();
    new import_obsidian4.Setting(containerEl).setName("Cloud provider").setDesc("Choose a connected cloud service for this vault.").addDropdown(
      (dropdown) => dropdown.addOption("webdav", "WebDAV (Nextcloud, ownCloud, etc.)").addOption("google-drive", "Google Drive").addOption("s3", "S3-compatible storage (AWS, Cloudflare R2, MinIO, etc.)").addOption("azure-blob", "Azure Blob Storage").addOption("dropbox", "Dropbox").addOption("onedrive", "OneDrive Personal (app folder)").addOption("yandex-disk", "Yandex Disk").addOption("pcloud", "pCloud").addOption("webdis", "Webdis (Redis HTTP gateway)").addOption("box", "Box").addOption("github", "GitHub").addOptions(Object.fromEntries(NAMED_WEBDAV_PROVIDERS.map((kind) => [kind, NAMED_WEBDAV_SETUP[kind].name]))).setValue(this.plugin.settings.provider).onChange(async (value) => {
        if (this.plugin.settings.distributionMembers || this.plugin.encryptionConversionInProgress || this.plugin.syncRunning) {
          dropdown.setValue(this.plugin.settings.provider);
          this.plugin.notify("Finish sync, encryption and consolidation before changing the primary provider.", "WARN");
          return;
        }
        const kind = PROVIDER_KINDS.find((provider2) => provider2 === value);
        if (!kind) throw new Error(`Unsupported cloud provider: ${value}`);
        this.plugin.settings.provider = kind;
        this.plugin.settings.baseline = {};
        await this.plugin.saveSettings();
        this.display();
      })
    );
    new import_obsidian4.Setting(containerEl).setName("Automatically switch cloud provider").setDesc("If the active provider fails, try other configured providers. A successful provider becomes active.").addToggle((toggle) => toggle.setValue(this.plugin.settings.autoProviderFailover).onChange(async (enabled) => {
      this.plugin.settings.autoProviderFailover = enabled;
      await this.plugin.saveSettings();
    }));
    new import_obsidian4.Setting(containerEl).setName("Remote folder").setDesc("Folder path on the cloud. It is created automatically if needed.").addText(
      (text2) => text2.setPlaceholder("Obsidian").setValue(this.plugin.settings.remoteFolder).onChange(async (value) => {
        if (this.plugin.settings.distributionMembers || this.plugin.encryptionConversionInProgress || this.plugin.syncRunning) {
          text2.setValue(this.plugin.settings.remoteFolder);
          this.plugin.notify("Finish sync, encryption and consolidation before changing the remote folder.", "WARN");
          return;
        }
        const nextFolder = value.trim();
        if (nextFolder !== this.plugin.settings.remoteFolder) {
          this.plugin.settings.baseline = {};
        }
        this.plugin.settings.remoteFolder = nextFolder;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian4.Setting(containerEl).setName("Automatic sync").setDesc("Debounce vault changes and sync automatically.").addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.autoSync).onChange((enabled) => this.plugin.setAutoSync(enabled))
    );
    new import_obsidian4.Setting(containerEl).setName("Sync on file save").setDesc("Start a debounced sync after a vault file is modified.").addToggle((toggle) => toggle.setValue(this.plugin.settings.syncOnSave).onChange(async (enabled) => {
      this.plugin.settings.syncOnSave = enabled;
      await this.plugin.saveSettings();
    }));
    const scheduledSyncGroup = containerEl.createDiv();
    scheduledSyncGroup.addClass("ocs-settings-group");
    new import_obsidian4.Setting(scheduledSyncGroup).setName("Scheduled sync").setDesc("Run a sync at a regular interval while Obsidian is open.").addToggle((toggle) => toggle.setValue(this.plugin.settings.scheduledSync).onChange(async (enabled) => {
      this.plugin.settings.scheduledSync = enabled;
      this.plugin.refreshScheduledSync();
      await this.plugin.saveSettings();
      this.display();
    }));
    if (this.plugin.settings.scheduledSync) {
      new import_obsidian4.Setting(scheduledSyncGroup).setName("Sync interval (minutes)").setDesc("Choose how often scheduled sync runs.").addDropdown((dropdown) => dropdown.addOption("2", "2 min").addOption("5", "5 min").addOption("10", "10 min").addOption("20", "20 min").addOption("30", "30 min").setValue(String(this.plugin.settings.scheduledSyncMinutes)).onChange(async (value) => {
        this.plugin.settings.scheduledSyncMinutes = this.plugin.validInterval(Number(value));
        this.plugin.refreshScheduledSync();
        await this.plugin.saveSettings();
      }));
    }
    new import_obsidian4.Setting(containerEl).setName("Excluded path patterns").setDesc(`One JavaScript regular expression per line. Matching paths are skipped. File and folder names longer than ${MAX_PATH_SEGMENT_BYTES} UTF-8 bytes are also skipped.`).addTextArea((text2) => text2.setPlaceholder("^Private/\\n\\.secret").setValue(this.plugin.settings.ignorePatterns).onChange(async (value) => {
      this.plugin.settings.ignorePatterns = value;
      await this.plugin.saveSettings();
    }));
    const pathSyncGroup = containerEl.createDiv();
    pathSyncGroup.addClass("ocs-settings-group");
    for (const [key, title, description] of [
      ["includeUnderscorePaths", "Sync underscore paths", "Include files and folders whose names start with underscore."],
      ["syncConfigFolder", "Sync Obsidian configuration folder", `Experimental: sync all of ${this.app.vault.configDir}. Changes may vary between devices.`],
      ["syncBookmarks", "Sync bookmarks", `Sync ${this.app.vault.configDir}/bookmarks.json without syncing the rest of the configuration folder.`]
    ]) {
      new import_obsidian4.Setting(pathSyncGroup).setName(title).setDesc(description).addToggle((toggle) => toggle.setValue(this.plugin.settings[key]).onChange(async (value) => {
        this.plugin.settings[key] = value;
        await this.plugin.saveSettings();
      }));
    }
    const pluginExclusions = pathSyncGroup.createDiv();
    new import_obsidian4.Setting(pathSyncGroup).setName("Sync community plugins").setDesc("Sync installed plugin files (manifest.json, main.js, styles.css). Restart Obsidian to load changes.").addToggle((toggle) => toggle.setValue(this.plugin.settings.syncPlugins).onChange(async (enabled) => {
      this.plugin.settings.syncPlugins = enabled;
      this.displayPluginExclusions(pluginExclusions);
      await this.plugin.saveSettings();
    }));
    pathSyncGroup.appendChild(pluginExclusions);
    this.displayPluginExclusions(pluginExclusions);
    new import_obsidian4.Setting(containerEl).setName("Conflict choice").setDesc("Choose how conflicting changes are handled. CRDT merges concurrent Markdown edits; other files use the selected file-level policy.").addDropdown((dropdown) => dropdown.addOption("keep-newer", "Keep newer").addOption("keep-newer-local-tie", "Keep newer (local on tie)").addOption("keep-larger", "Keep larger").addOption("keep-both", "Keep both copies").addOption("merge-markdown", "Merge Markdown; keep both if edits overlap").addOption("crdt", "CRDT merge (Markdown)").addOption("prefer-local", "Prefer this device (local changes win)").setValue(this.plugin.settings.conflictAction).onChange(async (value) => {
      if (value === "keep-newer" || value === "keep-newer-local-tie" || value === "keep-larger" || value === "keep-both" || value === "merge-markdown" || value === "crdt" || value === "prefer-local") {
        this.plugin.settings.conflictAction = value;
        await this.plugin.saveSettings();
      }
    }));
    new import_obsidian4.Setting(containerEl).setName("End-to-end encryption password").setDesc("Vault file contents and remote file/folder names are encrypted before upload with the method selected in Pro settings. Use the same password and method on every device.").addText((text2) => {
      text2.inputEl.type = "password";
      text2.setPlaceholder("Leave empty to disable encryption");
      text2.setValue(this.plugin.settings.encryptionPassword);
      this.passwordInput = text2.inputEl;
      text2.inputEl.addEventListener("change", () => void this.applyEncryptionPassword());
      text2.inputEl.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.isComposing) {
          event.preventDefault();
          void this.applyEncryptionPassword();
        }
      });
    }).addExtraButton((button) => button.setIcon("eye").setTooltip("Show password").onClick(() => {
      const input = this.passwordInput;
      if (!input) return;
      const showPassword = input.type === "password";
      input.type = showPassword ? "text" : "password";
      button.setIcon(showPassword ? "eye-off" : "eye");
      button.setTooltip(showPassword ? "Hide password" : "Show password");
    })).addButton((button) => button.setButtonText("Apply password").onClick(() => this.applyEncryptionPassword()));
    this.displayProviderSetup(containerEl, this.plugin.settings.provider);
    const provider = this.plugin.settings.provider;
    if (provider === "webdav" || isNamedWebDavProvider(provider)) {
      this.displayWebDavSettings(containerEl, provider);
    } else if (this.plugin.settings.provider === "google-drive") {
      this.displayGoogleSettings(containerEl);
    } else if (this.plugin.settings.provider === "s3") {
      this.displayS3Settings(containerEl);
    } else if (this.plugin.settings.provider === "azure-blob") {
      this.displayAzureSettings(containerEl);
    } else if (this.plugin.settings.provider === "dropbox") {
      this.displayDropboxSettings(containerEl);
    } else if (this.plugin.settings.provider === "onedrive") {
      this.displayOneDriveSettings(containerEl);
    } else if (this.plugin.settings.provider === "yandex-disk") {
      this.displayYandexDiskSettings(containerEl);
    } else if (this.plugin.settings.provider === "pcloud") {
      this.displayPCloudSettings(containerEl);
    } else if (this.plugin.settings.provider === "webdis") {
      this.displayWebdisSettings(containerEl);
    } else if (this.plugin.settings.provider === "github") {
      this.displayGitHubSettings(containerEl);
    } else {
      this.displayBoxSettings(containerEl);
    }
    this.displaySyncSetting(containerEl);
  }
  displaySyncSetting(container) {
    const setting = new import_obsidian4.Setting(container).setName("Sync now").setDesc("Only changed files are transferred. Markdown files use CRDT updates to merge concurrent edits; cloud providers still store each changed Markdown file as a whole object.");
    this.refreshStorageUsage = this.plugin.settings.showStorageUsage ? this.displayStorageUsage(container) : void 0;
    setting.addButton((button) => {
      this.plugin.bindSyncToggleButton(button);
      button.onClick(async () => {
        if (this.plugin.syncRunning) {
          this.plugin.cancelSync();
          button.setButtonText("Stopping\u2026");
          button.removeCta();
          return;
        }
        if (this.plugin.syncQueued) {
          this.plugin.cancelSync();
          return;
        }
        await this.plugin.syncNow(true);
      });
    });
  }
  displayStorageUsage(container) {
    const label = "Obsidian Vault/ProviderFreespeace:";
    const line = container.createDiv({
      cls: "ocs-sync-storage",
      text: `${label} Loading\u2026`,
      attr: { role: "status" }
    });
    let pending = false;
    const refresh = async () => {
      if (pending || !line.isConnected) return;
      pending = true;
      try {
        const { localBytes, quota, status } = await this.plugin.getStorageUsage();
        const free = quota?.remaining;
        const percentage = free !== void 0 && free > 0 ? ` (${formatShareOfFreeSpace(localBytes, free)})` : "";
        line.textContent = `${label} ${formatStorageBytes(localBytes)}${percentage} / ${free === void 0 ? status ?? "Unavailable" : formatStorageBytes(free)}`;
      } catch {
        line.textContent = `${label} Unavailable / Unavailable`;
      } finally {
        pending = false;
      }
    };
    void refresh();
    return refresh;
  }
  displayPluginExclusions(container) {
    container.empty();
    container.hidden = !this.plugin.settings.syncPlugins;
    if (container.hidden) return;
    const setting = new import_obsidian4.Setting(container).setName("Excluded community plugins");
    const updateDescription = () => {
      const count = parsePluginIds(this.plugin.settings.excludedPluginIds).size;
      setting.setDesc(count === 0 ? "No plugins excluded." : `${count} plugin(s) excluded on this device.`);
    };
    updateDescription();
    setting.addButton((button) => button.setButtonText("Choose plugins").onClick(() => {
      new PluginExclusionsModal(this.app, this.plugin, updateDescription).open();
    }));
  }
  async applyEncryptionPassword() {
    const input = this.passwordInput;
    if (!input || this.applyingEncryption) return;
    this.applyingEncryption = true;
    const password = input.value;
    try {
      const result = await this.plugin.encryptRemoteStorage(password);
      if (result === "complete") this.plugin.notify("Encryption password saved.");
      if (result !== "unchanged") input.value = this.plugin.settings.encryptionPassword;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const resume = this.plugin.settings.encryptionMigrationPending ? " Apply the same password again after fixing the error." : "";
      this.plugin.notify(`Storage encryption stopped: ${message}${resume}`, "ERROR");
    } finally {
      this.applyingEncryption = false;
    }
  }
  displayLog(containerEl) {
    new import_obsidian4.Setting(containerEl).setName("Extension log").setHeading();
    containerEl.createEl("p", { text: "Recent sync activity and errors. The log is stored in this vault's plugin settings and keeps the latest 500 lines." });
    const textarea = containerEl.createEl("textarea", { cls: "ocs-log-textarea", attr: { rows: import_obsidian4.Platform.isMobile ? "14" : "22", readonly: "true", spellcheck: "false" } });
    textarea.addClass("ocs-log-textarea");
    textarea.value = this.plugin.settings.logText;
    textarea.scrollTop = textarea.scrollHeight;
    this.plugin.setLogView(textarea);
    const actions = new import_obsidian4.Setting(containerEl);
    actions.infoEl.hide();
    actions.addButton((button) => button.setButtonText("Select log").onClick(() => {
      this.plugin.notify("Log selected. Use your device's copy command.");
      textarea.focus();
      textarea.select();
    })).addButton((button) => button.setButtonText("Clear log").onClick(async () => {
      this.plugin.settings.logText = "";
      textarea.value = "";
      await this.plugin.saveSettings();
    }));
  }
  displayExport(containerEl) {
    new import_obsidian4.Setting(containerEl).setName("Export and import").setHeading();
    containerEl.createEl("p", { text: "Download all OCloudSync settings as one JSON file. On mobile, the system share sheet lets you save the file to Files or another location." });
    const warning = containerEl.createEl("div", { cls: "ocs-export-warning" });
    warning.createEl("strong", { text: "Sensitive file" });
    warning.createEl("p", { text: "The export includes cloud passwords, OAuth tokens, access keys, and the encryption password. Anyone with this file can access those accounts and data. Store it securely and delete it when you no longer need it." });
    new import_obsidian4.Setting(containerEl).setName("Connect another device").setDesc("With OCloudSync installed on both devices, show the QR code here and scan it on the phone to copy the connection and start syncing.").addButton((button) => button.setButtonText("Show QR code").onClick(() => {
      try {
        this.plugin.showSettingsQr();
      } catch (error) {
        this.plugin.notify(error instanceof Error ? error.message : "Could not create the settings QR code.", "ERROR");
      }
    })).addButton((button) => button.setButtonText("Scan QR code").onClick(() => this.plugin.scanSettingsQr()));
    const fileInput = containerEl.createEl("input", { cls: "ocs-hidden-file-input", attr: { type: "file", accept: ".json,application/json" } });
    let importButton;
    const importSetting = new import_obsidian4.Setting(containerEl).setName("Settings import").setDesc("Choose an OCloudSync JSON export. Sync history will be reset so the next sync can compare files afresh.").addButton((button) => {
      importButton = button.setButtonText("Import settings file").onClick(() => fileInput.click());
      return importButton;
    });
    fileInput.addEventListener("change", () => {
      void (async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        importButton.setDisabled(true);
        try {
          await this.plugin.importSettingsFile(file);
          this.plugin.notify("Settings imported. Review the provider, then choose Sync now when ready.");
          this.display();
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          this.plugin.notify(`Settings import failed: ${message}`, "ERROR");
        } finally {
          fileInput.value = "";
          if (importSetting.settingEl.isConnected) importButton.setDisabled(false);
        }
      })();
    });
    new import_obsidian4.Setting(containerEl).setName("Settings export").setDesc("Creates one portable JSON file. Sync history and the log are left out.").addButton((button) => button.setButtonText("Export settings file").setCta().onClick(async () => {
      button.setDisabled(true);
      try {
        await this.plugin.exportSettingsFile();
        this.plugin.notify("Settings export created.");
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.plugin.notify(`Settings export failed: ${message}`, "ERROR");
      } finally {
        button.setDisabled(false);
      }
    }));
  }
  displayProSettings(containerEl) {
    new import_obsidian4.Setting(containerEl).setName("Advanced").setHeading();
    new import_obsidian4.Setting(containerEl).setName("Distribute files across providers (beta)").setDesc("Sync one local vault with all configured accounts. Existing files in the same Remote folder on each account join the vault. Each file moves to one provider. All accounts must be available. Turn off and sync to move files back to the selected provider. GitHub uses its API in this mode.").addToggle((toggle) => toggle.setValue(this.plugin.settings.distributeFiles).onChange(async (enabled) => {
      if (this.plugin.syncRunning || this.plugin.encryptionConversionInProgress) {
        toggle.setValue(this.plugin.settings.distributeFiles);
        this.plugin.notify("Finish the current operation before changing distribution.", "WARN");
        return;
      }
      this.plugin.settings.distributeFiles = enabled;
      await this.plugin.saveSettings();
    }));
    new import_obsidian4.Setting(containerEl).setName("Show storage information").setDesc("Show vault size and its share of provider free space below Sync now.").addToggle((toggle) => toggle.setValue(this.plugin.settings.showStorageUsage).onChange(async (enabled) => {
      this.plugin.settings.showStorageUsage = enabled;
      await this.plugin.saveSettings();
    }));
    new import_obsidian4.Setting(containerEl).setName("Wait after editing a note (seconds)").setDesc("Wait this long after the last edit before starting sync. Set to 0 to disable the delay.").addText((text2) => {
      text2.inputEl.type = "number";
      text2.inputEl.min = "0";
      text2.inputEl.max = String(MAX_NOTE_EDIT_IDLE_SECONDS);
      text2.inputEl.step = "1";
      text2.setValue(String(this.plugin.settings.noteEditIdleSeconds));
      text2.onChange(() => this.plugin.setNoteEditIdleSeconds(text2.inputEl.valueAsNumber));
    });
    new import_obsidian4.Setting(containerEl).setName("Encryption format").setHeading();
    new import_obsidian4.Setting(containerEl).setName("Encryption method").setDesc(`Active: ${this.plugin.settings.encryptionMethod === "openssl-aes-cbc" ? "OpenSSL AES-256-CBC" : "AES-256-GCM"}. AES-GCM is recommended. OpenSSL AES-CBC is provided for openssl enc compatibility, but does not authenticate data. Choose a format, then apply it to convert remote files.`).addDropdown((dropdown) => dropdown.addOption("aes-gcm", "AES-256-GCM (recommended)").addOption("openssl-aes-cbc", "OpenSSL AES-256-CBC").setValue(this.plugin.settings.encryptionMethodTarget).onChange(async (value) => {
      this.plugin.settings.encryptionMethodTarget = value === "openssl-aes-cbc" ? "openssl-aes-cbc" : "aes-gcm";
      await this.plugin.saveSettings();
    })).addButton((button) => button.setButtonText("Apply").onClick(async () => {
      try {
        const result = await this.plugin.encryptRemoteStorage(this.plugin.settings.encryptionPassword);
        if (result === "complete") {
          this.plugin.notify("Remote encryption format saved.");
          this.display();
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.plugin.notify(`Encryption conversion failed: ${message}. Reapply the same method to continue.`, "ERROR");
      }
    }));
    new import_obsidian4.Setting(containerEl).setName("Maximum encrypted folder name length").setDesc("Maximum characters per encrypted vault folder name. Files inside folders over the limit are skipped. Applies when encryption is enabled. Set to 0 to disable this limit.").addText((text2) => {
      text2.inputEl.type = "number";
      text2.inputEl.min = "0";
      text2.inputEl.step = "1";
      text2.setValue(String(this.plugin.settings.encryptedFolderNameLimit));
      text2.onChange(async () => {
        const value = text2.inputEl.valueAsNumber;
        if (!Number.isSafeInteger(value) || value < 0) return;
        this.plugin.settings.encryptedFolderNameLimit = value;
        await this.plugin.saveSettings();
      });
    });
    new import_obsidian4.Setting(containerEl).setName("Parallel file transfers").setDesc(`Maximum number of files uploaded, downloaded, or reconciled at once. Lower this value if your cloud service limits requests. Default: 5.${import_obsidian4.Platform.isMobile ? " Mobile sync is capped at 3 simultaneous files to reduce memory and connection pressure." : ""}`).addDropdown((dropdown) => {
      for (const count of [1, 2, 3, 5, 8, 10, 15, 20]) dropdown.addOption(String(count), count === 5 ? "5 (default)" : String(count));
      dropdown.setValue(String(this.plugin.settings.syncConcurrency)).onChange(async (value) => {
        this.plugin.settings.syncConcurrency = this.plugin.validConcurrency(Number(value));
        await this.plugin.saveSettings();
      });
    });
    new import_obsidian4.Setting(containerEl).setName("Sidebar icon action").setDesc("Choose whether the OCloudSync sidebar icon starts synchronization or opens this plugin's settings.").addDropdown((dropdown) => dropdown.addOption("sync", "Start sync").addOption("settings", "Open plugin settings").setValue(this.plugin.settings.ribbonAction).onChange(async (value) => {
      this.plugin.settings.ribbonAction = value === "settings" ? "settings" : "sync";
      await this.plugin.saveSettings();
    }));
    new import_obsidian4.Setting(containerEl).setName("Maximum file size (MB)").setDesc("Files larger than this are skipped. Set to 0 for no limit.").addText((text2) => {
      text2.inputEl.type = "number";
      text2.inputEl.min = "0";
      text2.setValue(String(this.plugin.settings.maxFileSizeMb));
      text2.onChange(async (value) => {
        const parsed = Number(value);
        if (Number.isFinite(parsed) && parsed >= 0) {
          this.plugin.settings.maxFileSizeMb = this.plugin.validMaxSize(parsed);
          await this.plugin.saveSettings();
        }
      });
    });
    new import_obsidian4.Setting(containerEl).setName("Synchronize deletions").setDesc("A deletion on either side is applied to the other side after a path has been synchronized at least once.").addToggle((toggle) => toggle.setValue(this.plugin.settings.syncDeletions).onChange(async (enabled) => {
      this.plugin.settings.syncDeletions = enabled;
      await this.plugin.saveSettings();
    }));
    new import_obsidian4.Setting(containerEl).setName("Protect against mass deletion").setDesc("Require confirmation before manual or automatic sync deletes more files than the limit below. Counts deletions on this device and in the cloud together.").addToggle((toggle) => toggle.setValue(this.plugin.settings.confirmMassDeletions).onChange(async (enabled) => {
      this.plugin.settings.confirmMassDeletions = enabled;
      await this.plugin.saveSettings();
    }));
    new import_obsidian4.Setting(containerEl).setName("Files allowed to be deleted without confirmation").setDesc("Applies to one sync when mass deletion protection is enabled. Set to 0 to confirm any deletion.").addText((text2) => {
      text2.inputEl.type = "number";
      text2.inputEl.min = "0";
      text2.inputEl.step = "1";
      text2.setValue(String(this.plugin.settings.deletionConfirmationThreshold));
      text2.onChange(async () => {
        const value = text2.inputEl.valueAsNumber;
        if (!Number.isSafeInteger(value) || value < 0) return;
        this.plugin.settings.deletionConfirmationThreshold = value;
        await this.plugin.saveSettings();
      });
    });
    new import_obsidian4.Setting(containerEl).setName("Move deleted vault files to").setDesc("When a cloud-side deletion is synchronized to this vault, move the local file to the selected trash location.").addDropdown((dropdown) => dropdown.addOption("obsidian", "Obsidian trash").addOption("system", "System trash (fallback to Obsidian trash)").setValue(this.plugin.settings.syncDeleteLocation).onChange(async (value) => {
      this.plugin.settings.syncDeleteLocation = value === "system" ? "system" : "obsidian";
      await this.plugin.saveSettings();
    }));
    new import_obsidian4.Setting(containerEl).setName("Local backups").setHeading();
    new import_obsidian4.Setting(containerEl).setName("Automatic backup interval").setDesc(`Copy vault files to ${BACKUP_FOLDER} on this device while Obsidian is running. Backups are readable local files and are kept until you remove them.`).addDropdown((dropdown) => {
      for (const [days, label] of BACKUP_INTERVALS) dropdown.addOption(String(days), label);
      dropdown.setValue(String(this.plugin.settings.backupIntervalDays)).onChange(async (value) => {
        this.plugin.settings.backupIntervalDays = validBackupInterval(Number(value));
        await this.plugin.saveSettings();
        this.plugin.checkScheduledBackup();
      });
    });
    new import_obsidian4.Setting(containerEl).setName("Back up before a large sync").setDesc(`Save local files and affected cloud copies before syncing ${LARGE_SYNC_FILE_COUNT} or more changes, deleting ${LARGE_SYNC_DELETION_COUNT} or more files, or passing the existing mass-change confirmation.`).addToggle((toggle) => toggle.setValue(this.plugin.settings.backupBeforeLargeSync).onChange(async (enabled) => {
      this.plugin.settings.backupBeforeLargeSync = enabled;
      await this.plugin.saveSettings();
    }));
  }
  displayProviderSetup(container, provider) {
    const setup = PROVIDER_SETUP[provider];
    if (!setup) return;
    const setting = new import_obsidian4.Setting(container).setName("Connection setup").setDesc(setup.instructions);
    const links = setting.descEl.createDiv({ cls: "ocs-provider-setup-links" });
    for (const { label, url } of setup.links) {
      links.createEl("a", {
        text: label,
        cls: "external-link",
        attr: { href: url, target: "_blank", rel: "noopener noreferrer" }
      });
    }
  }
  displayWebDavSettings(containerEl, provider) {
    const setup = provider === "webdav" ? void 0 : NAMED_WEBDAV_SETUP[provider];
    const defaultUrl = setup && "defaultUrl" in setup ? setup.defaultUrl : "";
    const placeholder = setup && "placeholder" in setup ? setup.placeholder : defaultUrl || "https://cloud.example.com/remote.php/dav/files/user/";
    const fields = [
      { key: `${provider}Url`, name: "WebDAV server URL" },
      { key: `${provider}Username`, name: "Username" },
      { key: `${provider}Password`, name: "Password" }
    ];
    new import_obsidian4.Setting(containerEl).setName("WebDAV connection").setHeading();
    for (const { key, name } of fields) {
      const setting = new import_obsidian4.Setting(containerEl).setName(name);
      const isUrl = key.endsWith("Url");
      if (isUrl) {
        setting.setDesc(defaultUrl ? `Default: ${defaultUrl}` : provider === "filen" ? "Use localhost HTTP or an HTTPS gateway." : "Use the HTTPS WebDAV address.");
      }
      setting.addText((text2) => {
        if (isUrl) text2.setPlaceholder(placeholder);
        if (key.endsWith("Password")) text2.inputEl.type = "password";
        text2.setValue(this.plugin.settings[key] || (isUrl ? defaultUrl : "")).onChange(async (value) => {
          const nextValue = isUrl ? value.trim() : value;
          if (nextValue === this.plugin.settings[key]) return;
          this.plugin.settings[key] = nextValue;
          this.plugin.settings.baseline = {};
          await this.plugin.saveSettings();
        });
      });
    }
  }
  displayS3Settings(containerEl) {
    containerEl.createEl("p", { text: "Use an AWS S3 bucket or an S3-compatible service. Leave endpoint blank for AWS; custom services usually require an endpoint URL and path-style addressing." });
    const fields = [
      ["s3Bucket", "Bucket", "my-obsidian-vault"],
      ["s3Region", "Region", "us-east-1"],
      ["s3Endpoint", "Endpoint URL (optional)", "https://s3.example.com"],
      ["s3AccessKey", "Access key ID", "Access key ID"],
      ["s3SecretKey", "Secret access key", "Secret access key", true]
    ];
    for (const [key, name, placeholder, password] of fields) {
      new import_obsidian4.Setting(containerEl).setName(name).addText((text2) => {
        if (password) text2.inputEl.type = "password";
        text2.setPlaceholder(placeholder).setValue(String(this.plugin.settings[key]));
        text2.onChange(async (value) => {
          this.plugin.settings[key] = value.trim();
          await this.plugin.saveSettings();
        });
      });
    }
  }
  displayAzureSettings(containerEl) {
    new import_obsidian4.Setting(containerEl).setName("Container SAS URL").addText((text2) => {
      text2.inputEl.type = "password";
      text2.setPlaceholder("https://account.blob.core.windows.net/container?sv=...").setValue(this.plugin.settings.azureSasUrl);
      text2.onChange(async (value) => {
        this.plugin.settings.azureSasUrl = value.trim();
        await this.plugin.saveSettings();
      });
    });
  }
  displayDropboxSettings(containerEl) {
    new import_obsidian4.Setting(containerEl).setName("Dropbox app key").addText((text2) => text2.setPlaceholder("Dropbox app key").setValue(this.plugin.settings.dropboxAppKey).onChange(async (value) => {
      this.plugin.settings.dropboxAppKey = value.trim();
      await this.plugin.saveSettings();
    }));
    new import_obsidian4.Setting(containerEl).setName("Dropbox account").setDesc(this.plugin.settings.dropboxRefreshToken ? "Dropbox is connected." : "Sign in in the browser, then paste the one-time Dropbox code back into Obsidian.").addButton((button) => button.setButtonText(this.plugin.settings.dropboxRefreshToken ? "Reconnect Dropbox" : "Connect Dropbox").onClick(async () => {
      button.setDisabled(true);
      try {
        await connectDropbox(this.plugin.settings, this.app, (message) => this.plugin.notify(message, "WARN"));
        this.plugin.settings.baseline = {};
        await this.plugin.saveSettings();
        this.plugin.notify("Dropbox connected.");
        this.display();
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.plugin.notify(`Dropbox connection failed: ${message}`, "ERROR");
      } finally {
        button.setDisabled(false);
      }
    })).addButton((button) => button.setButtonText("Disconnect").onClick(async () => {
      this.plugin.settings.dropboxRefreshToken = "";
      this.plugin.settings.dropboxAccessToken = "";
      this.plugin.settings.dropboxAccessTokenExpiresAt = 0;
      this.plugin.settings.baseline = {};
      await this.plugin.saveSettings();
      this.display();
    }));
  }
  displayOneDriveSettings(containerEl) {
    containerEl.createEl("p", { text: `OneDrive Personal is accessed through Microsoft Graph. App-folder access is narrower; full-drive access requires Files.ReadWrite. ${import_obsidian4.Platform.isMobile ? "Enable public client and device code flow in your Microsoft app registration." : "Register http://localhost as a desktop redirect URI."}` });
    new import_obsidian4.Setting(containerEl).setName("Microsoft application client ID").addText((text2) => text2.setPlaceholder("Application (client) ID").setValue(this.plugin.settings.oneDriveClientId).onChange(async (value) => {
      this.plugin.settings.oneDriveClientId = value.trim();
      await this.plugin.saveSettings();
    }));
    new import_obsidian4.Setting(containerEl).setName("Use full OneDrive access").setDesc("Sync the drive root instead of the plugin app folder. Reconnect after changing this option.").addToggle((toggle) => toggle.setValue(this.plugin.settings.oneDriveFullAccess).onChange(async (enabled) => {
      this.plugin.settings.oneDriveFullAccess = enabled;
      this.plugin.settings.oneDriveRefreshToken = "";
      this.plugin.settings.oneDriveAccessToken = "";
      this.plugin.settings.oneDriveAccessTokenExpiresAt = 0;
      this.plugin.settings.baseline = {};
      await this.plugin.saveSettings();
      this.display();
    }));
    new import_obsidian4.Setting(containerEl).setName("OneDrive account").setDesc(this.plugin.settings.oneDriveRefreshToken ? "OneDrive is connected." : import_obsidian4.Platform.isMobile ? "Microsoft displays a one-time code; approve it in your browser while Obsidian waits." : "Connect a personal OneDrive account.").addButton((button) => button.setButtonText(this.plugin.settings.oneDriveRefreshToken ? "Reconnect OneDrive" : "Connect OneDrive").onClick(async () => {
      button.setDisabled(true);
      try {
        await connectOneDrive(this.plugin.settings, this.app);
        this.plugin.settings.baseline = {};
        await this.plugin.saveSettings();
        this.plugin.notify("OneDrive connected.");
        this.display();
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.plugin.notify(`OneDrive connection failed: ${message}`, "ERROR");
      } finally {
        button.setDisabled(false);
      }
    })).addButton((button) => button.setButtonText("Disconnect").onClick(async () => {
      this.plugin.settings.oneDriveRefreshToken = "";
      this.plugin.settings.oneDriveAccessToken = "";
      this.plugin.settings.oneDriveAccessTokenExpiresAt = 0;
      this.plugin.settings.baseline = {};
      await this.plugin.saveSettings();
      this.display();
    }));
  }
  displayYandexDiskSettings(containerEl) {
    new import_obsidian4.Setting(containerEl).setName("Yandex OAuth application ID").addText((text2) => text2.setPlaceholder("Application ID").setValue(this.plugin.settings.yandexDiskClientId).onChange(async (value) => {
      this.plugin.settings.yandexDiskClientId = value.trim();
      await this.plugin.saveSettings();
    }));
    containerEl.createEl("a", { text: "Open Yandex authorization", href: "#" }).addEventListener("click", (event) => {
      event.preventDefault();
      if (!this.plugin.settings.yandexDiskClientId) {
        this.plugin.notify("Enter the Yandex OAuth application ID first.", "WARN");
        return;
      }
      const authUrl = `https://oauth.yandex.com/authorize?${new URLSearchParams({ response_type: "token", client_id: this.plugin.settings.yandexDiskClientId }).toString()}`;
      window.open(authUrl);
    });
    new import_obsidian4.Setting(containerEl).setName("Yandex Disk OAuth token").addText((text2) => {
      text2.inputEl.type = "password";
      text2.setPlaceholder("OAuth token").setValue(this.plugin.settings.yandexDiskToken);
      text2.onChange(async (value) => {
        this.plugin.settings.yandexDiskToken = value.trim();
        await this.plugin.saveSettings();
      });
    });
  }
  displayPCloudSettings(containerEl) {
    new import_obsidian4.Setting(containerEl).setName("pCloud OAuth token").addText((text2) => {
      text2.inputEl.type = "password";
      text2.setPlaceholder("OAuth token").setValue(this.plugin.settings.pcloudToken);
      text2.onChange(async (value) => {
        this.plugin.settings.pcloudToken = value.trim();
        await this.plugin.saveSettings();
      });
    });
    new import_obsidian4.Setting(containerEl).setName("pCloud region").addDropdown((dropdown) => dropdown.addOption("us", "United States").addOption("eu", "Europe").setValue(this.plugin.settings.pcloudRegion).onChange(async (value) => {
      if (value === "us" || value === "eu") {
        this.plugin.settings.pcloudRegion = value;
        this.plugin.settings.baseline = {};
        await this.plugin.saveSettings();
      }
    }));
  }
  displayWebdisSettings(containerEl) {
    for (const [key, name, placeholder, password] of [
      ["webdisUrl", "Webdis server URL", "https://redis-gateway.example.com/", false],
      ["webdisUsername", "Username (optional)", "Username", false],
      ["webdisPassword", "Password (optional)", "Password", true]
    ]) {
      new import_obsidian4.Setting(containerEl).setName(name).addText((text2) => {
        if (password) text2.inputEl.type = "password";
        text2.setPlaceholder(placeholder).setValue(this.plugin.settings[key]);
        text2.onChange(async (value) => {
          this.plugin.settings[key] = value.trim();
          await this.plugin.saveSettings();
        });
      });
    }
  }
  displayGitHubSettings(containerEl) {
    new import_obsidian4.Setting(containerEl).setName("GitHub synchronization mode").setDesc(import_obsidian4.Platform.isMobile ? "Git synchronize publishes one commit per sync using GitHub's Git API. No Git installation is needed on mobile." : "Git synchronize uses the installed Git executable and publishes a single commit for each sync that changes cloud files.").addDropdown((dropdown) => dropdown.addOption("api", "GitHub API").addOption("git", "Git synchronize").setValue(this.plugin.settings.githubSyncMode).onChange(async (value) => {
      this.plugin.settings.githubSyncMode = value === "git" ? "git" : "api";
      await this.plugin.saveSettings();
    }));
    for (const [key, name, placeholder, description] of [
      ["githubRepository", "GitHub repository", "owner/repository", "Copy the owner and repository name from the repository address."],
      ["githubBranch", "GitHub branch", "Repository default branch", "Leave this empty to use the default branch. Use the same branch on all devices."],
      ["githubToken", "GitHub access token", "Personal access token", "Paste the token displayed after you select Generate token on GitHub."]
    ]) {
      new import_obsidian4.Setting(containerEl).setName(name).setDesc(description).addText((text2) => {
        if (key === "githubToken") text2.inputEl.type = "password";
        text2.setPlaceholder(placeholder).setValue(this.plugin.settings[key]);
        text2.onChange(async (value) => {
          const next = value.trim();
          if (key !== "githubToken" && this.plugin.settings[key] !== next) {
            this.plugin.settings.baseline = {};
          }
          this.plugin.settings[key] = next;
          await this.plugin.saveSettings();
        });
      });
    }
  }
  displayBoxSettings(containerEl) {
    for (const [key, name, placeholder, password] of [
      ["boxClientId", "Box client ID", "Client ID", false],
      ["boxClientSecret", "Box client secret", "Client secret", true]
    ]) {
      new import_obsidian4.Setting(containerEl).setName(name).addText((text2) => {
        if (password) text2.inputEl.type = "password";
        text2.setPlaceholder(placeholder).setValue(this.plugin.settings[key]);
        text2.onChange(async (value) => {
          this.plugin.settings[key] = value.trim();
          await this.plugin.saveSettings();
        });
      });
    }
    new import_obsidian4.Setting(containerEl).setName("Box redirect URLs").setDesc("In Box Developer Console \u2192 Configuration \u2192 OAuth 2.0 Redirect URI, save each URL exactly as written here, including host, port, path, and trailing slash.").addTextArea((text2) => text2.setPlaceholder("http://localhost:53682/callback\nhttp://localhost:53684/callback").setValue(this.plugin.settings.boxRedirectUri).onChange(async (value) => {
      this.plugin.settings.boxRedirectUri = value.trim();
      await this.plugin.saveSettings();
    }));
    let cancelSignIn;
    new import_obsidian4.Setting(containerEl).setName("Box account").setDesc(this.plugin.settings.boxRefreshToken ? "Box is connected." : "Connect your Box account.").addButton((button) => button.setButtonText(import_obsidian4.Platform.isMobile ? "Connect on desktop" : this.plugin.settings.boxRefreshToken ? "Reconnect Box" : "Connect Box").setDisabled(import_obsidian4.Platform.isMobile || !!this.boxSignIn).onClick(async () => {
      if (this.boxSignIn) return;
      const signIn = new AbortController();
      this.boxSignIn = signIn;
      button.setDisabled(true);
      cancelSignIn?.setDisabled(false);
      try {
        await connectBox(this.plugin.settings, {
          signal: signIn.signal,
          onRedirect: (uri) => this.plugin.notify(`Box sign-in redirect URL: ${uri}`, "INFO", 1e4)
        });
        this.plugin.settings.baseline = {};
        await this.plugin.saveSettings();
        this.plugin.notify("Box connected.");
      } catch (error) {
        if (signIn.signal.aborted) this.plugin.notify("Box sign-in cancelled.");
        else {
          const message = error instanceof Error ? error.message : String(error);
          this.plugin.notify(`Box connection failed: ${message}`, "ERROR");
        }
      } finally {
        this.boxSignIn = void 0;
        this.display();
      }
    })).addButton((button) => {
      cancelSignIn = button.setButtonText("Cancel sign-in").setDisabled(!this.boxSignIn).onClick(() => {
        this.boxSignIn?.abort();
      });
    }).addButton((button) => button.setButtonText("Disconnect").onClick(async () => {
      this.plugin.settings.boxRefreshToken = "";
      this.plugin.settings.boxAccessToken = "";
      this.plugin.settings.boxAccessTokenExpiresAt = 0;
      this.plugin.settings.baseline = {};
      await this.plugin.saveSettings();
      this.display();
    }));
  }
  displayGoogleSettings(containerEl) {
    new import_obsidian4.Setting(containerEl).setName("Google OAuth client ID").addText(
      (text2) => text2.setPlaceholder("...apps.googleusercontent.com").setValue(this.plugin.settings.googleClientId).onChange(async (value) => {
        this.plugin.settings.googleClientId = value.trim();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian4.Setting(containerEl).setName("Google OAuth client secret (if required)").addText((text2) => {
      text2.inputEl.type = "password";
      text2.setPlaceholder("Client secret").setValue(this.plugin.settings.googleClientSecret).onChange(async (value) => {
        this.plugin.settings.googleClientSecret = value.trim();
        await this.plugin.saveSettings();
      });
    });
    new import_obsidian4.Setting(containerEl).setName("Google account").setDesc(
      this.plugin.settings.googleRefreshToken ? "Google Drive is connected." : import_obsidian4.Platform.isMobile ? "Connect Google Drive on desktop, then securely transfer the plugin settings to this device." : "Connect an account to authorize this plugin to manage its own Drive files."
    ).addButton(
      (button) => button.setButtonText(
        import_obsidian4.Platform.isMobile ? "Connect on desktop" : this.plugin.settings.googleRefreshToken ? "Reconnect Google Drive" : "Connect Google Drive"
      ).setDisabled(import_obsidian4.Platform.isMobile).onClick(async () => {
        button.setButtonText("Return to Google sign-in");
        if (connectGoogleDrive.resume((message) => this.plugin.notify(message, "WARN"))) return;
        try {
          await connectGoogleDrive(this.plugin.settings);
          this.plugin.settings.baseline = {};
          await this.plugin.saveSettings();
          this.plugin.notify("Google Drive connected.");
          this.display();
        } catch (error) {
          console.error("Google Drive connection failed", error);
          const message = error instanceof Error ? error.message : String(error);
          this.plugin.notify(`Google Drive connection failed: ${message}`, "ERROR");
        } finally {
          button.setButtonText(this.plugin.settings.googleRefreshToken ? "Reconnect Google Drive" : "Connect Google Drive");
        }
      })
    ).addButton(
      (button) => button.setButtonText("Disconnect").onClick(async () => {
        this.plugin.settings.googleRefreshToken = "";
        this.plugin.settings.googleAccessToken = "";
        this.plugin.settings.googleAccessTokenExpiresAt = 0;
        this.plugin.settings.baseline = {};
        await this.plugin.saveSettings();
        this.display();
      })
    );
  }
};
