"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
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

// node_modules/ws/lib/constants.js
var require_constants = __commonJS({
  "node_modules/ws/lib/constants.js"(exports2, module2) {
    "use strict";
    var BINARY_TYPES = ["nodebuffer", "arraybuffer", "fragments"];
    var hasBlob = typeof Blob !== "undefined";
    if (hasBlob) BINARY_TYPES.push("blob");
    module2.exports = {
      BINARY_TYPES,
      CLOSE_TIMEOUT: 3e4,
      EMPTY_BUFFER: Buffer.alloc(0),
      GUID: "258EAFA5-E914-47DA-95CA-C5AB0DC85B11",
      hasBlob,
      kForOnEventAttribute: /* @__PURE__ */ Symbol("kIsForOnEventAttribute"),
      kListener: /* @__PURE__ */ Symbol("kListener"),
      kStatusCode: /* @__PURE__ */ Symbol("status-code"),
      kWebSocket: /* @__PURE__ */ Symbol("websocket"),
      NOOP: () => {
      }
    };
  }
});

// node_modules/ws/lib/buffer-util.js
var require_buffer_util = __commonJS({
  "node_modules/ws/lib/buffer-util.js"(exports2, module2) {
    "use strict";
    var { websocketMask, websocketUnmask } = require("http");
    var {
      types: { isAnyArrayBuffer }
    } = require("util");
    var { EMPTY_BUFFER } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    function concat(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) return list[0];
      const target = Buffer.allocUnsafe(totalLength);
      let offset = 0;
      for (let i = 0; i < list.length; i++) {
        const buf = list[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function concatSlow(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) {
        const buf = list[0];
        if (buf.length === buf.buffer.byteLength) return buf;
        const target2 = Buffer.allocUnsafeSlow(buf.length);
        target2.set(buf);
        return target2;
      }
      const target = Buffer.allocUnsafeSlow(totalLength);
      let offset = 0;
      for (let i = 0; i < list.length; i++) {
        const buf = list[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function _mask(source, mask, output, offset, length) {
      for (let i = 0; i < length; i++) {
        output[offset + i] = source[i] ^ mask[i & 3];
      }
    }
    function _unmask(buffer, mask) {
      for (let i = 0; i < buffer.length; i++) {
        buffer[i] ^= mask[i & 3];
      }
    }
    function toArrayBuffer(buf) {
      if (buf.length === buf.buffer.byteLength) {
        return buf.buffer;
      }
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
    }
    function toBuffer(data) {
      toBuffer.readOnly = true;
      if (Buffer.isBuffer(data)) return data;
      let buf;
      if (isAnyArrayBuffer(data)) {
        buf = new FastBuffer(data);
      } else if (ArrayBuffer.isView(data)) {
        buf = new FastBuffer(data.buffer, data.byteOffset, data.byteLength);
      } else {
        buf = Buffer.from(data);
        toBuffer.readOnly = false;
      }
      return buf;
    }
    module2.exports = {
      concat,
      concatSlow,
      mask: _mask,
      toArrayBuffer,
      toBuffer,
      unmask: _unmask
    };
    if (websocketMask) {
      module2.exports.mask = function(source, mask, output, offset, length) {
        if (length < 24) _mask(source, mask, output, offset, length);
        else websocketMask(source, mask, output, offset, length);
      };
      module2.exports.unmask = function(buffer, mask) {
        if (buffer.length < 24) _unmask(buffer, mask);
        else websocketUnmask(buffer, mask);
      };
    } else if (!process.env.WS_NO_BUFFER_UTIL) {
      try {
        const bufferUtil = require("bufferutil");
        module2.exports.mask = function(source, mask, output, offset, length) {
          if (length < 48) _mask(source, mask, output, offset, length);
          else bufferUtil.mask(source, mask, output, offset, length);
        };
        module2.exports.unmask = function(buffer, mask) {
          if (buffer.length < 32) _unmask(buffer, mask);
          else bufferUtil.unmask(buffer, mask);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/limiter.js
var require_limiter = __commonJS({
  "node_modules/ws/lib/limiter.js"(exports2, module2) {
    "use strict";
    var kDone = /* @__PURE__ */ Symbol("kDone");
    var kRun = /* @__PURE__ */ Symbol("kRun");
    var Limiter = class {
      /**
       * Creates a new `Limiter`.
       *
       * @param {Number} [concurrency=Infinity] The maximum number of jobs allowed
       *     to run concurrently
       */
      constructor(concurrency) {
        this[kDone] = () => {
          this.pending--;
          this[kRun]();
        };
        this.concurrency = concurrency || Infinity;
        this.jobs = [];
        this.pending = 0;
      }
      /**
       * Adds a job to the queue.
       *
       * @param {Function} job The job to run
       * @public
       */
      add(job) {
        this.jobs.push(job);
        this[kRun]();
      }
      /**
       * Removes a job from the queue and runs it if possible.
       *
       * @private
       */
      [kRun]() {
        if (this.pending === this.concurrency) return;
        if (this.jobs.length) {
          const job = this.jobs.shift();
          this.pending++;
          job(this[kDone]);
        }
      }
    };
    module2.exports = Limiter;
  }
});

// node_modules/ws/lib/permessage-deflate.js
var require_permessage_deflate = __commonJS({
  "node_modules/ws/lib/permessage-deflate.js"(exports2, module2) {
    "use strict";
    var zlib2 = require("zlib");
    var bufferUtil = require_buffer_util();
    var Limiter = require_limiter();
    var { kStatusCode, NOOP } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    var TRAILER = Buffer.from([0, 0, 255, 255]);
    var kPerMessageDeflate = /* @__PURE__ */ Symbol("permessage-deflate");
    var kTotalLength = /* @__PURE__ */ Symbol("total-length");
    var kCallback = /* @__PURE__ */ Symbol("callback");
    var kBuffers = /* @__PURE__ */ Symbol("buffers");
    var windowBitsRegex = /^(?:[89]|1[0-5])$/;
    var zlibLimiter;
    var PerMessageDeflate2 = class {
      /**
       * Creates a PerMessageDeflate instance.
       *
       * @param {Object} [options] Configuration options
       * @param {(Boolean|Number)} [options.clientMaxWindowBits] Advertise support
       *     for, or request, a custom client window size
       * @param {Boolean} [options.clientNoContextTakeover=false] Advertise/
       *     acknowledge disabling of client context takeover
       * @param {Number} [options.concurrencyLimit=10] The number of concurrent
       *     calls to zlib
       * @param {Boolean} [options.isServer=false] Create the instance in either
       *     server or client mode
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {(Boolean|Number)} [options.serverMaxWindowBits] Request/confirm the
       *     use of a custom server window size
       * @param {Boolean} [options.serverNoContextTakeover=false] Request/accept
       *     disabling of server context takeover
       * @param {Number} [options.threshold=1024] Size (in bytes) below which
       *     messages should not be compressed if context takeover is disabled
       * @param {Object} [options.zlibDeflateOptions] Options to pass to zlib on
       *     deflate
       * @param {Object} [options.zlibInflateOptions] Options to pass to zlib on
       *     inflate
       */
      constructor(options) {
        this._options = options || {};
        this._threshold = this._options.threshold !== void 0 ? this._options.threshold : 1024;
        this._maxPayload = this._options.maxPayload | 0;
        this._isServer = !!this._options.isServer;
        this._deflate = null;
        this._inflate = null;
        this.params = null;
        if (!zlibLimiter) {
          const concurrency = this._options.concurrencyLimit !== void 0 ? this._options.concurrencyLimit : 10;
          zlibLimiter = new Limiter(concurrency);
        }
      }
      /**
       * @type {String}
       */
      static get extensionName() {
        return "permessage-deflate";
      }
      /**
       * Create an extension negotiation offer.
       *
       * @return {Object} Extension parameters
       * @public
       */
      offer() {
        const params = {};
        if (this._options.serverNoContextTakeover) {
          params.server_no_context_takeover = true;
        }
        if (this._options.clientNoContextTakeover) {
          params.client_no_context_takeover = true;
        }
        if (this._options.serverMaxWindowBits) {
          params.server_max_window_bits = this._options.serverMaxWindowBits;
        }
        if (this._options.clientMaxWindowBits) {
          params.client_max_window_bits = this._options.clientMaxWindowBits;
        } else if (this._options.clientMaxWindowBits == null) {
          params.client_max_window_bits = true;
        }
        return params;
      }
      /**
       * Accept an extension negotiation offer/response.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Object} Accepted configuration
       * @public
       */
      accept(configurations) {
        configurations = this.normalizeParams(configurations);
        this.params = this._isServer ? this.acceptAsServer(configurations) : this.acceptAsClient(configurations);
        return this.params;
      }
      /**
       * Releases all resources used by the extension.
       *
       * @public
       */
      cleanup() {
        if (this._inflate) {
          this._inflate.close();
          this._inflate = null;
        }
        if (this._deflate) {
          const callback = this._deflate[kCallback];
          this._deflate.close();
          this._deflate = null;
          if (callback) {
            callback(
              new Error(
                "The deflate stream was closed while data was being processed"
              )
            );
          }
        }
      }
      /**
       *  Accept an extension negotiation offer.
       *
       * @param {Array} offers The extension negotiation offers
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsServer(offers) {
        const opts = this._options;
        const accepted = offers.find((params) => {
          if (opts.serverNoContextTakeover === false && params.server_no_context_takeover || params.server_max_window_bits && (opts.serverMaxWindowBits === false || typeof opts.serverMaxWindowBits === "number" && opts.serverMaxWindowBits > params.server_max_window_bits) || typeof opts.clientMaxWindowBits === "number" && (typeof params.client_max_window_bits === "number" ? opts.clientMaxWindowBits > params.client_max_window_bits : !params.client_max_window_bits)) {
            return false;
          }
          return true;
        });
        if (!accepted) {
          throw new Error("None of the extension offers can be accepted");
        }
        if (opts.serverNoContextTakeover) {
          accepted.server_no_context_takeover = true;
        }
        if (opts.clientNoContextTakeover) {
          accepted.client_no_context_takeover = true;
        }
        if (typeof opts.serverMaxWindowBits === "number") {
          accepted.server_max_window_bits = opts.serverMaxWindowBits;
        }
        if (typeof opts.clientMaxWindowBits === "number") {
          accepted.client_max_window_bits = opts.clientMaxWindowBits;
        } else if (accepted.client_max_window_bits === true || opts.clientMaxWindowBits === false) {
          delete accepted.client_max_window_bits;
        }
        return accepted;
      }
      /**
       * Accept the extension negotiation response.
       *
       * @param {Array} response The extension negotiation response
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsClient(response) {
        if (response.length > 1) {
          throw new Error("Multiple extension negotiation responses");
        }
        const params = response[0];
        if (!params.client_no_context_takeover) {
          if (this._options.clientNoContextTakeover) {
            params.client_no_context_takeover = true;
          }
        } else if (this._options.clientNoContextTakeover === false) {
          throw new Error('Unexpected parameter "client_no_context_takeover"');
        }
        if (this._options.serverNoContextTakeover && !params.server_no_context_takeover) {
          throw new Error('Missing parameter "server_no_context_takeover"');
        }
        if (!params.client_max_window_bits) {
          if (typeof this._options.clientMaxWindowBits === "number") {
            params.client_max_window_bits = this._options.clientMaxWindowBits;
          }
        } else if (this._options.clientMaxWindowBits === false || typeof this._options.clientMaxWindowBits === "number" && params.client_max_window_bits > this._options.clientMaxWindowBits) {
          throw new Error(
            'Unexpected or invalid parameter "client_max_window_bits"'
          );
        }
        if (typeof this._options.serverMaxWindowBits === "number" && (!params.server_max_window_bits || params.server_max_window_bits > this._options.serverMaxWindowBits)) {
          throw new Error('Missing or invalid parameter "server_max_window_bits"');
        }
        return params;
      }
      /**
       * Normalize parameters.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Array} The offers/response with normalized parameters
       * @private
       */
      normalizeParams(configurations) {
        configurations.forEach((params) => {
          Object.keys(params).forEach((key) => {
            let value = params[key];
            if (value.length > 1) {
              throw new Error(`Parameter "${key}" must have only a single value`);
            }
            value = value[0];
            if (key === "client_max_window_bits") {
              if (value !== true) {
                if (!windowBitsRegex.test(value)) {
                  throw new TypeError(
                    `Invalid value for parameter "${key}": ${value}`
                  );
                }
                value = +value;
              } else if (!this._isServer) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else if (key === "server_max_window_bits") {
              if (!windowBitsRegex.test(value)) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
              value = +value;
            } else if (key === "client_no_context_takeover" || key === "server_no_context_takeover") {
              if (value !== true) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else {
              throw new Error(`Unknown parameter "${key}"`);
            }
            params[key] = value;
          });
        });
        return configurations;
      }
      /**
       * Decompress data. Concurrency limited.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      decompress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._decompress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Compress data. Concurrency limited.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      compress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._compress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Decompress data.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _decompress(data, fin, callback) {
        const endpoint = this._isServer ? "client" : "server";
        if (!this._inflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib2.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._inflate = zlib2.createInflateRaw({
            ...this._options.zlibInflateOptions,
            windowBits
          });
          this._inflate[kPerMessageDeflate] = this;
          this._inflate[kTotalLength] = 0;
          this._inflate[kBuffers] = [];
          this._inflate.on("error", inflateOnError);
          this._inflate.on("data", inflateOnData);
        }
        this._inflate[kCallback] = callback;
        this._inflate.write(data);
        if (fin) this._inflate.write(TRAILER);
        this._inflate.flush(() => {
          if (!this._inflate) {
            return;
          }
          const concat = fin ? bufferUtil.concat : bufferUtil.concatSlow;
          const data2 = concat(this._inflate[kBuffers], this._inflate[kTotalLength]);
          if (this._inflate._readableState.endEmitted) {
            this._inflate.close();
            this._inflate = null;
          } else {
            this._inflate[kTotalLength] = 0;
            this._inflate[kBuffers] = [];
            if (fin && this.params[`${endpoint}_no_context_takeover`]) {
              this._inflate.reset();
            }
          }
          callback(null, data2);
        });
      }
      /**
       * Compress data.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _compress(data, fin, callback) {
        const endpoint = this._isServer ? "server" : "client";
        if (!this._deflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib2.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._deflate = zlib2.createDeflateRaw({
            ...this._options.zlibDeflateOptions,
            windowBits
          });
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          this._deflate.on("data", deflateOnData);
        }
        this._deflate[kCallback] = callback;
        this._deflate.write(data);
        this._deflate.flush(zlib2.Z_SYNC_FLUSH, () => {
          if (!this._deflate) {
            return;
          }
          let data2 = bufferUtil.concat(
            this._deflate[kBuffers],
            this._deflate[kTotalLength]
          );
          if (fin) {
            data2 = new FastBuffer(data2.buffer, data2.byteOffset, data2.length - 4);
          }
          this._deflate[kCallback] = null;
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          if (fin && this.params[`${endpoint}_no_context_takeover`]) {
            this._deflate.reset();
          }
          callback(null, data2);
        });
      }
    };
    module2.exports = PerMessageDeflate2;
    function deflateOnData(chunk) {
      this[kBuffers].push(chunk);
      this[kTotalLength] += chunk.length;
    }
    function inflateOnData(chunk) {
      this[kTotalLength] += chunk.length;
      if (this[kPerMessageDeflate]._maxPayload < 1 || this[kTotalLength] <= this[kPerMessageDeflate]._maxPayload) {
        this[kBuffers].push(chunk);
        return;
      }
      this.removeListener("data", inflateOnData);
      this.removeListener("error", inflateOnError);
      this.on("error", NOOP);
      this.close();
      this[kPerMessageDeflate]._inflate = null;
      const err = new RangeError("Max payload size exceeded");
      err.code = "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH";
      err[kStatusCode] = 1009;
      this[kCallback](err);
    }
    function inflateOnError(err) {
      this[kPerMessageDeflate]._inflate = null;
      err[kStatusCode] = 1007;
      this[kCallback](err);
    }
  }
});

// node_modules/ws/lib/validation.js
var require_validation = __commonJS({
  "node_modules/ws/lib/validation.js"(exports2, module2) {
    "use strict";
    var { isUtf8 } = require("buffer");
    var { hasBlob } = require_constants();
    var tokenChars = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 0 - 15
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 16 - 31
      0,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      1,
      1,
      0,
      1,
      1,
      0,
      // 32 - 47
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
      0,
      0,
      0,
      0,
      0,
      0,
      // 48 - 63
      0,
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
      1,
      1,
      1,
      1,
      1,
      // 64 - 79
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
      1,
      0,
      0,
      0,
      1,
      1,
      // 80 - 95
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
      1,
      1,
      1,
      1,
      1,
      1,
      // 96 - 111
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
      1,
      0,
      1,
      0,
      1,
      0
      // 112 - 127
    ];
    function isValidStatusCode(code) {
      return code >= 1e3 && code <= 1014 && code !== 1004 && code !== 1005 && code !== 1006 || code >= 3e3 && code <= 4999;
    }
    function _isValidUTF8(buf) {
      const len = buf.length;
      let i = 0;
      while (i < len) {
        if ((buf[i] & 128) === 0) {
          i++;
        } else if ((buf[i] & 224) === 192) {
          if (i + 1 === len || (buf[i + 1] & 192) !== 128 || (buf[i] & 254) === 192) {
            return false;
          }
          i += 2;
        } else if ((buf[i] & 240) === 224) {
          if (i + 2 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || buf[i] === 224 && (buf[i + 1] & 224) === 128 || // Overlong
          buf[i] === 237 && (buf[i + 1] & 224) === 160) {
            return false;
          }
          i += 3;
        } else if ((buf[i] & 248) === 240) {
          if (i + 3 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || (buf[i + 3] & 192) !== 128 || buf[i] === 240 && (buf[i + 1] & 240) === 128 || // Overlong
          buf[i] === 244 && buf[i + 1] > 143 || buf[i] > 244) {
            return false;
          }
          i += 4;
        } else {
          return false;
        }
      }
      return true;
    }
    function isBlob(value) {
      return hasBlob && typeof value === "object" && typeof value.arrayBuffer === "function" && typeof value.type === "string" && typeof value.stream === "function" && (value[Symbol.toStringTag] === "Blob" || value[Symbol.toStringTag] === "File");
    }
    module2.exports = {
      isBlob,
      isValidStatusCode,
      isValidUTF8: _isValidUTF8,
      tokenChars
    };
    if (isUtf8) {
      module2.exports.isValidUTF8 = function(buf) {
        return buf.length < 24 ? _isValidUTF8(buf) : isUtf8(buf);
      };
    } else if (!process.env.WS_NO_UTF_8_VALIDATE) {
      try {
        const isValidUTF8 = require("utf-8-validate");
        module2.exports.isValidUTF8 = function(buf) {
          return buf.length < 32 ? _isValidUTF8(buf) : isValidUTF8(buf);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/receiver.js
var require_receiver = __commonJS({
  "node_modules/ws/lib/receiver.js"(exports2, module2) {
    "use strict";
    var { Writable } = require("stream");
    var PerMessageDeflate2 = require_permessage_deflate();
    var {
      BINARY_TYPES,
      EMPTY_BUFFER,
      kStatusCode,
      kWebSocket
    } = require_constants();
    var { concat, toArrayBuffer, unmask } = require_buffer_util();
    var { isValidStatusCode, isValidUTF8 } = require_validation();
    var FastBuffer = Buffer[Symbol.species];
    var GET_INFO = 0;
    var GET_PAYLOAD_LENGTH_16 = 1;
    var GET_PAYLOAD_LENGTH_64 = 2;
    var GET_MASK = 3;
    var GET_DATA = 4;
    var INFLATING = 5;
    var DEFER_EVENT = 6;
    var Receiver2 = class extends Writable {
      /**
       * Creates a Receiver instance.
       *
       * @param {Object} [options] Options object
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {String} [options.binaryType=nodebuffer] The type for binary data
       * @param {Object} [options.extensions] An object containing the negotiated
       *     extensions
       * @param {Boolean} [options.isServer=false] Specifies whether to operate in
       *     client or server mode
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       */
      constructor(options = {}) {
        super();
        this._allowSynchronousEvents = options.allowSynchronousEvents !== void 0 ? options.allowSynchronousEvents : true;
        this._binaryType = options.binaryType || BINARY_TYPES[0];
        this._extensions = options.extensions || {};
        this._isServer = !!options.isServer;
        this._maxBufferedChunks = options.maxBufferedChunks | 0;
        this._maxFragments = options.maxFragments | 0;
        this._maxPayload = options.maxPayload | 0;
        this._skipUTF8Validation = !!options.skipUTF8Validation;
        this[kWebSocket] = void 0;
        this._bufferedBytes = 0;
        this._buffers = [];
        this._headIndex = 0;
        this._compressed = false;
        this._payloadLength = 0;
        this._mask = void 0;
        this._fragmented = 0;
        this._masked = false;
        this._fin = false;
        this._opcode = 0;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._numFragments = 0;
        this._fragments = [];
        this._errored = false;
        this._loop = false;
        this._state = GET_INFO;
      }
      /**
       * Implements `Writable.prototype._write()`.
       *
       * @param {Buffer} chunk The chunk of data to write
       * @param {String} encoding The character encoding of `chunk`
       * @param {Function} cb Callback
       * @private
       */
      _write(chunk, encoding, cb) {
        if (this._errored || this._opcode === 8 && this._state === GET_INFO) {
          cb();
          return;
        }
        if (this._maxBufferedChunks > 0 && this._buffers.length >= this._maxBufferedChunks) {
          cb(
            this.createError(
              RangeError,
              "Too many buffered chunks",
              false,
              1008,
              "WS_ERR_TOO_MANY_BUFFERED_PARTS"
            )
          );
          return;
        }
        this._bufferedBytes += chunk.length;
        this._buffers.push(chunk);
        this.startLoop(cb);
      }
      /**
       * Consumes `n` bytes from the buffered data.
       *
       * @param {Number} n The number of bytes to consume
       * @return {Buffer} The consumed bytes
       * @private
       */
      consume(n2) {
        this._bufferedBytes -= n2;
        const head = this._buffers[this._headIndex];
        if (n2 === head.length) {
          this._headIndex++;
          if (!this._fin && !this._compressed && this._state === GET_DATA && head.length !== head.buffer.byteLength) {
            const dst2 = Buffer.allocUnsafeSlow(n2);
            dst2.set(head);
            return dst2;
          }
          return head;
        }
        if (n2 < head.length) {
          this._buffers[this._headIndex] = new FastBuffer(
            head.buffer,
            head.byteOffset + n2,
            head.length - n2
          );
          if (!this._fin && !this._compressed && this._state === GET_DATA) {
            const dst2 = Buffer.allocUnsafeSlow(n2);
            dst2.set(new Uint8Array(head.buffer, head.byteOffset, n2));
            return dst2;
          }
          return new FastBuffer(head.buffer, head.byteOffset, n2);
        }
        let dst;
        if (!this._fin && !this._compressed && this._state === GET_DATA) {
          dst = Buffer.allocUnsafeSlow(n2);
        } else {
          dst = Buffer.allocUnsafe(n2);
        }
        do {
          const buf = this._buffers[this._headIndex];
          const offset = dst.length - n2;
          if (n2 >= buf.length) {
            dst.set(buf, offset);
            this._headIndex++;
          } else {
            dst.set(new Uint8Array(buf.buffer, buf.byteOffset, n2), offset);
            this._buffers[this._headIndex] = new FastBuffer(
              buf.buffer,
              buf.byteOffset + n2,
              buf.length - n2
            );
          }
          n2 -= buf.length;
        } while (n2 > 0);
        return dst;
      }
      /**
       * Flushes already consumed buffers.
       *
       * @private
       */
      flushConsumedBuffers() {
        if (this._headIndex === 0) return;
        this._buffers.splice(0, this._headIndex);
        this._headIndex = 0;
      }
      /**
       * Starts the parsing loop.
       *
       * @param {Function} cb Callback
       * @private
       */
      startLoop(cb) {
        this._loop = true;
        do {
          switch (this._state) {
            case GET_INFO:
              this.getInfo(cb);
              break;
            case GET_PAYLOAD_LENGTH_16:
              this.getPayloadLength16(cb);
              break;
            case GET_PAYLOAD_LENGTH_64:
              this.getPayloadLength64(cb);
              break;
            case GET_MASK:
              this.getMask();
              break;
            case GET_DATA:
              this.getData(cb);
              break;
            case INFLATING:
            case DEFER_EVENT:
              this.flushConsumedBuffers();
              this._loop = false;
              return;
          }
        } while (this._loop);
        this.flushConsumedBuffers();
        if (!this._errored) cb();
      }
      /**
       * Reads the first two bytes of a frame.
       *
       * @param {Function} cb Callback
       * @private
       */
      getInfo(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        let buf = this._buffers[this._headIndex];
        if (buf.length > 2) {
          this._bufferedBytes -= 2;
          this._buffers[this._headIndex] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + 2,
            buf.length - 2
          );
        } else {
          buf = this.consume(2);
        }
        if ((buf[0] & 48) !== 0) {
          const error = this.createError(
            RangeError,
            "RSV2 and RSV3 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_2_3"
          );
          cb(error);
          return;
        }
        const compressed = (buf[0] & 64) === 64;
        if (compressed && !this._extensions[PerMessageDeflate2.extensionName]) {
          const error = this.createError(
            RangeError,
            "RSV1 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_1"
          );
          cb(error);
          return;
        }
        this._fin = (buf[0] & 128) === 128;
        this._opcode = buf[0] & 15;
        this._payloadLength = buf[1] & 127;
        if (this._opcode === 0) {
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (!this._fragmented) {
            const error = this.createError(
              RangeError,
              "invalid opcode 0",
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._opcode = this._fragmented;
        } else if (this._opcode === 1 || this._opcode === 2) {
          if (this._fragmented) {
            const error = this.createError(
              RangeError,
              `invalid opcode ${this._opcode}`,
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._compressed = compressed;
        } else if (this._opcode > 7 && this._opcode < 11) {
          if (!this._fin) {
            const error = this.createError(
              RangeError,
              "FIN must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_FIN"
            );
            cb(error);
            return;
          }
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (this._payloadLength > 125 || this._opcode === 8 && this._payloadLength === 1) {
            const error = this.createError(
              RangeError,
              `invalid payload length ${this._payloadLength}`,
              true,
              1002,
              "WS_ERR_INVALID_CONTROL_PAYLOAD_LENGTH"
            );
            cb(error);
            return;
          }
        } else {
          const error = this.createError(
            RangeError,
            `invalid opcode ${this._opcode}`,
            true,
            1002,
            "WS_ERR_INVALID_OPCODE"
          );
          cb(error);
          return;
        }
        if (!this._fin && !this._fragmented) this._fragmented = this._opcode;
        this._masked = (buf[1] & 128) === 128;
        if (this._isServer) {
          if (!this._masked) {
            const error = this.createError(
              RangeError,
              "MASK must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_MASK"
            );
            cb(error);
            return;
          }
        } else if (this._masked) {
          const error = this.createError(
            RangeError,
            "MASK must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_MASK"
          );
          cb(error);
          return;
        }
        if (this._payloadLength === 126) this._state = GET_PAYLOAD_LENGTH_16;
        else if (this._payloadLength === 127) this._state = GET_PAYLOAD_LENGTH_64;
        else this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+16).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength16(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        this._payloadLength = this.consume(2).readUInt16BE(0);
        this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+64).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength64(cb) {
        if (this._bufferedBytes < 8) {
          this._loop = false;
          return;
        }
        const buf = this.consume(8);
        const num = buf.readUInt32BE(0);
        if (num > Math.pow(2, 53 - 32) - 1) {
          const error = this.createError(
            RangeError,
            "Unsupported WebSocket frame: payload length > 2^53 - 1",
            false,
            1009,
            "WS_ERR_UNSUPPORTED_DATA_PAYLOAD_LENGTH"
          );
          cb(error);
          return;
        }
        this._payloadLength = num * Math.pow(2, 32) + buf.readUInt32BE(4);
        this.haveLength(cb);
      }
      /**
       * Payload length has been read.
       *
       * @param {Function} cb Callback
       * @private
       */
      haveLength(cb) {
        if (this._payloadLength && this._opcode < 8) {
          this._totalPayloadLength += this._payloadLength;
          if (this._totalPayloadLength > this._maxPayload && this._maxPayload > 0) {
            const error = this.createError(
              RangeError,
              "Max payload size exceeded",
              false,
              1009,
              "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
            );
            cb(error);
            return;
          }
        }
        if (this._masked) this._state = GET_MASK;
        else this._state = GET_DATA;
      }
      /**
       * Reads mask bytes.
       *
       * @private
       */
      getMask() {
        if (this._bufferedBytes < 4) {
          this._loop = false;
          return;
        }
        this._mask = this.consume(4);
        this._state = GET_DATA;
      }
      /**
       * Reads data bytes.
       *
       * @param {Function} cb Callback
       * @private
       */
      getData(cb) {
        let data = EMPTY_BUFFER;
        if (this._payloadLength) {
          if (this._bufferedBytes < this._payloadLength) {
            this._loop = false;
            return;
          }
          data = this.consume(this._payloadLength);
          if (this._masked && (this._mask[0] | this._mask[1] | this._mask[2] | this._mask[3]) !== 0) {
            unmask(data, this._mask);
          }
        }
        this._mask = void 0;
        if (this._opcode > 7) {
          this.controlMessage(data, cb);
          return;
        }
        if (this._maxFragments > 0 && ++this._numFragments > this._maxFragments) {
          const error = this.createError(
            RangeError,
            "Too many message fragments",
            false,
            1008,
            "WS_ERR_TOO_MANY_BUFFERED_PARTS"
          );
          cb(error);
          return;
        }
        if (this._compressed) {
          this._state = INFLATING;
          this.decompress(data, cb);
          return;
        }
        if (data.length) {
          this._messageLength = this._totalPayloadLength;
          this._fragments.push(data);
        }
        this.dataMessage(cb);
      }
      /**
       * Decompresses data.
       *
       * @param {Buffer} data Compressed data
       * @param {Function} cb Callback
       * @private
       */
      decompress(data, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        perMessageDeflate.decompress(data, this._fin, (err, buf) => {
          if (err) return cb(err);
          if (buf.length) {
            this._messageLength += buf.length;
            if (this._messageLength > this._maxPayload && this._maxPayload > 0) {
              const error = this.createError(
                RangeError,
                "Max payload size exceeded",
                false,
                1009,
                "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
              );
              cb(error);
              return;
            }
            this._fragments.push(buf);
          }
          this.dataMessage(cb);
          if (this._state === GET_INFO) this.startLoop(cb);
        });
      }
      /**
       * Handles a data message.
       *
       * @param {Function} cb Callback
       * @private
       */
      dataMessage(cb) {
        if (!this._fin) {
          this._state = GET_INFO;
          return;
        }
        const messageLength = this._messageLength;
        const fragments = this._fragments;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._fragmented = 0;
        this._numFragments = 0;
        this._fragments = [];
        if (this._opcode === 2) {
          let data;
          if (this._binaryType === "nodebuffer") {
            data = concat(fragments, messageLength);
          } else if (this._binaryType === "arraybuffer") {
            data = toArrayBuffer(concat(fragments, messageLength));
          } else if (this._binaryType === "blob") {
            data = new Blob(fragments);
          } else {
            data = fragments;
          }
          if (this._allowSynchronousEvents) {
            this.emit("message", data, true);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", data, true);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        } else {
          const buf = concat(fragments, messageLength);
          if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
            const error = this.createError(
              Error,
              "invalid UTF-8 sequence",
              true,
              1007,
              "WS_ERR_INVALID_UTF8"
            );
            cb(error);
            return;
          }
          if (this._state === INFLATING || this._allowSynchronousEvents) {
            this.emit("message", buf, false);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", buf, false);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        }
      }
      /**
       * Handles a control message.
       *
       * @param {Buffer} data Data to handle
       * @return {(Error|RangeError|undefined)} A possible error
       * @private
       */
      controlMessage(data, cb) {
        if (this._opcode === 8) {
          if (data.length === 0) {
            this._loop = false;
            this.emit("conclude", 1005, EMPTY_BUFFER);
            this.end();
          } else {
            const code = data.readUInt16BE(0);
            if (!isValidStatusCode(code)) {
              const error = this.createError(
                RangeError,
                `invalid status code ${code}`,
                true,
                1002,
                "WS_ERR_INVALID_CLOSE_CODE"
              );
              cb(error);
              return;
            }
            const buf = new FastBuffer(
              data.buffer,
              data.byteOffset + 2,
              data.length - 2
            );
            if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
              const error = this.createError(
                Error,
                "invalid UTF-8 sequence",
                true,
                1007,
                "WS_ERR_INVALID_UTF8"
              );
              cb(error);
              return;
            }
            this._loop = false;
            this.emit("conclude", code, buf);
            this.end();
          }
          this._state = GET_INFO;
          return;
        }
        if (this._allowSynchronousEvents) {
          this.emit(this._opcode === 9 ? "ping" : "pong", data);
          this._state = GET_INFO;
        } else {
          this._state = DEFER_EVENT;
          setImmediate(() => {
            this.emit(this._opcode === 9 ? "ping" : "pong", data);
            this._state = GET_INFO;
            this.startLoop(cb);
          });
        }
      }
      /**
       * Builds an error object.
       *
       * @param {function(new:Error|RangeError)} ErrorCtor The error constructor
       * @param {String} message The error message
       * @param {Boolean} prefix Specifies whether or not to add a default prefix to
       *     `message`
       * @param {Number} statusCode The status code
       * @param {String} errorCode The exposed error code
       * @return {(Error|RangeError)} The error
       * @private
       */
      createError(ErrorCtor, message, prefix, statusCode, errorCode) {
        this._loop = false;
        this._errored = true;
        const err = new ErrorCtor(
          prefix ? `Invalid WebSocket frame: ${message}` : message
        );
        Error.captureStackTrace(err, this.createError);
        err.code = errorCode;
        err[kStatusCode] = statusCode;
        return err;
      }
    };
    module2.exports = Receiver2;
  }
});

// node_modules/ws/lib/sender.js
var require_sender = __commonJS({
  "node_modules/ws/lib/sender.js"(exports2, module2) {
    "use strict";
    var { Duplex } = require("stream");
    var { randomFillSync } = require("crypto");
    var {
      types: { isUint8Array }
    } = require("util");
    var PerMessageDeflate2 = require_permessage_deflate();
    var { EMPTY_BUFFER, kWebSocket, NOOP } = require_constants();
    var { isBlob, isValidStatusCode } = require_validation();
    var { mask: applyMask, toBuffer } = require_buffer_util();
    var kByteLength = /* @__PURE__ */ Symbol("kByteLength");
    var maskBuffer = Buffer.alloc(4);
    var RANDOM_POOL_SIZE = 8 * 1024;
    var randomPool;
    var randomPoolPointer = RANDOM_POOL_SIZE;
    var DEFAULT = 0;
    var DEFLATING = 1;
    var GET_BLOB_DATA = 2;
    var Sender2 = class _Sender {
      /**
       * Creates a Sender instance.
       *
       * @param {Duplex} socket The connection socket
       * @param {Object} [extensions] An object containing the negotiated extensions
       * @param {Function} [generateMask] The function used to generate the masking
       *     key
       */
      constructor(socket, extensions, generateMask) {
        this._extensions = extensions || {};
        if (generateMask) {
          this._generateMask = generateMask;
          this._maskBuffer = Buffer.alloc(4);
        }
        this._socket = socket;
        this._firstFragment = true;
        this._compress = false;
        this._bufferedBytes = 0;
        this._queue = [];
        this._state = DEFAULT;
        this.onerror = NOOP;
        this[kWebSocket] = void 0;
      }
      /**
       * Frames a piece of data according to the HyBi WebSocket protocol.
       *
       * @param {(Buffer|String)} data The data to frame
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @return {(Buffer|String)[]} The framed data
       * @public
       */
      static frame(data, options) {
        let mask;
        let merge = false;
        let offset = 2;
        let skipMasking = false;
        if (options.mask) {
          mask = options.maskBuffer || maskBuffer;
          if (options.generateMask) {
            options.generateMask(mask);
          } else {
            if (randomPoolPointer === RANDOM_POOL_SIZE) {
              if (randomPool === void 0) {
                randomPool = Buffer.alloc(RANDOM_POOL_SIZE);
              }
              randomFillSync(randomPool, 0, RANDOM_POOL_SIZE);
              randomPoolPointer = 0;
            }
            mask[0] = randomPool[randomPoolPointer++];
            mask[1] = randomPool[randomPoolPointer++];
            mask[2] = randomPool[randomPoolPointer++];
            mask[3] = randomPool[randomPoolPointer++];
          }
          skipMasking = (mask[0] | mask[1] | mask[2] | mask[3]) === 0;
          offset = 6;
        }
        let dataLength;
        if (typeof data === "string") {
          if ((!options.mask || skipMasking) && options[kByteLength] !== void 0) {
            dataLength = options[kByteLength];
          } else {
            data = Buffer.from(data);
            dataLength = data.length;
          }
        } else {
          dataLength = data.length;
          merge = options.mask && options.readOnly && !skipMasking;
        }
        let payloadLength = dataLength;
        if (dataLength >= 65536) {
          offset += 8;
          payloadLength = 127;
        } else if (dataLength > 125) {
          offset += 2;
          payloadLength = 126;
        }
        const target = Buffer.allocUnsafe(merge ? dataLength + offset : offset);
        target[0] = options.fin ? options.opcode | 128 : options.opcode;
        if (options.rsv1) target[0] |= 64;
        target[1] = payloadLength;
        if (payloadLength === 126) {
          target.writeUInt16BE(dataLength, 2);
        } else if (payloadLength === 127) {
          target[2] = target[3] = 0;
          target.writeUIntBE(dataLength, 4, 6);
        }
        if (!options.mask) {
          return dataLength ? [target, data] : [target];
        }
        target[1] |= 128;
        target[offset - 4] = mask[0];
        target[offset - 3] = mask[1];
        target[offset - 2] = mask[2];
        target[offset - 1] = mask[3];
        if (!dataLength) return [target];
        if (skipMasking) return [target, data];
        if (merge) {
          applyMask(data, mask, target, offset, dataLength);
          return [target];
        }
        applyMask(data, mask, data, 0, dataLength);
        return [target, data];
      }
      /**
       * Sends a close message to the other peer.
       *
       * @param {Number} [code] The status code component of the body
       * @param {(String|Buffer)} [data] The message component of the body
       * @param {Boolean} [mask=false] Specifies whether or not to mask the message
       * @param {Function} [cb] Callback
       * @public
       */
      close(code, data, mask, cb) {
        let buf;
        if (code === void 0) {
          buf = EMPTY_BUFFER;
        } else if (typeof code !== "number" || !isValidStatusCode(code)) {
          throw new TypeError("First argument must be a valid error code number");
        } else if (data === void 0 || !data.length) {
          buf = Buffer.allocUnsafe(2);
          buf.writeUInt16BE(code, 0);
        } else {
          const length = Buffer.byteLength(data);
          if (length > 123) {
            throw new RangeError("The message must not be greater than 123 bytes");
          }
          buf = Buffer.allocUnsafe(2 + length);
          buf.writeUInt16BE(code, 0);
          if (typeof data === "string") {
            buf.write(data, 2);
          } else if (isUint8Array(data)) {
            buf.set(data, 2);
          } else {
            throw new TypeError("Second argument must be a string or a Uint8Array");
          }
        }
        const options = {
          [kByteLength]: buf.length,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 8,
          readOnly: false,
          rsv1: false
        };
        if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, buf, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(buf, options), cb);
        }
      }
      /**
       * Sends a ping message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      ping(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 9,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a pong message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      pong(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 10,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a data message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Object} options Options object
       * @param {Boolean} [options.binary=false] Specifies whether `data` is binary
       *     or text
       * @param {Boolean} [options.compress=false] Specifies whether or not to
       *     compress `data`
       * @param {Boolean} [options.fin=false] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Function} [cb] Callback
       * @public
       */
      send(data, options, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        let opcode = options.binary ? 2 : 1;
        let rsv1 = options.compress;
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (this._firstFragment) {
          this._firstFragment = false;
          if (rsv1 && perMessageDeflate && perMessageDeflate.params[perMessageDeflate._isServer ? "server_no_context_takeover" : "client_no_context_takeover"]) {
            rsv1 = byteLength >= perMessageDeflate._threshold;
          }
          this._compress = rsv1;
        } else {
          rsv1 = false;
          opcode = 0;
        }
        if (options.fin) this._firstFragment = true;
        const opts = {
          [kByteLength]: byteLength,
          fin: options.fin,
          generateMask: this._generateMask,
          mask: options.mask,
          maskBuffer: this._maskBuffer,
          opcode,
          readOnly,
          rsv1
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, this._compress, opts, cb]);
          } else {
            this.getBlobData(data, this._compress, opts, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, this._compress, opts, cb]);
        } else {
          this.dispatch(data, this._compress, opts, cb);
        }
      }
      /**
       * Gets the contents of a blob as binary data.
       *
       * @param {Blob} blob The blob
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     the data
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      getBlobData(blob, compress, options, cb) {
        this._bufferedBytes += options[kByteLength];
        this._state = GET_BLOB_DATA;
        blob.arrayBuffer().then((arrayBuffer) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while the blob was being read"
            );
            process.nextTick(callCallbacks, this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          const data = toBuffer(arrayBuffer);
          if (!compress) {
            this._state = DEFAULT;
            this.sendFrame(_Sender.frame(data, options), cb);
            this.dequeue();
          } else {
            this.dispatch(data, compress, options, cb);
          }
        }).catch((err) => {
          process.nextTick(onError, this, err, cb);
        });
      }
      /**
       * Dispatches a message.
       *
       * @param {(Buffer|String)} data The message to send
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     `data`
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      dispatch(data, compress, options, cb) {
        if (!compress) {
          this.sendFrame(_Sender.frame(data, options), cb);
          return;
        }
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        this._bufferedBytes += options[kByteLength];
        this._state = DEFLATING;
        perMessageDeflate.compress(data, options.fin, (_, buf) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while data was being compressed"
            );
            callCallbacks(this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          this._state = DEFAULT;
          options.readOnly = false;
          this.sendFrame(_Sender.frame(buf, options), cb);
          this.dequeue();
        });
      }
      /**
       * Executes queued send operations.
       *
       * @private
       */
      dequeue() {
        while (this._state === DEFAULT && this._queue.length) {
          const params = this._queue.shift();
          this._bufferedBytes -= params[3][kByteLength];
          Reflect.apply(params[0], this, params.slice(1));
        }
      }
      /**
       * Enqueues a send operation.
       *
       * @param {Array} params Send operation parameters.
       * @private
       */
      enqueue(params) {
        this._bufferedBytes += params[3][kByteLength];
        this._queue.push(params);
      }
      /**
       * Sends a frame.
       *
       * @param {(Buffer | String)[]} list The frame to send
       * @param {Function} [cb] Callback
       * @private
       */
      sendFrame(list, cb) {
        if (list.length === 2) {
          this._socket.cork();
          this._socket.write(list[0]);
          this._socket.write(list[1], cb);
          this._socket.uncork();
        } else {
          this._socket.write(list[0], cb);
        }
      }
    };
    module2.exports = Sender2;
    function callCallbacks(sender, err, cb) {
      if (typeof cb === "function") cb(err);
      for (let i = 0; i < sender._queue.length; i++) {
        const params = sender._queue[i];
        const callback = params[params.length - 1];
        if (typeof callback === "function") callback(err);
      }
    }
    function onError(sender, err, cb) {
      callCallbacks(sender, err, cb);
      sender.onerror(err);
    }
  }
});

// node_modules/ws/lib/event-target.js
var require_event_target = __commonJS({
  "node_modules/ws/lib/event-target.js"(exports2, module2) {
    "use strict";
    var { kForOnEventAttribute, kListener } = require_constants();
    var kCode = /* @__PURE__ */ Symbol("kCode");
    var kData = /* @__PURE__ */ Symbol("kData");
    var kError = /* @__PURE__ */ Symbol("kError");
    var kMessage = /* @__PURE__ */ Symbol("kMessage");
    var kReason = /* @__PURE__ */ Symbol("kReason");
    var kTarget = /* @__PURE__ */ Symbol("kTarget");
    var kType = /* @__PURE__ */ Symbol("kType");
    var kWasClean = /* @__PURE__ */ Symbol("kWasClean");
    var Event = class {
      /**
       * Create a new `Event`.
       *
       * @param {String} type The name of the event
       * @throws {TypeError} If the `type` argument is not specified
       */
      constructor(type) {
        this[kTarget] = null;
        this[kType] = type;
      }
      /**
       * @type {*}
       */
      get target() {
        return this[kTarget];
      }
      /**
       * @type {String}
       */
      get type() {
        return this[kType];
      }
    };
    Object.defineProperty(Event.prototype, "target", { enumerable: true });
    Object.defineProperty(Event.prototype, "type", { enumerable: true });
    var CloseEvent = class extends Event {
      /**
       * Create a new `CloseEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {Number} [options.code=0] The status code explaining why the
       *     connection was closed
       * @param {String} [options.reason=''] A human-readable string explaining why
       *     the connection was closed
       * @param {Boolean} [options.wasClean=false] Indicates whether or not the
       *     connection was cleanly closed
       */
      constructor(type, options = {}) {
        super(type);
        this[kCode] = options.code === void 0 ? 0 : options.code;
        this[kReason] = options.reason === void 0 ? "" : options.reason;
        this[kWasClean] = options.wasClean === void 0 ? false : options.wasClean;
      }
      /**
       * @type {Number}
       */
      get code() {
        return this[kCode];
      }
      /**
       * @type {String}
       */
      get reason() {
        return this[kReason];
      }
      /**
       * @type {Boolean}
       */
      get wasClean() {
        return this[kWasClean];
      }
    };
    Object.defineProperty(CloseEvent.prototype, "code", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "reason", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "wasClean", { enumerable: true });
    var ErrorEvent = class extends Event {
      /**
       * Create a new `ErrorEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.error=null] The error that generated this event
       * @param {String} [options.message=''] The error message
       */
      constructor(type, options = {}) {
        super(type);
        this[kError] = options.error === void 0 ? null : options.error;
        this[kMessage] = options.message === void 0 ? "" : options.message;
      }
      /**
       * @type {*}
       */
      get error() {
        return this[kError];
      }
      /**
       * @type {String}
       */
      get message() {
        return this[kMessage];
      }
    };
    Object.defineProperty(ErrorEvent.prototype, "error", { enumerable: true });
    Object.defineProperty(ErrorEvent.prototype, "message", { enumerable: true });
    var MessageEvent = class extends Event {
      /**
       * Create a new `MessageEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.data=null] The message content
       */
      constructor(type, options = {}) {
        super(type);
        this[kData] = options.data === void 0 ? null : options.data;
      }
      /**
       * @type {*}
       */
      get data() {
        return this[kData];
      }
    };
    Object.defineProperty(MessageEvent.prototype, "data", { enumerable: true });
    var EventTarget = {
      /**
       * Register an event listener.
       *
       * @param {String} type A string representing the event type to listen for
       * @param {(Function|Object)} handler The listener to add
       * @param {Object} [options] An options object specifies characteristics about
       *     the event listener
       * @param {Boolean} [options.once=false] A `Boolean` indicating that the
       *     listener should be invoked at most once after being added. If `true`,
       *     the listener would be automatically removed when invoked.
       * @public
       */
      addEventListener(type, handler, options = {}) {
        for (const listener of this.listeners(type)) {
          if (!options[kForOnEventAttribute] && listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            return;
          }
        }
        let wrapper;
        if (type === "message") {
          wrapper = function onMessage(data, isBinary) {
            const event = new MessageEvent("message", {
              data: isBinary ? data : data.toString()
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "close") {
          wrapper = function onClose(code, message) {
            const event = new CloseEvent("close", {
              code,
              reason: message.toString(),
              wasClean: this._closeFrameReceived && this._closeFrameSent
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "error") {
          wrapper = function onError(error) {
            const event = new ErrorEvent("error", {
              error,
              message: error.message
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "open") {
          wrapper = function onOpen() {
            const event = new Event("open");
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else {
          return;
        }
        wrapper[kForOnEventAttribute] = !!options[kForOnEventAttribute];
        wrapper[kListener] = handler;
        if (options.once) {
          this.once(type, wrapper);
        } else {
          this.on(type, wrapper);
        }
      },
      /**
       * Remove an event listener.
       *
       * @param {String} type A string representing the event type to remove
       * @param {(Function|Object)} handler The listener to remove
       * @public
       */
      removeEventListener(type, handler) {
        for (const listener of this.listeners(type)) {
          if (listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            this.removeListener(type, listener);
            break;
          }
        }
      }
    };
    module2.exports = {
      CloseEvent,
      ErrorEvent,
      Event,
      EventTarget,
      MessageEvent
    };
    function callListener(listener, thisArg, event) {
      if (typeof listener === "object" && listener.handleEvent) {
        listener.handleEvent.call(listener, event);
      } else {
        listener.call(thisArg, event);
      }
    }
  }
});

// node_modules/ws/lib/extension.js
var require_extension = __commonJS({
  "node_modules/ws/lib/extension.js"(exports2, module2) {
    "use strict";
    var { tokenChars } = require_validation();
    function push(dest, name, elem) {
      if (dest[name] === void 0) dest[name] = [elem];
      else dest[name].push(elem);
    }
    function parse(header) {
      const offers = /* @__PURE__ */ Object.create(null);
      let params = /* @__PURE__ */ Object.create(null);
      let mustUnescape = false;
      let isEscaping = false;
      let inQuotes = false;
      let extensionName;
      let paramName;
      let start = -1;
      let code = -1;
      let end = -1;
      let i = 0;
      for (; i < header.length; i++) {
        code = header.charCodeAt(i);
        if (extensionName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (i !== 0 && (code === 32 || code === 9)) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            const name = header.slice(start, end);
            if (code === 44) {
              push(offers, name, params);
              params = /* @__PURE__ */ Object.create(null);
            } else {
              extensionName = name;
            }
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else if (paramName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (code === 32 || code === 9) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            push(params, header.slice(start, end), true);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            start = end = -1;
          } else if (code === 61 && start !== -1 && end === -1) {
            paramName = header.slice(start, i);
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else {
          if (isEscaping) {
            if (tokenChars[code] !== 1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (start === -1) start = i;
            else if (!mustUnescape) mustUnescape = true;
            isEscaping = false;
          } else if (inQuotes) {
            if (tokenChars[code] === 1) {
              if (start === -1) start = i;
            } else if (code === 34 && start !== -1) {
              inQuotes = false;
              end = i;
            } else if (code === 92) {
              isEscaping = true;
            } else {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
          } else if (code === 34 && header.charCodeAt(i - 1) === 61) {
            inQuotes = true;
          } else if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (start !== -1 && (code === 32 || code === 9)) {
            if (end === -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            let value = header.slice(start, end);
            if (mustUnescape) {
              value = value.replace(/\\/g, "");
              mustUnescape = false;
            }
            push(params, paramName, value);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            paramName = void 0;
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        }
      }
      if (start === -1 || inQuotes || code === 32 || code === 9) {
        throw new SyntaxError("Unexpected end of input");
      }
      if (end === -1) end = i;
      const token = header.slice(start, end);
      if (extensionName === void 0) {
        push(offers, token, params);
      } else {
        if (paramName === void 0) {
          push(params, token, true);
        } else if (mustUnescape) {
          push(params, paramName, token.replace(/\\/g, ""));
        } else {
          push(params, paramName, token);
        }
        push(offers, extensionName, params);
      }
      return offers;
    }
    function format(extensions) {
      return Object.keys(extensions).map((extension2) => {
        let configurations = extensions[extension2];
        if (!Array.isArray(configurations)) configurations = [configurations];
        return configurations.map((params) => {
          return [extension2].concat(
            Object.keys(params).map((k) => {
              let values = params[k];
              if (!Array.isArray(values)) values = [values];
              return values.map((v) => v === true ? k : `${k}=${v}`).join("; ");
            })
          ).join("; ");
        }).join(", ");
      }).join(", ");
    }
    module2.exports = { format, parse };
  }
});

// node_modules/ws/lib/websocket.js
var require_websocket = __commonJS({
  "node_modules/ws/lib/websocket.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events");
    var https = require("https");
    var http2 = require("http");
    var net = require("net");
    var querystring = require("querystring");
    var tls = require("tls");
    var { randomBytes, createHash } = require("crypto");
    var { Duplex, Readable } = require("stream");
    var { URL: URL2 } = require("url");
    var PerMessageDeflate2 = require_permessage_deflate();
    var Receiver2 = require_receiver();
    var Sender2 = require_sender();
    var { isBlob } = require_validation();
    var {
      BINARY_TYPES,
      CLOSE_TIMEOUT,
      EMPTY_BUFFER,
      GUID,
      kForOnEventAttribute,
      kListener,
      kStatusCode,
      kWebSocket,
      NOOP
    } = require_constants();
    var {
      EventTarget: { addEventListener, removeEventListener }
    } = require_event_target();
    var { format, parse } = require_extension();
    var { toBuffer } = require_buffer_util();
    var kAborted = /* @__PURE__ */ Symbol("kAborted");
    var protocolVersions = [8, 13];
    var readyStates = ["CONNECTING", "OPEN", "CLOSING", "CLOSED"];
    var subprotocolRegex = /^[!#$%&'*+\-.0-9A-Z^_`|a-z~]+$/;
    var WebSocket2 = class _WebSocket extends EventEmitter {
      /**
       * Create a new `WebSocket`.
       *
       * @param {(String|URL)} address The URL to which to connect
       * @param {(String|String[])} [protocols] The subprotocols
       * @param {Object} [options] Connection options
       */
      constructor(address, protocols, options) {
        super();
        this._binaryType = BINARY_TYPES[0];
        this._closeCode = 1006;
        this._closeFrameReceived = false;
        this._closeFrameSent = false;
        this._closeMessage = EMPTY_BUFFER;
        this._closeTimer = null;
        this._errorEmitted = false;
        this._extensions = {};
        this._paused = false;
        this._protocol = "";
        this._readyState = _WebSocket.CONNECTING;
        this._receiver = null;
        this._sender = null;
        this._socket = null;
        if (address !== null) {
          this._bufferedAmount = 0;
          this._isServer = false;
          this._redirects = 0;
          if (protocols === void 0) {
            if (!options || options.protocols === void 0) {
              protocols = [];
            } else if (Array.isArray(options.protocols)) {
              protocols = options.protocols;
            } else {
              protocols = [options.protocols];
            }
          } else if (!Array.isArray(protocols)) {
            if (typeof protocols === "object" && protocols !== null) {
              options = protocols;
              if (options.protocols === void 0) {
                protocols = [];
              } else if (Array.isArray(options.protocols)) {
                protocols = options.protocols;
              } else {
                protocols = [options.protocols];
              }
            } else {
              protocols = [protocols];
            }
          }
          options = initAsClient(this, address, protocols, options);
        } else {
          this._isServer = true;
        }
        if (options.autoPong) {
          this._autoPong = true;
          this._autoPongComplete = () => autoPongComplete(this);
          this._pendingAutoPongs = 0;
          this._maxPendingAutoPongs = options.maxPendingAutoPongs | 0;
        }
        this._closeTimeout = options.closeTimeout;
      }
      /**
       * For historical reasons, the custom "nodebuffer" type is used by the default
       * instead of "blob".
       *
       * @type {String}
       */
      get binaryType() {
        return this._binaryType;
      }
      set binaryType(type) {
        if (!BINARY_TYPES.includes(type)) return;
        this._binaryType = type;
        if (this._receiver) this._receiver._binaryType = type;
      }
      /**
       * @type {Number}
       */
      get bufferedAmount() {
        if (!this._socket) return this._bufferedAmount;
        return this._socket._writableState.length + this._sender._bufferedBytes;
      }
      /**
       * @type {String}
       */
      get extensions() {
        return Object.keys(this._extensions).join();
      }
      /**
       * @type {Boolean}
       */
      get isPaused() {
        return this._paused;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onclose() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onerror() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onopen() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onmessage() {
        return null;
      }
      /**
       * @type {String}
       */
      get protocol() {
        return this._protocol;
      }
      /**
       * @type {Number}
       */
      get readyState() {
        return this._readyState;
      }
      /**
       * @type {String}
       */
      get url() {
        return this._url;
      }
      /**
       * Set up the socket and the internal resources.
       *
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Object} options Options object
       * @param {Boolean} [options.allowSynchronousEvents=false] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message size
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @private
       */
      setSocket(socket, head, options) {
        const receiver = new Receiver2({
          allowSynchronousEvents: options.allowSynchronousEvents,
          binaryType: this.binaryType,
          extensions: this._extensions,
          isServer: this._isServer,
          maxBufferedChunks: options.maxBufferedChunks,
          maxFragments: options.maxFragments,
          maxPayload: options.maxPayload,
          skipUTF8Validation: options.skipUTF8Validation
        });
        const sender = new Sender2(socket, this._extensions, options.generateMask);
        this._receiver = receiver;
        this._sender = sender;
        this._socket = socket;
        receiver[kWebSocket] = this;
        sender[kWebSocket] = this;
        socket[kWebSocket] = this;
        receiver.on("conclude", receiverOnConclude);
        receiver.on("drain", receiverOnDrain);
        receiver.on("error", receiverOnError);
        receiver.on("message", receiverOnMessage);
        receiver.on("ping", receiverOnPing);
        receiver.on("pong", receiverOnPong);
        sender.onerror = senderOnError;
        if (socket.setTimeout) socket.setTimeout(0);
        if (socket.setNoDelay) socket.setNoDelay();
        if (head.length > 0) socket.unshift(head);
        socket.on("close", socketOnClose);
        socket.on("data", socketOnData);
        socket.on("end", socketOnEnd);
        socket.on("error", socketOnError);
        this._readyState = _WebSocket.OPEN;
        this.emit("open");
      }
      /**
       * Emit the `'close'` event.
       *
       * @private
       */
      emitClose() {
        if (!this._socket) {
          this._readyState = _WebSocket.CLOSED;
          this.emit("close", this._closeCode, this._closeMessage);
          return;
        }
        if (this._extensions[PerMessageDeflate2.extensionName]) {
          this._extensions[PerMessageDeflate2.extensionName].cleanup();
        }
        this._receiver.removeAllListeners();
        this._readyState = _WebSocket.CLOSED;
        this.emit("close", this._closeCode, this._closeMessage);
      }
      /**
       * Start a closing handshake.
       *
       *          +----------+   +-----------+   +----------+
       *     - - -|ws.close()|-->|close frame|-->|ws.close()|- - -
       *    |     +----------+   +-----------+   +----------+     |
       *          +----------+   +-----------+         |
       * CLOSING  |ws.close()|<--|close frame|<--+-----+       CLOSING
       *          +----------+   +-----------+   |
       *    |           |                        |   +---+        |
       *                +------------------------+-->|fin| - - - -
       *    |         +---+                      |   +---+
       *     - - - - -|fin|<---------------------+
       *              +---+
       *
       * @param {Number} [code] Status code explaining why the connection is closing
       * @param {(String|Buffer)} [data] The reason why the connection is
       *     closing
       * @public
       */
      close(code, data) {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this.readyState === _WebSocket.CLOSING) {
          if (this._closeFrameSent && (this._closeFrameReceived || this._receiver._writableState.errorEmitted)) {
            this._socket.end();
          }
          return;
        }
        this._sender.close(code, data, !this._isServer, (err) => {
          if (err) return;
          this._closeFrameSent = true;
          if (this._closeFrameReceived || this._receiver._writableState.errorEmitted) {
            this._socket.end();
          }
        });
        this._readyState = _WebSocket.CLOSING;
        setCloseTimer(this);
      }
      /**
       * Pause the socket.
       *
       * @public
       */
      pause() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = true;
        this._socket.pause();
      }
      /**
       * Send a ping.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the ping is sent
       * @public
       */
      ping(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.ping(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Send a pong.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the pong is sent
       * @public
       */
      pong(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.pong(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Resume the socket.
       *
       * @public
       */
      resume() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = false;
        if (!this._receiver._writableState.needDrain) this._socket.resume();
      }
      /**
       * Send a data message.
       *
       * @param {*} data The message to send
       * @param {Object} [options] Options object
       * @param {Boolean} [options.binary] Specifies whether `data` is binary or
       *     text
       * @param {Boolean} [options.compress] Specifies whether or not to compress
       *     `data`
       * @param {Boolean} [options.fin=true] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when data is written out
       * @public
       */
      send(data, options, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof options === "function") {
          cb = options;
          options = {};
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        const opts = {
          binary: typeof data !== "string",
          mask: !this._isServer,
          compress: true,
          fin: true,
          ...options
        };
        if (!this._extensions[PerMessageDeflate2.extensionName]) {
          opts.compress = false;
        }
        this._sender.send(data || EMPTY_BUFFER, opts, cb);
      }
      /**
       * Forcibly close the connection.
       *
       * @public
       */
      terminate() {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this._socket) {
          this._readyState = _WebSocket.CLOSING;
          this._socket.destroy();
        }
      }
    };
    Object.defineProperty(WebSocket2, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2.prototype, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2.prototype, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    [
      "binaryType",
      "bufferedAmount",
      "extensions",
      "isPaused",
      "protocol",
      "readyState",
      "url"
    ].forEach((property) => {
      Object.defineProperty(WebSocket2.prototype, property, { enumerable: true });
    });
    ["open", "error", "close", "message"].forEach((method) => {
      Object.defineProperty(WebSocket2.prototype, `on${method}`, {
        enumerable: true,
        get() {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) return listener[kListener];
          }
          return null;
        },
        set(handler) {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) {
              this.removeListener(method, listener);
              break;
            }
          }
          if (typeof handler !== "function") return;
          this.addEventListener(method, handler, {
            [kForOnEventAttribute]: true
          });
        }
      });
    });
    WebSocket2.prototype.addEventListener = addEventListener;
    WebSocket2.prototype.removeEventListener = removeEventListener;
    module2.exports = WebSocket2;
    function initAsClient(websocket, address, protocols, options) {
      const opts = {
        allowSynchronousEvents: true,
        autoPong: true,
        closeTimeout: CLOSE_TIMEOUT,
        protocolVersion: protocolVersions[1],
        maxBufferedChunks: 256 * 1024,
        maxFragments: 16 * 1024,
        maxPayload: 100 * 1024 * 1024,
        maxPendingAutoPongs: 60,
        skipUTF8Validation: false,
        perMessageDeflate: true,
        followRedirects: false,
        maxRedirects: 10,
        ...options,
        socketPath: void 0,
        hostname: void 0,
        protocol: void 0,
        protocols: void 0,
        timeout: void 0,
        method: "GET",
        host: void 0,
        path: void 0,
        port: void 0
      };
      if (!protocolVersions.includes(opts.protocolVersion)) {
        throw new RangeError(
          `Unsupported protocol version: ${opts.protocolVersion} (supported versions: ${protocolVersions.join(", ")})`
        );
      }
      let parsedUrl;
      if (address instanceof URL2) {
        parsedUrl = address;
      } else {
        try {
          parsedUrl = new URL2(address);
        } catch {
          throw new SyntaxError(`Invalid URL: ${address}`);
        }
      }
      if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
        parsedUrl = new URL2(parsedUrl);
        parsedUrl.protocol = parsedUrl.protocol === "http:" ? "ws:" : "wss:";
      }
      websocket._url = parsedUrl.href;
      const isSecure = parsedUrl.protocol === "wss:";
      const isIpcUrl = parsedUrl.protocol === "ws+unix:";
      let invalidUrlMessage;
      if (parsedUrl.protocol !== "ws:" && !isSecure && !isIpcUrl) {
        invalidUrlMessage = `The URL's protocol must be one of "ws:", "wss:", "http:", "https:", or "ws+unix:"`;
      } else if (isIpcUrl && !parsedUrl.pathname) {
        invalidUrlMessage = "The URL's pathname is empty";
      } else if (parsedUrl.hash) {
        invalidUrlMessage = "The URL contains a fragment identifier";
      }
      if (invalidUrlMessage) {
        const err = new SyntaxError(invalidUrlMessage);
        if (websocket._redirects === 0) {
          throw err;
        } else {
          emitErrorAndClose(websocket, err);
          return;
        }
      }
      const defaultPort = isSecure ? 443 : 80;
      const key = randomBytes(16).toString("base64");
      const request = isSecure ? https.request : http2.request;
      const protocolSet = /* @__PURE__ */ new Set();
      let perMessageDeflate;
      opts.createConnection = opts.createConnection || (isSecure ? tlsConnect : netConnect);
      opts.defaultPort = opts.defaultPort || defaultPort;
      opts.port = parsedUrl.port || defaultPort;
      opts.host = parsedUrl.hostname.startsWith("[") ? parsedUrl.hostname.slice(1, -1) : parsedUrl.hostname;
      opts.headers = {
        ...opts.headers,
        "Sec-WebSocket-Version": opts.protocolVersion,
        "Sec-WebSocket-Key": key,
        Connection: "Upgrade",
        Upgrade: "websocket"
      };
      opts.path = parsedUrl.pathname + parsedUrl.search;
      opts.timeout = opts.handshakeTimeout;
      if (opts.perMessageDeflate) {
        perMessageDeflate = new PerMessageDeflate2({
          ...opts.perMessageDeflate,
          isServer: false,
          maxPayload: opts.maxPayload
        });
        opts.headers["Sec-WebSocket-Extensions"] = format({
          [PerMessageDeflate2.extensionName]: perMessageDeflate.offer()
        });
      }
      if (protocols.length) {
        for (const protocol of protocols) {
          if (typeof protocol !== "string" || !subprotocolRegex.test(protocol) || protocolSet.has(protocol)) {
            throw new SyntaxError(
              "An invalid or duplicated subprotocol was specified"
            );
          }
          protocolSet.add(protocol);
        }
        opts.headers["Sec-WebSocket-Protocol"] = protocols.join(",");
      }
      if (opts.origin) {
        if (opts.protocolVersion < 13) {
          opts.headers["Sec-WebSocket-Origin"] = opts.origin;
        } else {
          opts.headers.Origin = opts.origin;
        }
      }
      if (parsedUrl.username || parsedUrl.password) {
        const username = querystring.unescape(parsedUrl.username);
        const password = querystring.unescape(parsedUrl.password);
        opts.auth = `${username}:${password}`;
      }
      if (isIpcUrl) {
        const i = opts.path.indexOf(":");
        if (i === -1) {
          opts.socketPath = opts.path;
          opts.path = "";
        } else {
          opts.socketPath = opts.path.slice(0, i);
          opts.path = opts.path.slice(i + 1);
        }
      }
      let req;
      if (opts.followRedirects) {
        if (websocket._redirects === 0) {
          websocket._originalIpc = isIpcUrl;
          websocket._originalSecure = isSecure;
          websocket._originalHostOrSocketPath = isIpcUrl ? opts.socketPath : parsedUrl.host;
          const headers = options && options.headers;
          options = { ...options, headers: {} };
          if (headers) {
            for (const [key2, value] of Object.entries(headers)) {
              options.headers[key2.toLowerCase()] = value;
            }
          }
        } else if (websocket.listenerCount("redirect") === 0) {
          const isSameHost = isIpcUrl ? websocket._originalIpc ? opts.socketPath === websocket._originalHostOrSocketPath : false : websocket._originalIpc ? false : parsedUrl.host === websocket._originalHostOrSocketPath;
          if (!isSameHost || websocket._originalSecure && !isSecure) {
            delete opts.headers.authorization;
            delete opts.headers.cookie;
            if (!isSameHost) delete opts.headers.host;
            opts.auth = void 0;
          }
        }
        if (opts.auth && !options.headers.authorization) {
          options.headers.authorization = "Basic " + Buffer.from(opts.auth).toString("base64");
        }
        try {
          req = websocket._req = request(opts);
        } catch (err) {
          if (websocket._redirects === 0) throw err;
          emitErrorAndClose(websocket, err);
          return;
        }
        if (websocket._redirects) {
          websocket.emit("redirect", websocket.url, req);
        }
      } else {
        req = websocket._req = request(opts);
      }
      if (opts.timeout) {
        req.on("timeout", () => {
          abortHandshake(websocket, req, "Opening handshake has timed out");
        });
      }
      req.on("error", (err) => {
        if (req === null || req[kAborted]) return;
        req = websocket._req = null;
        emitErrorAndClose(websocket, err);
      });
      req.on("information", (info) => {
        if (req[kAborted]) return;
        abortHandshake(
          websocket,
          req,
          `Unexpected server response: ${info.statusCode}`
        );
      });
      req.on("response", (res) => {
        if (req[kAborted]) return;
        const location = res.headers.location;
        const statusCode = res.statusCode;
        if (location && opts.followRedirects && statusCode >= 300 && statusCode < 400) {
          if (++websocket._redirects > opts.maxRedirects) {
            abortHandshake(websocket, req, "Maximum redirects exceeded");
            return;
          }
          req.abort();
          let addr;
          try {
            addr = new URL2(location, address);
          } catch (e) {
            const err = new SyntaxError(`Invalid URL: ${location}`);
            emitErrorAndClose(websocket, err);
            return;
          }
          initAsClient(websocket, addr, protocols, options);
        } else if (!websocket.emit("unexpected-response", req, res)) {
          abortHandshake(
            websocket,
            req,
            `Unexpected server response: ${res.statusCode}`
          );
        }
      });
      req.on("upgrade", (res, socket, head) => {
        if (req[kAborted]) return;
        websocket.emit("upgrade", res);
        if (websocket.readyState !== WebSocket2.CONNECTING) return;
        req = websocket._req = null;
        const upgrade = res.headers.upgrade;
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          abortHandshake(websocket, socket, "Invalid Upgrade header");
          return;
        }
        const digest = createHash("sha1").update(key + GUID).digest("base64");
        if (res.headers["sec-websocket-accept"] !== digest) {
          abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Accept header");
          return;
        }
        const serverProt = res.headers["sec-websocket-protocol"];
        let protError;
        if (serverProt !== void 0) {
          if (!protocolSet.size) {
            protError = "Server sent a subprotocol but none was requested";
          } else if (!protocolSet.has(serverProt)) {
            protError = "Server sent an invalid subprotocol";
          }
        } else if (protocolSet.size) {
          protError = "Server sent no subprotocol";
        }
        if (protError) {
          abortHandshake(websocket, socket, protError);
          return;
        }
        if (serverProt) websocket._protocol = serverProt;
        const secWebSocketExtensions = res.headers["sec-websocket-extensions"];
        if (secWebSocketExtensions !== void 0) {
          if (!perMessageDeflate) {
            const message = "Server sent a Sec-WebSocket-Extensions header but no extension was requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          let extensions;
          try {
            extensions = parse(secWebSocketExtensions);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          const extensionNames = Object.keys(extensions);
          if (extensionNames.length !== 1 || extensionNames[0] !== PerMessageDeflate2.extensionName) {
            const message = "Server indicated an extension that was not requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          try {
            perMessageDeflate.accept(extensions[PerMessageDeflate2.extensionName]);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          websocket._extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
        }
        websocket.setSocket(socket, head, {
          allowSynchronousEvents: opts.allowSynchronousEvents,
          generateMask: opts.generateMask,
          maxBufferedChunks: opts.maxBufferedChunks,
          maxFragments: opts.maxFragments,
          maxPayload: opts.maxPayload,
          skipUTF8Validation: opts.skipUTF8Validation
        });
      });
      if (opts.finishRequest) {
        opts.finishRequest(req, websocket);
      } else {
        req.end();
      }
      return opts;
    }
    function emitErrorAndClose(websocket, err) {
      websocket._readyState = WebSocket2.CLOSING;
      websocket._errorEmitted = true;
      websocket.emit("error", err);
      websocket.emitClose();
    }
    function netConnect(options) {
      options.path = options.socketPath;
      return net.connect(options);
    }
    function tlsConnect(options) {
      options.path = void 0;
      if (!options.servername && options.servername !== "") {
        options.servername = net.isIP(options.host) ? "" : options.host;
      }
      return tls.connect(options);
    }
    function abortHandshake(websocket, stream, message) {
      websocket._readyState = WebSocket2.CLOSING;
      const err = new Error(message);
      Error.captureStackTrace(err, abortHandshake);
      if (stream.setHeader) {
        stream[kAborted] = true;
        stream.abort();
        if (stream.socket && !stream.socket.destroyed) {
          stream.socket.destroy();
        }
        process.nextTick(emitErrorAndClose, websocket, err);
      } else {
        stream.destroy(err);
        stream.once("error", websocket.emit.bind(websocket, "error"));
        stream.once("close", websocket.emitClose.bind(websocket));
      }
    }
    function sendAfterClose(websocket, data, cb) {
      if (data) {
        const length = isBlob(data) ? data.size : toBuffer(data).length;
        if (websocket._socket) websocket._sender._bufferedBytes += length;
        else websocket._bufferedAmount += length;
      }
      if (cb) {
        const err = new Error(
          `WebSocket is not open: readyState ${websocket.readyState} (${readyStates[websocket.readyState]})`
        );
        process.nextTick(cb, err);
      }
    }
    function receiverOnConclude(code, reason) {
      const websocket = this[kWebSocket];
      websocket._closeFrameReceived = true;
      websocket._closeCode = code;
      if (reason.length === 0) {
        websocket._closeMessage = EMPTY_BUFFER;
      } else {
        websocket._closeMessage = Buffer.allocUnsafeSlow(reason.length);
        websocket._closeMessage.set(reason);
      }
      if (websocket._socket[kWebSocket] === void 0) return;
      websocket._socket.removeListener("data", socketOnData);
      process.nextTick(resume, websocket._socket);
      if (code === 1005) websocket.close();
      else websocket.close(code, reason);
    }
    function receiverOnDrain() {
      const websocket = this[kWebSocket];
      if (!websocket.isPaused) websocket._socket.resume();
    }
    function receiverOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket._socket[kWebSocket] !== void 0) {
        websocket._socket.removeListener("data", socketOnData);
        process.nextTick(resume, websocket._socket);
        websocket.close(err[kStatusCode]);
      }
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function receiverOnFinish() {
      this[kWebSocket].emitClose();
    }
    function receiverOnMessage(data, isBinary) {
      this[kWebSocket].emit("message", data, isBinary);
    }
    function receiverOnPing(data) {
      const websocket = this[kWebSocket];
      if (websocket._autoPong && websocket.readyState === WebSocket2.OPEN) {
        if (websocket._maxPendingAutoPongs > 0 && websocket._pendingAutoPongs >= websocket._maxPendingAutoPongs) {
          websocket.terminate();
        } else {
          websocket._pendingAutoPongs++;
          websocket.pong(data, !this._isServer, websocket._autoPongComplete);
        }
      }
      websocket.emit("ping", data);
    }
    function autoPongComplete(websocket) {
      websocket._pendingAutoPongs--;
    }
    function receiverOnPong(data) {
      this[kWebSocket].emit("pong", data);
    }
    function resume(stream) {
      stream.resume();
    }
    function senderOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket.readyState === WebSocket2.CLOSED) return;
      if (websocket.readyState === WebSocket2.OPEN) {
        websocket._readyState = WebSocket2.CLOSING;
        setCloseTimer(websocket);
      }
      this._socket.end();
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function setCloseTimer(websocket) {
      websocket._closeTimer = setTimeout(
        websocket._socket.destroy.bind(websocket._socket),
        websocket._closeTimeout
      );
    }
    function socketOnClose() {
      const websocket = this[kWebSocket];
      this.removeListener("close", socketOnClose);
      this.removeListener("data", socketOnData);
      this.removeListener("end", socketOnEnd);
      websocket._readyState = WebSocket2.CLOSING;
      if (!this._readableState.endEmitted && !websocket._closeFrameReceived && !websocket._receiver._writableState.errorEmitted && this._readableState.length !== 0) {
        const chunk = this.read(this._readableState.length);
        websocket._receiver.write(chunk);
      }
      websocket._receiver.end();
      this[kWebSocket] = void 0;
      clearTimeout(websocket._closeTimer);
      if (websocket._receiver._writableState.finished || websocket._receiver._writableState.errorEmitted) {
        websocket.emitClose();
      } else {
        websocket._receiver.on("error", receiverOnFinish);
        websocket._receiver.on("finish", receiverOnFinish);
      }
    }
    function socketOnData(chunk) {
      if (!this[kWebSocket]._receiver.write(chunk)) {
        this.pause();
      }
    }
    function socketOnEnd() {
      const websocket = this[kWebSocket];
      websocket._readyState = WebSocket2.CLOSING;
      websocket._receiver.end();
      this.end();
    }
    function socketOnError() {
      const websocket = this[kWebSocket];
      this.removeListener("error", socketOnError);
      this.on("error", NOOP);
      if (websocket) {
        websocket._readyState = WebSocket2.CLOSING;
        this.destroy();
      }
    }
  }
});

// node_modules/ws/lib/stream.js
var require_stream = __commonJS({
  "node_modules/ws/lib/stream.js"(exports2, module2) {
    "use strict";
    var WebSocket2 = require_websocket();
    var { Duplex } = require("stream");
    function emitClose(stream) {
      stream.emit("close");
    }
    function duplexOnEnd() {
      if (!this.destroyed && this._writableState.finished) {
        this.destroy();
      }
    }
    function duplexOnError(err) {
      this.removeListener("error", duplexOnError);
      this.destroy();
      if (this.listenerCount("error") === 0) {
        this.emit("error", err);
      }
    }
    function createWebSocketStream2(ws, options) {
      let terminateOnDestroy = true;
      const duplex = new Duplex({
        ...options,
        autoDestroy: false,
        emitClose: false,
        objectMode: false,
        writableObjectMode: false
      });
      ws.on("message", function message(msg, isBinary) {
        const data = !isBinary && duplex._readableState.objectMode ? msg.toString() : msg;
        if (!duplex.push(data)) ws.pause();
      });
      ws.once("error", function error(err) {
        if (duplex.destroyed) return;
        terminateOnDestroy = false;
        duplex.destroy(err);
      });
      ws.once("close", function close() {
        if (duplex.destroyed) return;
        duplex.push(null);
      });
      duplex._destroy = function(err, callback) {
        if (ws.readyState === ws.CLOSED) {
          callback(err);
          process.nextTick(emitClose, duplex);
          return;
        }
        let called = false;
        ws.once("error", function error(err2) {
          called = true;
          callback(err2);
        });
        ws.once("close", function close() {
          if (!called) callback(err);
          process.nextTick(emitClose, duplex);
        });
        if (terminateOnDestroy) ws.terminate();
      };
      duplex._final = function(callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open() {
            duplex._final(callback);
          });
          return;
        }
        if (ws._socket === null) return;
        if (ws._socket._writableState.finished) {
          callback();
          if (duplex._readableState.endEmitted) duplex.destroy();
        } else {
          ws._socket.once("finish", function finish() {
            callback();
          });
          ws.close();
        }
      };
      duplex._read = function() {
        if (ws.isPaused) ws.resume();
      };
      duplex._write = function(chunk, encoding, callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open() {
            duplex._write(chunk, encoding, callback);
          });
          return;
        }
        ws.send(chunk, callback);
      };
      duplex.on("end", duplexOnEnd);
      duplex.on("error", duplexOnError);
      return duplex;
    }
    module2.exports = createWebSocketStream2;
  }
});

// node_modules/ws/lib/subprotocol.js
var require_subprotocol = __commonJS({
  "node_modules/ws/lib/subprotocol.js"(exports2, module2) {
    "use strict";
    var { tokenChars } = require_validation();
    function parse(header) {
      const protocols = /* @__PURE__ */ new Set();
      let start = -1;
      let end = -1;
      let i = 0;
      for (i; i < header.length; i++) {
        const code = header.charCodeAt(i);
        if (end === -1 && tokenChars[code] === 1) {
          if (start === -1) start = i;
        } else if (i !== 0 && (code === 32 || code === 9)) {
          if (end === -1 && start !== -1) end = i;
        } else if (code === 44) {
          if (start === -1) {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
          if (end === -1) end = i;
          const protocol2 = header.slice(start, end);
          if (protocols.has(protocol2)) {
            throw new SyntaxError(`The "${protocol2}" subprotocol is duplicated`);
          }
          protocols.add(protocol2);
          start = end = -1;
        } else {
          throw new SyntaxError(`Unexpected character at index ${i}`);
        }
      }
      if (start === -1 || end !== -1) {
        throw new SyntaxError("Unexpected end of input");
      }
      const protocol = header.slice(start, i);
      if (protocols.has(protocol)) {
        throw new SyntaxError(`The "${protocol}" subprotocol is duplicated`);
      }
      protocols.add(protocol);
      return protocols;
    }
    module2.exports = { parse };
  }
});

// node_modules/ws/lib/websocket-server.js
var require_websocket_server = __commonJS({
  "node_modules/ws/lib/websocket-server.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events");
    var http2 = require("http");
    var { Duplex } = require("stream");
    var { createHash } = require("crypto");
    var extension2 = require_extension();
    var PerMessageDeflate2 = require_permessage_deflate();
    var subprotocol2 = require_subprotocol();
    var WebSocket2 = require_websocket();
    var { CLOSE_TIMEOUT, GUID, kWebSocket } = require_constants();
    var keyRegex = /^[+/0-9A-Za-z]{22}==$/;
    var RUNNING = 0;
    var CLOSING = 1;
    var CLOSED = 2;
    var WebSocketServer2 = class extends EventEmitter {
      /**
       * Create a `WebSocketServer` instance.
       *
       * @param {Object} options Configuration options
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Boolean} [options.autoPong=true] Specifies whether or not to
       *     automatically send a pong in response to a ping
       * @param {Number} [options.backlog=511] The maximum length of the queue of
       *     pending connections
       * @param {Boolean} [options.clientTracking=true] Specifies whether or not to
       *     track clients
       * @param {Number} [options.closeTimeout=30000] Duration in milliseconds to
       *     wait for the closing handshake to finish after `websocket.close()` is
       *     called
       * @param {Function} [options.handleProtocols] A hook to handle protocols
       * @param {String} [options.host] The hostname where to bind the server
       * @param {Number} [options.maxBufferedChunks=262144] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=16384] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=104857600] The maximum allowed message
       *     size
       * @param {Number} [options.maxPendingAutoPongs=60] The maximum number of
       *     pending automatic pongs
       * @param {Boolean} [options.noServer=false] Enable no server mode
       * @param {String} [options.path] Accept only connections matching this path
       * @param {(Boolean|Object)} [options.perMessageDeflate=false] Enable/disable
       *     permessage-deflate
       * @param {Number} [options.port] The port where to bind the server
       * @param {(http.Server|https.Server)} [options.server] A pre-created HTTP/S
       *     server to use
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @param {Function} [options.verifyClient] A hook to reject connections
       * @param {Function} [options.WebSocket=WebSocket] Specifies the `WebSocket`
       *     class to use. It must be the `WebSocket` class or class that extends it
       * @param {Function} [callback] A listener for the `listening` event
       */
      constructor(options, callback) {
        super();
        options = {
          allowSynchronousEvents: true,
          autoPong: true,
          maxBufferedChunks: 256 * 1024,
          maxFragments: 16 * 1024,
          maxPayload: 100 * 1024 * 1024,
          maxPendingAutoPongs: 60,
          skipUTF8Validation: false,
          perMessageDeflate: false,
          handleProtocols: null,
          clientTracking: true,
          closeTimeout: CLOSE_TIMEOUT,
          verifyClient: null,
          noServer: false,
          backlog: null,
          // use default (511 as implemented in net.js)
          server: null,
          host: null,
          path: null,
          port: null,
          WebSocket: WebSocket2,
          ...options
        };
        if (options.port == null && !options.server && !options.noServer || options.port != null && (options.server || options.noServer) || options.server && options.noServer) {
          throw new TypeError(
            'One and only one of the "port", "server", or "noServer" options must be specified'
          );
        }
        if (options.port != null) {
          this._server = http2.createServer((req, res) => {
            const body = http2.STATUS_CODES[426];
            res.writeHead(426, {
              Connection: "Upgrade",
              "Content-Length": body.length,
              "Content-Type": "text/plain",
              Upgrade: "websocket"
            });
            res.end(body);
          });
          this._server.listen(
            options.port,
            options.host,
            options.backlog,
            callback
          );
        } else if (options.server) {
          this._server = options.server;
        }
        if (this._server) {
          const emitConnection = this.emit.bind(this, "connection");
          this._removeListeners = addListeners(this._server, {
            listening: this.emit.bind(this, "listening"),
            error: this.emit.bind(this, "error"),
            upgrade: (req, socket, head) => {
              this.handleUpgrade(req, socket, head, emitConnection);
            }
          });
        }
        if (options.perMessageDeflate === true) options.perMessageDeflate = {};
        if (options.clientTracking) {
          this.clients = /* @__PURE__ */ new Set();
          this._shouldEmitClose = false;
        }
        this.options = options;
        this._state = RUNNING;
      }
      /**
       * Returns the bound address, the address family name, and port of the server
       * as reported by the operating system if listening on an IP socket.
       * If the server is listening on a pipe or UNIX domain socket, the name is
       * returned as a string.
       *
       * @return {(Object|String|null)} The address of the server
       * @public
       */
      address() {
        if (this.options.noServer) {
          throw new Error('The server is operating in "noServer" mode');
        }
        if (!this._server) return null;
        return this._server.address();
      }
      /**
       * Stop the server from accepting new connections and emit the `'close'` event
       * when all existing connections are closed.
       *
       * @param {Function} [cb] A one-time listener for the `'close'` event
       * @public
       */
      close(cb) {
        if (this._state === CLOSED) {
          if (cb) {
            this.once("close", () => {
              cb(new Error("The server is not running"));
            });
          }
          process.nextTick(emitClose, this);
          return;
        }
        if (cb) this.once("close", cb);
        if (this._state === CLOSING) return;
        this._state = CLOSING;
        if (this.options.noServer || this.options.server) {
          if (this._server) {
            this._removeListeners();
            this._removeListeners = this._server = null;
          }
          if (this.clients) {
            if (!this.clients.size) {
              process.nextTick(emitClose, this);
            } else {
              this._shouldEmitClose = true;
            }
          } else {
            process.nextTick(emitClose, this);
          }
        } else {
          const server2 = this._server;
          this._removeListeners();
          this._removeListeners = this._server = null;
          server2.close(() => {
            emitClose(this);
          });
        }
      }
      /**
       * See if a given request should be handled by this server instance.
       *
       * @param {http.IncomingMessage} req Request object to inspect
       * @return {Boolean} `true` if the request is valid, else `false`
       * @public
       */
      shouldHandle(req) {
        if (this.options.path) {
          const index = req.url.indexOf("?");
          const pathname = index !== -1 ? req.url.slice(0, index) : req.url;
          if (pathname !== this.options.path) return false;
        }
        return true;
      }
      /**
       * Handle a HTTP Upgrade request.
       *
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @public
       */
      handleUpgrade(req, socket, head, cb) {
        socket.on("error", socketOnError);
        const key = req.headers["sec-websocket-key"];
        const upgrade = req.headers.upgrade;
        const version = req.headers["sec-websocket-version"];
        if (req.method !== "GET") {
          const message = "Invalid HTTP method";
          abortHandshakeOrEmitwsClientError(this, req, socket, 405, message, {
            Allow: "GET"
          });
          return;
        }
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          const message = "Invalid Upgrade header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (key === void 0 || !keyRegex.test(key)) {
          const message = "Missing or invalid Sec-WebSocket-Key header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (version !== "13" && version !== "8") {
          const message = "Missing or invalid Sec-WebSocket-Version header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message, {
            "Sec-WebSocket-Version": "13, 8"
          });
          return;
        }
        if (!this.shouldHandle(req)) {
          abortHandshake(socket, 400);
          return;
        }
        const secWebSocketProtocol = req.headers["sec-websocket-protocol"];
        let protocols = /* @__PURE__ */ new Set();
        if (secWebSocketProtocol !== void 0) {
          try {
            protocols = subprotocol2.parse(secWebSocketProtocol);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Protocol header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        const secWebSocketExtensions = req.headers["sec-websocket-extensions"];
        const extensions = {};
        if (this.options.perMessageDeflate && secWebSocketExtensions !== void 0) {
          const perMessageDeflate = new PerMessageDeflate2({
            ...this.options.perMessageDeflate,
            isServer: true,
            maxPayload: this.options.maxPayload
          });
          try {
            const offers = extension2.parse(secWebSocketExtensions);
            if (offers[PerMessageDeflate2.extensionName]) {
              perMessageDeflate.accept(offers[PerMessageDeflate2.extensionName]);
              extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
            }
          } catch (err) {
            const message = "Invalid or unacceptable Sec-WebSocket-Extensions header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        if (this.options.verifyClient) {
          const info = {
            origin: req.headers[`${version === "8" ? "sec-websocket-origin" : "origin"}`],
            secure: !!(req.socket.authorized || req.socket.encrypted),
            req
          };
          if (this.options.verifyClient.length === 2) {
            this.options.verifyClient(info, (verified, code, message, headers) => {
              if (!verified) {
                return abortHandshake(socket, code || 401, message, headers);
              }
              this.completeUpgrade(
                extensions,
                key,
                protocols,
                req,
                socket,
                head,
                cb
              );
            });
            return;
          }
          if (!this.options.verifyClient(info)) return abortHandshake(socket, 401);
        }
        this.completeUpgrade(extensions, key, protocols, req, socket, head, cb);
      }
      /**
       * Upgrade the connection to WebSocket.
       *
       * @param {Object} extensions The accepted extensions
       * @param {String} key The value of the `Sec-WebSocket-Key` header
       * @param {Set} protocols The subprotocols
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @throws {Error} If called more than once with the same socket
       * @private
       */
      completeUpgrade(extensions, key, protocols, req, socket, head, cb) {
        if (!socket.readable || !socket.writable) return socket.destroy();
        if (socket[kWebSocket]) {
          throw new Error(
            "server.handleUpgrade() was called more than once with the same socket, possibly due to a misconfiguration"
          );
        }
        if (this._state > RUNNING) return abortHandshake(socket, 503);
        const digest = createHash("sha1").update(key + GUID).digest("base64");
        const headers = [
          "HTTP/1.1 101 Switching Protocols",
          "Upgrade: websocket",
          "Connection: Upgrade",
          `Sec-WebSocket-Accept: ${digest}`
        ];
        const ws = new this.options.WebSocket(null, void 0, this.options);
        if (protocols.size) {
          const protocol = this.options.handleProtocols ? this.options.handleProtocols(protocols, req) : protocols.values().next().value;
          if (protocol) {
            headers.push(`Sec-WebSocket-Protocol: ${protocol}`);
            ws._protocol = protocol;
          }
        }
        if (extensions[PerMessageDeflate2.extensionName]) {
          const params = extensions[PerMessageDeflate2.extensionName].params;
          const value = extension2.format({
            [PerMessageDeflate2.extensionName]: [params]
          });
          headers.push(`Sec-WebSocket-Extensions: ${value}`);
          ws._extensions = extensions;
        }
        this.emit("headers", headers, req);
        socket.write(headers.concat("\r\n").join("\r\n"));
        socket.removeListener("error", socketOnError);
        ws.setSocket(socket, head, {
          allowSynchronousEvents: this.options.allowSynchronousEvents,
          maxBufferedChunks: this.options.maxBufferedChunks,
          maxFragments: this.options.maxFragments,
          maxPayload: this.options.maxPayload,
          skipUTF8Validation: this.options.skipUTF8Validation
        });
        if (this.clients) {
          this.clients.add(ws);
          ws.on("close", () => {
            this.clients.delete(ws);
            if (this._shouldEmitClose && !this.clients.size) {
              process.nextTick(emitClose, this);
            }
          });
        }
        cb(ws, req);
      }
    };
    module2.exports = WebSocketServer2;
    function addListeners(server2, map) {
      for (const event of Object.keys(map)) server2.on(event, map[event]);
      return function removeListeners() {
        for (const event of Object.keys(map)) {
          server2.removeListener(event, map[event]);
        }
      };
    }
    function emitClose(server2) {
      server2._state = CLOSED;
      server2.emit("close");
    }
    function socketOnError() {
      this.destroy();
    }
    function abortHandshake(socket, code, message, headers) {
      message = message || http2.STATUS_CODES[code];
      headers = {
        Connection: "close",
        "Content-Type": "text/html",
        "Content-Length": Buffer.byteLength(message),
        ...headers
      };
      socket.once("finish", socket.destroy);
      socket.end(
        `HTTP/1.1 ${code} ${http2.STATUS_CODES[code]}\r
` + Object.keys(headers).map((h) => `${h}: ${headers[h]}`).join("\r\n") + "\r\n\r\n" + message
      );
    }
    function abortHandshakeOrEmitwsClientError(server2, req, socket, code, message, headers) {
      if (server2.listenerCount("wsClientError")) {
        const err = new Error(message);
        Error.captureStackTrace(err, abortHandshakeOrEmitwsClientError);
        server2.emit("wsClientError", err, socket, req);
      } else {
        abortHandshake(socket, code, message, headers);
      }
    }
  }
});

// node_modules/@ioredis/commands/built/commands.json
var require_commands = __commonJS({
  "node_modules/@ioredis/commands/built/commands.json"(exports2, module2) {
    module2.exports = {
      acl: {
        arity: -2,
        flags: [],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          cat: {
            arity: -2,
            flags: [
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          deluser: {
            arity: -3,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            responsePolicy: "all_succeeded",
            step: 0
          },
          dryrun: {
            arity: -4,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          genpass: {
            arity: -2,
            flags: [
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          getuser: {
            arity: 3,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          help: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          list: {
            arity: 2,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          load: {
            arity: 2,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          log: {
            arity: -2,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          save: {
            arity: 2,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            responsePolicy: "all_succeeded",
            step: 0
          },
          setuser: {
            arity: -3,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            responsePolicy: "all_succeeded",
            step: 0
          },
          users: {
            arity: 2,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          whoami: {
            arity: 2,
            flags: [
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          }
        }
      },
      append: {
        arity: 3,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      arcount: {
        arity: 2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      ardel: {
        arity: -3,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      ardelrange: {
        arity: -4,
        flags: [
          "write"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      arget: {
        arity: 3,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      argetrange: {
        arity: 4,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      argrep: {
        arity: -6,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      arinfo: {
        arity: -2,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      arinsert: {
        arity: -3,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      arlastitems: {
        arity: -3,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      arlen: {
        arity: 2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      armget: {
        arity: -3,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      armset: {
        arity: -4,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      arnext: {
        arity: 2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      arop: {
        arity: -5,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      arring: {
        arity: -4,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      arscan: {
        arity: -4,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      arseek: {
        arity: 3,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      arset: {
        arity: -4,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      asking: {
        arity: 1,
        flags: [
          "fast"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      auth: {
        arity: -2,
        flags: [
          "noscript",
          "loading",
          "stale",
          "fast",
          "no_auth",
          "allow_busy"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      backup: {
        arity: 2,
        flags: [],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          abort: {
            arity: 2,
            flags: [
              "admin",
              "noscript"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          cleanup: {
            arity: 2,
            flags: [
              "admin",
              "noscript"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          help: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          list: {
            arity: 2,
            flags: [
              "admin",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          seal: {
            arity: 2,
            flags: [
              "admin",
              "noscript"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          start: {
            arity: 2,
            flags: [
              "admin",
              "noscript"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          status: {
            arity: 2,
            flags: [
              "admin",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          }
        }
      },
      bgrewriteaof: {
        arity: 1,
        flags: [
          "admin",
          "noscript",
          "no_async_loading"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      bgsave: {
        arity: -1,
        flags: [
          "admin",
          "noscript",
          "no_async_loading"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      bitcount: {
        arity: -2,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      bitfield: {
        arity: -2,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      bitfield_ro: {
        arity: -2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      bitop: {
        arity: -4,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 2,
        keyStop: -1,
        step: 1
      },
      bitpos: {
        arity: -3,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      bitrangeintarray: {
        arity: -4,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      bless: {
        arity: -2,
        flags: [],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          clear: {
            arity: 4,
            flags: [
              "write",
              "fast"
            ],
            keyStart: 2,
            keyStop: 2,
            step: 1
          },
          get: {
            arity: 3,
            flags: [
              "fast"
            ],
            keyStart: 2,
            keyStop: 2,
            step: 1
          },
          scan: {
            arity: -4,
            flags: [],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "special",
            responsePolicy: "special",
            step: 0
          },
          set: {
            arity: 4,
            flags: [
              "write",
              "denyoom",
              "fast"
            ],
            keyStart: 2,
            keyStop: 2,
            step: 1
          }
        }
      },
      blmove: {
        arity: 6,
        flags: [
          "write",
          "denyoom",
          "blocking"
        ],
        keyStart: 1,
        keyStop: 2,
        step: 1
      },
      blmovem: {
        arity: -6,
        flags: [
          "write",
          "denyoom",
          "blocking"
        ],
        keyStart: 1,
        keyStop: 2,
        step: 1
      },
      blmpop: {
        arity: -5,
        flags: [
          "write",
          "blocking",
          "movablekeys"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      blpop: {
        arity: -3,
        flags: [
          "write",
          "blocking"
        ],
        keyStart: 1,
        keyStop: -2,
        step: 1
      },
      brpop: {
        arity: -3,
        flags: [
          "write",
          "blocking"
        ],
        keyStart: 1,
        keyStop: -2,
        step: 1
      },
      brpoplpush: {
        arity: 4,
        flags: [
          "write",
          "denyoom",
          "blocking"
        ],
        keyStart: 1,
        keyStop: 2,
        step: 1
      },
      bzmove: {
        arity: -5,
        flags: [
          "write",
          "denyoom",
          "blocking"
        ],
        keyStart: 1,
        keyStop: 2,
        step: 1
      },
      bzmpop: {
        arity: -5,
        flags: [
          "write",
          "blocking",
          "movablekeys"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      bzpopmax: {
        arity: -3,
        flags: [
          "write",
          "blocking",
          "fast"
        ],
        keyStart: 1,
        keyStop: -2,
        step: 1
      },
      bzpopmin: {
        arity: -3,
        flags: [
          "write",
          "blocking",
          "fast"
        ],
        keyStart: 1,
        keyStop: -2,
        step: 1
      },
      client: {
        arity: -2,
        flags: [],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          caching: {
            arity: 3,
            flags: [
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          getname: {
            arity: 2,
            flags: [
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          getredir: {
            arity: 2,
            flags: [
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          help: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          id: {
            arity: 2,
            flags: [
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          info: {
            arity: 2,
            flags: [
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          kill: {
            arity: -3,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          list: {
            arity: -2,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          "no-evict": {
            arity: 3,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          "no-touch": {
            arity: 3,
            flags: [
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          pause: {
            arity: -3,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          reply: {
            arity: 3,
            flags: [
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          setinfo: {
            arity: 4,
            flags: [
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            responsePolicy: "all_succeeded",
            step: 0
          },
          setname: {
            arity: 3,
            flags: [
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            responsePolicy: "all_succeeded",
            step: 0
          },
          tracking: {
            arity: -3,
            flags: [
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          trackinginfo: {
            arity: 2,
            flags: [
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          unblock: {
            arity: -3,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          unpause: {
            arity: 2,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          }
        }
      },
      cluster: {
        arity: -2,
        flags: [],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          addslots: {
            arity: -3,
            flags: [
              "admin",
              "stale",
              "no_async_loading"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          addslotsrange: {
            arity: -4,
            flags: [
              "admin",
              "stale",
              "no_async_loading"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          bumpepoch: {
            arity: 2,
            flags: [
              "admin",
              "stale",
              "no_async_loading"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          "count-failure-reports": {
            arity: 3,
            flags: [
              "admin",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          countkeysinslot: {
            arity: 3,
            flags: [
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          delslots: {
            arity: -3,
            flags: [
              "admin",
              "stale",
              "no_async_loading"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          delslotsrange: {
            arity: -4,
            flags: [
              "admin",
              "stale",
              "no_async_loading"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          failover: {
            arity: -2,
            flags: [
              "admin",
              "stale",
              "no_async_loading"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          flushslots: {
            arity: 2,
            flags: [
              "admin",
              "stale",
              "no_async_loading"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          forget: {
            arity: 3,
            flags: [
              "admin",
              "stale",
              "no_async_loading"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          getkeysinslot: {
            arity: 4,
            flags: [
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          help: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          info: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          keyslot: {
            arity: 3,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          links: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          meet: {
            arity: -4,
            flags: [
              "admin",
              "stale",
              "no_async_loading"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          migration: {
            arity: -4,
            flags: [
              "admin",
              "stale",
              "no_async_loading"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          myid: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          myshardid: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          nodes: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          replicas: {
            arity: 3,
            flags: [
              "admin",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          replicate: {
            arity: 3,
            flags: [
              "admin",
              "stale",
              "no_async_loading"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          reset: {
            arity: -2,
            flags: [
              "admin",
              "noscript",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          saveconfig: {
            arity: 2,
            flags: [
              "admin",
              "stale",
              "no_async_loading"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          "set-config-epoch": {
            arity: 3,
            flags: [
              "admin",
              "stale",
              "no_async_loading"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          setslot: {
            arity: -4,
            flags: [
              "admin",
              "stale",
              "no_async_loading"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          shards: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          slaves: {
            arity: 3,
            flags: [
              "admin",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          "slot-stats": {
            arity: -4,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_shards",
            step: 0
          },
          slots: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          syncslots: {
            arity: -3,
            flags: [
              "admin",
              "stale",
              "no_async_loading"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          }
        }
      },
      command: {
        arity: -1,
        flags: [
          "loading",
          "stale"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          count: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          docs: {
            arity: -2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          getkeys: {
            arity: -3,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          getkeysandflags: {
            arity: -3,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          help: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          info: {
            arity: -2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          list: {
            arity: -2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          }
        }
      },
      config: {
        arity: -2,
        flags: [],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          get: {
            arity: -3,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          help: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          resetstat: {
            arity: 2,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            responsePolicy: "all_succeeded",
            step: 0
          },
          rewrite: {
            arity: 2,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            responsePolicy: "all_succeeded",
            step: 0
          },
          set: {
            arity: -4,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            responsePolicy: "all_succeeded",
            step: 0
          }
        }
      },
      copy: {
        arity: -3,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 2,
        step: 1
      },
      dbsize: {
        arity: 1,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 0,
        keyStop: 0,
        requestPolicy: "all_shards",
        responsePolicy: "agg_sum",
        step: 0
      },
      debug: {
        arity: -2,
        flags: [
          "admin",
          "noscript",
          "loading",
          "stale"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      decr: {
        arity: 2,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      decrby: {
        arity: 3,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      del: {
        arity: -2,
        flags: [
          "write"
        ],
        keyStart: 1,
        keyStop: -1,
        requestPolicy: "multi_shard",
        responsePolicy: "agg_sum",
        step: 1
      },
      delex: {
        arity: -2,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      digest: {
        arity: 2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      discard: {
        arity: 1,
        flags: [
          "noscript",
          "loading",
          "stale",
          "fast",
          "allow_busy"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      dump: {
        arity: 2,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      echo: {
        arity: 2,
        flags: [
          "loading",
          "stale",
          "fast"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      eval: {
        arity: -3,
        flags: [
          "noscript",
          "stale",
          "skip_monitor",
          "no_mandatory_keys",
          "movablekeys",
          "script_runner"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      eval_ro: {
        arity: -3,
        flags: [
          "readonly",
          "noscript",
          "stale",
          "skip_monitor",
          "no_mandatory_keys",
          "movablekeys",
          "script_runner"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      evalsha: {
        arity: -3,
        flags: [
          "noscript",
          "stale",
          "skip_monitor",
          "no_mandatory_keys",
          "movablekeys",
          "script_runner"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      evalsha_ro: {
        arity: -3,
        flags: [
          "readonly",
          "noscript",
          "stale",
          "skip_monitor",
          "no_mandatory_keys",
          "movablekeys",
          "script_runner"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      exec: {
        arity: 1,
        flags: [
          "noscript",
          "loading",
          "stale",
          "skip_slowlog"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      exists: {
        arity: -2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: -1,
        requestPolicy: "multi_shard",
        responsePolicy: "agg_sum",
        step: 1
      },
      expire: {
        arity: -3,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      expireat: {
        arity: -3,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      expiretime: {
        arity: 2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      failover: {
        arity: -1,
        flags: [
          "admin",
          "noscript",
          "stale"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      fcall: {
        arity: -3,
        flags: [
          "noscript",
          "stale",
          "skip_monitor",
          "no_mandatory_keys",
          "movablekeys",
          "script_runner"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      fcall_ro: {
        arity: -3,
        flags: [
          "readonly",
          "noscript",
          "stale",
          "skip_monitor",
          "no_mandatory_keys",
          "movablekeys",
          "script_runner"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      flushall: {
        arity: -1,
        flags: [
          "write"
        ],
        keyStart: 0,
        keyStop: 0,
        requestPolicy: "all_shards",
        responsePolicy: "all_succeeded",
        step: 0
      },
      flushdb: {
        arity: -1,
        flags: [
          "write"
        ],
        keyStart: 0,
        keyStop: 0,
        requestPolicy: "all_shards",
        responsePolicy: "all_succeeded",
        step: 0
      },
      function: {
        arity: -2,
        flags: [],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          delete: {
            arity: 3,
            flags: [
              "write",
              "noscript"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_shards",
            responsePolicy: "all_succeeded",
            step: 0
          },
          dump: {
            arity: 2,
            flags: [
              "noscript"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          flush: {
            arity: -2,
            flags: [
              "write",
              "noscript"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_shards",
            responsePolicy: "all_succeeded",
            step: 0
          },
          help: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          kill: {
            arity: 2,
            flags: [
              "noscript",
              "allow_busy"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_shards",
            responsePolicy: "one_succeeded",
            step: 0
          },
          list: {
            arity: -2,
            flags: [
              "noscript"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          load: {
            arity: -3,
            flags: [
              "write",
              "denyoom",
              "noscript"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_shards",
            responsePolicy: "all_succeeded",
            step: 0
          },
          restore: {
            arity: -3,
            flags: [
              "write",
              "denyoom",
              "noscript"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_shards",
            responsePolicy: "all_succeeded",
            step: 0
          },
          stats: {
            arity: 2,
            flags: [
              "noscript",
              "allow_busy"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_shards",
            responsePolicy: "special",
            step: 0
          }
        }
      },
      geoadd: {
        arity: -5,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      geodist: {
        arity: -4,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      geohash: {
        arity: -2,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      geopos: {
        arity: -2,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      georadius: {
        arity: -6,
        flags: [
          "write",
          "denyoom",
          "movablekeys"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      georadius_ro: {
        arity: -6,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      georadiusbymember: {
        arity: -5,
        flags: [
          "write",
          "denyoom",
          "movablekeys"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      georadiusbymember_ro: {
        arity: -5,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      geosearch: {
        arity: -7,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      geosearchstore: {
        arity: -8,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 2,
        step: 1
      },
      get: {
        arity: 2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      getbit: {
        arity: 3,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      getdel: {
        arity: 2,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      getex: {
        arity: -2,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      getrange: {
        arity: 4,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      getset: {
        arity: 3,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hdel: {
        arity: -3,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hello: {
        arity: -1,
        flags: [
          "noscript",
          "loading",
          "stale",
          "fast",
          "no_auth",
          "allow_busy"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      hexists: {
        arity: 3,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hexpire: {
        arity: -6,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hexpireat: {
        arity: -6,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hexpiretime: {
        arity: -5,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hget: {
        arity: 3,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hgetall: {
        arity: 2,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hgetdel: {
        arity: -5,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hgetex: {
        arity: -5,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      himport: {
        arity: -2,
        flags: [],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          discard: {
            arity: 3,
            flags: [],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_shards",
            step: 0
          },
          discardall: {
            arity: 2,
            flags: [],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_shards",
            step: 0
          },
          prepare: {
            arity: -4,
            flags: [
              "denyoom"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_shards",
            step: 0
          },
          set: {
            arity: -5,
            flags: [
              "write",
              "denyoom"
            ],
            keyStart: 2,
            keyStop: 2,
            step: 1
          }
        }
      },
      hincrby: {
        arity: 4,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hincrbyfloat: {
        arity: 4,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hkeys: {
        arity: 2,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hlen: {
        arity: 2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hmget: {
        arity: -3,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hmset: {
        arity: -4,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hotkeys: {
        arity: -2,
        flags: [],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          get: {
            arity: 2,
            flags: [
              "admin",
              "noscript"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "special",
            responsePolicy: "special",
            step: 0
          },
          help: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          reset: {
            arity: 2,
            flags: [
              "admin",
              "noscript"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "special",
            step: 0
          },
          start: {
            arity: -2,
            flags: [
              "admin",
              "noscript"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "special",
            step: 0
          },
          stop: {
            arity: 2,
            flags: [
              "admin",
              "noscript"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "special",
            step: 0
          }
        }
      },
      hpersist: {
        arity: -5,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hpexpire: {
        arity: -6,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hpexpireat: {
        arity: -6,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hpexpiretime: {
        arity: -5,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hpttl: {
        arity: -5,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hrandfield: {
        arity: -2,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hscan: {
        arity: -3,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hset: {
        arity: -4,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hsetex: {
        arity: -6,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hsetnx: {
        arity: 4,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hstrlen: {
        arity: 3,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      httl: {
        arity: -5,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      hvals: {
        arity: 2,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      incr: {
        arity: 2,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      incrby: {
        arity: 3,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      incrbyfloat: {
        arity: 3,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      increx: {
        arity: -2,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      info: {
        arity: -1,
        flags: [
          "loading",
          "stale"
        ],
        keyStart: 0,
        keyStop: 0,
        requestPolicy: "all_shards",
        responsePolicy: "special",
        step: 0
      },
      keys: {
        arity: 2,
        flags: [
          "readonly"
        ],
        keyStart: 0,
        keyStop: 0,
        requestPolicy: "all_shards",
        step: 0
      },
      lastsave: {
        arity: 1,
        flags: [
          "loading",
          "stale",
          "fast"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      latency: {
        arity: -2,
        flags: [],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          doctor: {
            arity: 2,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            responsePolicy: "special",
            step: 0
          },
          graph: {
            arity: 3,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            responsePolicy: "special",
            step: 0
          },
          help: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          histogram: {
            arity: -2,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            responsePolicy: "special",
            step: 0
          },
          history: {
            arity: 3,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            responsePolicy: "special",
            step: 0
          },
          latest: {
            arity: 2,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            responsePolicy: "special",
            step: 0
          },
          reset: {
            arity: -2,
            flags: [
              "admin",
              "noscript",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            responsePolicy: "agg_sum",
            step: 0
          }
        }
      },
      lcs: {
        arity: -3,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 2,
        step: 1
      },
      lindex: {
        arity: 3,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      linsert: {
        arity: 5,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      llen: {
        arity: 2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      lmove: {
        arity: 5,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 2,
        step: 1
      },
      lmovem: {
        arity: -5,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 2,
        step: 1
      },
      lmpop: {
        arity: -4,
        flags: [
          "write",
          "movablekeys"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      lolwut: {
        arity: -1,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      lpop: {
        arity: -2,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      lpos: {
        arity: -3,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      lpush: {
        arity: -3,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      lpushx: {
        arity: -3,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      lrange: {
        arity: 4,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      lrem: {
        arity: 4,
        flags: [
          "write"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      lset: {
        arity: 4,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      ltrim: {
        arity: 4,
        flags: [
          "write"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      memory: {
        arity: -2,
        flags: [],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          doctor: {
            arity: 2,
            flags: [],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_shards",
            responsePolicy: "special",
            step: 0
          },
          help: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          "malloc-stats": {
            arity: 2,
            flags: [],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_shards",
            responsePolicy: "special",
            step: 0
          },
          purge: {
            arity: 2,
            flags: [],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_shards",
            responsePolicy: "all_succeeded",
            step: 0
          },
          stats: {
            arity: 2,
            flags: [],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_shards",
            responsePolicy: "special",
            step: 0
          },
          usage: {
            arity: -3,
            flags: [
              "readonly"
            ],
            keyStart: 2,
            keyStop: 2,
            step: 1
          }
        }
      },
      mget: {
        arity: -2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: -1,
        requestPolicy: "multi_shard",
        step: 1
      },
      migrate: {
        arity: -6,
        flags: [
          "write",
          "movablekeys"
        ],
        keyStart: 3,
        keyStop: 3,
        step: 1
      },
      module: {
        arity: -2,
        flags: [],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          help: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          list: {
            arity: 2,
            flags: [
              "admin",
              "noscript"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          load: {
            arity: -3,
            flags: [
              "admin",
              "noscript",
              "no_async_loading"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          loadex: {
            arity: -3,
            flags: [
              "admin",
              "noscript",
              "no_async_loading"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          unload: {
            arity: 3,
            flags: [
              "admin",
              "noscript",
              "no_async_loading"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          }
        }
      },
      monitor: {
        arity: 1,
        flags: [
          "admin",
          "noscript",
          "loading",
          "stale"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      move: {
        arity: 3,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      mset: {
        arity: -3,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: -1,
        requestPolicy: "multi_shard",
        responsePolicy: "all_succeeded",
        step: 2
      },
      msetex: {
        arity: -4,
        flags: [
          "write",
          "denyoom",
          "movablekeys"
        ],
        keyStart: 0,
        keyStop: 0,
        requestPolicy: "multi_shard",
        responsePolicy: "all_succeeded",
        step: 0
      },
      msetnx: {
        arity: -3,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: -1,
        step: 2
      },
      multi: {
        arity: 1,
        flags: [
          "noscript",
          "loading",
          "stale",
          "fast",
          "allow_busy"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      object: {
        arity: -2,
        flags: [],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          encoding: {
            arity: 3,
            flags: [
              "readonly"
            ],
            keyStart: 2,
            keyStop: 2,
            step: 1
          },
          freq: {
            arity: 3,
            flags: [
              "readonly"
            ],
            keyStart: 2,
            keyStop: 2,
            step: 1
          },
          help: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          idletime: {
            arity: 3,
            flags: [
              "readonly"
            ],
            keyStart: 2,
            keyStop: 2,
            step: 1
          },
          refcount: {
            arity: 3,
            flags: [
              "readonly"
            ],
            keyStart: 2,
            keyStop: 2,
            step: 1
          }
        }
      },
      persist: {
        arity: 2,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      pexpire: {
        arity: -3,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      pexpireat: {
        arity: -3,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      pexpiretime: {
        arity: 2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      pfadd: {
        arity: -2,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      pfcount: {
        arity: -2,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: -1,
        step: 1
      },
      pfdebug: {
        arity: 3,
        flags: [
          "write",
          "denyoom",
          "admin"
        ],
        keyStart: 2,
        keyStop: 2,
        step: 1
      },
      pfmerge: {
        arity: -2,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: -1,
        step: 1
      },
      pfselftest: {
        arity: 1,
        flags: [
          "admin"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      ping: {
        arity: -1,
        flags: [
          "fast"
        ],
        keyStart: 0,
        keyStop: 0,
        requestPolicy: "all_shards",
        responsePolicy: "all_succeeded",
        step: 0
      },
      psetex: {
        arity: 4,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      psubscribe: {
        arity: -2,
        flags: [
          "denyoom",
          "pubsub",
          "noscript",
          "loading",
          "stale"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      psync: {
        arity: -3,
        flags: [
          "admin",
          "noscript",
          "no_async_loading",
          "no_multi"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      pttl: {
        arity: 2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      publish: {
        arity: 3,
        flags: [
          "pubsub",
          "loading",
          "stale",
          "fast"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      pubsub: {
        arity: -2,
        flags: [],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          channels: {
            arity: -2,
            flags: [
              "pubsub",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          help: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          numpat: {
            arity: 2,
            flags: [
              "pubsub",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          numsub: {
            arity: -2,
            flags: [
              "pubsub",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          shardchannels: {
            arity: -2,
            flags: [
              "pubsub",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          shardnumsub: {
            arity: -2,
            flags: [
              "pubsub",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          }
        }
      },
      punsubscribe: {
        arity: -1,
        flags: [
          "pubsub",
          "noscript",
          "loading",
          "stale"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      quit: {
        arity: -1,
        flags: [
          "noscript",
          "loading",
          "stale",
          "fast",
          "no_auth",
          "allow_busy"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      randomkey: {
        arity: 1,
        flags: [
          "readonly"
        ],
        keyStart: 0,
        keyStop: 0,
        requestPolicy: "all_shards",
        responsePolicy: "special",
        step: 0
      },
      readonly: {
        arity: 1,
        flags: [
          "loading",
          "stale",
          "fast"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      readwrite: {
        arity: 1,
        flags: [
          "loading",
          "stale",
          "fast"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      rename: {
        arity: 3,
        flags: [
          "write"
        ],
        keyStart: 1,
        keyStop: 2,
        step: 1
      },
      renamenx: {
        arity: 3,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 2,
        step: 1
      },
      replconf: {
        arity: -1,
        flags: [
          "admin",
          "noscript",
          "loading",
          "stale",
          "allow_busy"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      replicaof: {
        arity: 3,
        flags: [
          "admin",
          "noscript",
          "stale",
          "no_async_loading"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      reset: {
        arity: 1,
        flags: [
          "noscript",
          "loading",
          "stale",
          "fast",
          "no_auth",
          "allow_busy"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      restore: {
        arity: -4,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      "restore-asking": {
        arity: -4,
        flags: [
          "write",
          "denyoom",
          "asking"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      role: {
        arity: 1,
        flags: [
          "noscript",
          "loading",
          "stale",
          "fast"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      rpop: {
        arity: -2,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      rpoplpush: {
        arity: 3,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 2,
        step: 1
      },
      rpush: {
        arity: -3,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      rpushx: {
        arity: -3,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      sadd: {
        arity: -3,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      saddex: {
        arity: -5,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      save: {
        arity: 1,
        flags: [
          "admin",
          "noscript",
          "no_async_loading",
          "no_multi"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      scan: {
        arity: -2,
        flags: [
          "readonly"
        ],
        keyStart: 0,
        keyStop: 0,
        requestPolicy: "special",
        responsePolicy: "special",
        step: 0
      },
      scard: {
        arity: 2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      script: {
        arity: -2,
        flags: [],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          debug: {
            arity: 3,
            flags: [
              "noscript"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          exists: {
            arity: -3,
            flags: [
              "noscript"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_shards",
            responsePolicy: "agg_logical_and",
            step: 0
          },
          flush: {
            arity: -2,
            flags: [
              "noscript"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            responsePolicy: "all_succeeded",
            step: 0
          },
          help: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          kill: {
            arity: 2,
            flags: [
              "noscript",
              "allow_busy"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_shards",
            responsePolicy: "one_succeeded",
            step: 0
          },
          load: {
            arity: 3,
            flags: [
              "noscript",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            responsePolicy: "all_succeeded",
            step: 0
          }
        }
      },
      sdiff: {
        arity: -2,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: -1,
        step: 1
      },
      sdiffcard: {
        arity: -3,
        flags: [
          "readonly",
          "movablekeys"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      sdiffstore: {
        arity: -3,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: -1,
        step: 1
      },
      select: {
        arity: 2,
        flags: [
          "loading",
          "stale",
          "fast"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      set: {
        arity: -3,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      setbit: {
        arity: 4,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      setex: {
        arity: 4,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      setnx: {
        arity: 3,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      setrange: {
        arity: 4,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      sexpire: {
        arity: -6,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      sexpireat: {
        arity: -6,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      sexpiretime: {
        arity: -5,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      shutdown: {
        arity: -1,
        flags: [
          "admin",
          "noscript",
          "loading",
          "stale",
          "no_multi",
          "allow_busy"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      sinter: {
        arity: -2,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: -1,
        step: 1
      },
      sintercard: {
        arity: -3,
        flags: [
          "readonly",
          "movablekeys"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      sinterstore: {
        arity: -3,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: -1,
        step: 1
      },
      sismember: {
        arity: 3,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      slaveof: {
        arity: 3,
        flags: [
          "admin",
          "noscript",
          "stale",
          "no_async_loading"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      slowlog: {
        arity: -2,
        flags: [],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          get: {
            arity: -2,
            flags: [
              "admin",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            step: 0
          },
          help: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          len: {
            arity: 2,
            flags: [
              "admin",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            responsePolicy: "agg_sum",
            step: 0
          },
          reset: {
            arity: 2,
            flags: [
              "admin",
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            requestPolicy: "all_nodes",
            responsePolicy: "all_succeeded",
            step: 0
          }
        }
      },
      smembers: {
        arity: 2,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      smismember: {
        arity: -3,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      smove: {
        arity: 4,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 2,
        step: 1
      },
      sort: {
        arity: -2,
        flags: [
          "write",
          "denyoom",
          "movablekeys"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      sort_ro: {
        arity: -2,
        flags: [
          "readonly",
          "movablekeys"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      spersist: {
        arity: -5,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      spexpire: {
        arity: -6,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      spexpireat: {
        arity: -6,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      spexpiretime: {
        arity: -5,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      spop: {
        arity: -2,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      spttl: {
        arity: -5,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      spublish: {
        arity: 3,
        flags: [
          "pubsub",
          "loading",
          "stale",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      srandmember: {
        arity: -2,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      srem: {
        arity: -3,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      sscan: {
        arity: -3,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      ssubscribe: {
        arity: -2,
        flags: [
          "denyoom",
          "pubsub",
          "noscript",
          "loading",
          "stale"
        ],
        keyStart: 1,
        keyStop: -1,
        step: 1
      },
      strlen: {
        arity: 2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      sttl: {
        arity: -5,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      subscribe: {
        arity: -2,
        flags: [
          "denyoom",
          "pubsub",
          "noscript",
          "loading",
          "stale"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      substr: {
        arity: 4,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      sunion: {
        arity: -2,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: -1,
        step: 1
      },
      sunioncard: {
        arity: -3,
        flags: [
          "readonly",
          "movablekeys"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      sunionstore: {
        arity: -3,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: -1,
        step: 1
      },
      sunsubscribe: {
        arity: -1,
        flags: [
          "pubsub",
          "noscript",
          "loading",
          "stale"
        ],
        keyStart: 1,
        keyStop: -1,
        step: 1
      },
      swapdb: {
        arity: 3,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      sync: {
        arity: 1,
        flags: [
          "admin",
          "noscript",
          "no_async_loading",
          "no_multi"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      time: {
        arity: 1,
        flags: [
          "loading",
          "stale",
          "fast"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      touch: {
        arity: -2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: -1,
        requestPolicy: "multi_shard",
        responsePolicy: "agg_sum",
        step: 1
      },
      trimslots: {
        arity: -5,
        flags: [
          "write"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      ttl: {
        arity: 2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      type: {
        arity: 2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      unlink: {
        arity: -2,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: -1,
        requestPolicy: "multi_shard",
        responsePolicy: "agg_sum",
        step: 1
      },
      unsubscribe: {
        arity: -1,
        flags: [
          "pubsub",
          "noscript",
          "loading",
          "stale"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      unwatch: {
        arity: 1,
        flags: [
          "noscript",
          "loading",
          "stale",
          "fast",
          "allow_busy"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      vadd: {
        arity: -5,
        flags: [
          "write",
          "denyoom",
          "module"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      vcard: {
        arity: 2,
        flags: [
          "readonly",
          "module",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      vdim: {
        arity: 2,
        flags: [
          "readonly",
          "module",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      vemb: {
        arity: -3,
        flags: [
          "readonly",
          "module",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      vgetattr: {
        arity: 3,
        flags: [
          "readonly",
          "module",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      vinfo: {
        arity: 2,
        flags: [
          "readonly",
          "module",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      vismember: {
        arity: 3,
        flags: [
          "readonly",
          "module"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      vlinks: {
        arity: -3,
        flags: [
          "readonly",
          "module",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      vrandmember: {
        arity: -2,
        flags: [
          "readonly",
          "module"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      vrange: {
        arity: -4,
        flags: [
          "readonly",
          "module"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      vrem: {
        arity: 3,
        flags: [
          "write",
          "module"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      vsetattr: {
        arity: 4,
        flags: [
          "write",
          "module",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      vsim: {
        arity: -4,
        flags: [
          "readonly",
          "module"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      wait: {
        arity: 3,
        flags: [
          "blocking"
        ],
        keyStart: 0,
        keyStop: 0,
        requestPolicy: "all_shards",
        responsePolicy: "agg_min",
        step: 0
      },
      waitaof: {
        arity: 4,
        flags: [
          "blocking"
        ],
        keyStart: 0,
        keyStop: 0,
        requestPolicy: "all_shards",
        responsePolicy: "agg_min",
        step: 0
      },
      watch: {
        arity: -2,
        flags: [
          "noscript",
          "loading",
          "stale",
          "fast",
          "allow_busy"
        ],
        keyStart: 1,
        keyStop: -1,
        step: 1
      },
      xack: {
        arity: -4,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      xackdel: {
        arity: -6,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      xadd: {
        arity: -5,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      xautoclaim: {
        arity: -6,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      xcfgset: {
        arity: -2,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      xclaim: {
        arity: -6,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      xdel: {
        arity: -3,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      xdelex: {
        arity: -5,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      xgroup: {
        arity: -2,
        flags: [],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          create: {
            arity: -5,
            flags: [
              "write",
              "denyoom"
            ],
            keyStart: 2,
            keyStop: 2,
            step: 1
          },
          createconsumer: {
            arity: 5,
            flags: [
              "write",
              "denyoom"
            ],
            keyStart: 2,
            keyStop: 2,
            step: 1
          },
          delconsumer: {
            arity: 5,
            flags: [
              "write"
            ],
            keyStart: 2,
            keyStop: 2,
            step: 1
          },
          destroy: {
            arity: 4,
            flags: [
              "write"
            ],
            keyStart: 2,
            keyStop: 2,
            step: 1
          },
          help: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          setid: {
            arity: -5,
            flags: [
              "write"
            ],
            keyStart: 2,
            keyStop: 2,
            step: 1
          }
        }
      },
      xidmprecord: {
        arity: 5,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      xinfo: {
        arity: -2,
        flags: [],
        keyStart: 0,
        keyStop: 0,
        step: 0,
        subcommands: {
          consumers: {
            arity: 4,
            flags: [
              "readonly"
            ],
            keyStart: 2,
            keyStop: 2,
            step: 1
          },
          groups: {
            arity: 3,
            flags: [
              "readonly"
            ],
            keyStart: 2,
            keyStop: 2,
            step: 1
          },
          help: {
            arity: 2,
            flags: [
              "loading",
              "stale"
            ],
            keyStart: 0,
            keyStop: 0,
            step: 0
          },
          stream: {
            arity: -3,
            flags: [
              "readonly"
            ],
            keyStart: 2,
            keyStop: 2,
            step: 1
          }
        }
      },
      xlen: {
        arity: 2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      xnack: {
        arity: -7,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      xpending: {
        arity: -3,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      xrange: {
        arity: -4,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      xread: {
        arity: -4,
        flags: [
          "readonly",
          "blocking",
          "movablekeys"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      xreadgroup: {
        arity: -7,
        flags: [
          "write",
          "blocking",
          "movablekeys"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      xrevrange: {
        arity: -4,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      xsetid: {
        arity: -3,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      xtrim: {
        arity: -4,
        flags: [
          "write"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zadd: {
        arity: -4,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zcard: {
        arity: 2,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zcount: {
        arity: 4,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zdiff: {
        arity: -3,
        flags: [
          "readonly",
          "movablekeys"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      zdiffstore: {
        arity: -4,
        flags: [
          "write",
          "denyoom",
          "movablekeys"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zincrby: {
        arity: 4,
        flags: [
          "write",
          "denyoom",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zinter: {
        arity: -3,
        flags: [
          "readonly",
          "movablekeys"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      zintercard: {
        arity: -3,
        flags: [
          "readonly",
          "movablekeys"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      zinterstore: {
        arity: -4,
        flags: [
          "write",
          "denyoom",
          "movablekeys"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zlexcount: {
        arity: 4,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zmove: {
        arity: -4,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 2,
        step: 1
      },
      zmovemember: {
        arity: -6,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 2,
        step: 1
      },
      zmpop: {
        arity: -4,
        flags: [
          "write",
          "movablekeys"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      zmscore: {
        arity: -3,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zpopmax: {
        arity: -2,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zpopmin: {
        arity: -2,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zrandmember: {
        arity: -2,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zrange: {
        arity: -4,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zrangebylex: {
        arity: -4,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zrangebyscore: {
        arity: -4,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zrangestore: {
        arity: -5,
        flags: [
          "write",
          "denyoom"
        ],
        keyStart: 1,
        keyStop: 2,
        step: 1
      },
      zrank: {
        arity: -3,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zrem: {
        arity: -3,
        flags: [
          "write",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zremrangebylex: {
        arity: 4,
        flags: [
          "write"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zremrangebyrank: {
        arity: 4,
        flags: [
          "write"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zremrangebyscore: {
        arity: 4,
        flags: [
          "write"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zrevrange: {
        arity: -4,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zrevrangebylex: {
        arity: -4,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zrevrangebyscore: {
        arity: -4,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zrevrank: {
        arity: -3,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zscan: {
        arity: -3,
        flags: [
          "readonly"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zscore: {
        arity: 3,
        flags: [
          "readonly",
          "fast"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      },
      zunion: {
        arity: -3,
        flags: [
          "readonly",
          "movablekeys"
        ],
        keyStart: 0,
        keyStop: 0,
        step: 0
      },
      zunionstore: {
        arity: -4,
        flags: [
          "write",
          "denyoom",
          "movablekeys"
        ],
        keyStart: 1,
        keyStop: 1,
        step: 1
      }
    };
  }
});

// node_modules/@ioredis/commands/built/index.js
var require_built = __commonJS({
  "node_modules/@ioredis/commands/built/index.js"(exports2) {
    "use strict";
    var __importDefault = exports2 && exports2.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.list = void 0;
    exports2.exists = exists;
    exports2.hasFlag = hasFlag;
    exports2.getKeyIndexes = getKeyIndexes;
    var commands_json_1 = __importDefault(require_commands());
    var commandMetadata = commands_json_1.default;
    exports2.list = Object.keys(commandMetadata);
    var flags = {};
    exports2.list.forEach((commandName) => {
      flags[commandName] = commandMetadata[commandName].flags.reduce(function(flags2, flag) {
        flags2[flag] = true;
        return flags2;
      }, {});
    });
    function exists(commandName, options) {
      commandName = (options === null || options === void 0 ? void 0 : options.caseInsensitive) ? String(commandName).toLowerCase() : commandName;
      return Boolean(commandMetadata[commandName]);
    }
    function hasFlag(commandName, flag, options) {
      commandName = (options === null || options === void 0 ? void 0 : options.nameCaseInsensitive) ? String(commandName).toLowerCase() : commandName;
      if (!flags[commandName]) {
        throw new Error("Unknown command " + commandName);
      }
      return Boolean(flags[commandName][flag]);
    }
    function getKeyIndexes(commandName, args, options) {
      commandName = (options === null || options === void 0 ? void 0 : options.nameCaseInsensitive) ? String(commandName).toLowerCase() : commandName;
      const command = commandMetadata[commandName];
      if (!command) {
        throw new Error("Unknown command " + commandName);
      }
      if (!Array.isArray(args)) {
        throw new Error("Expect args to be an array");
      }
      let resolvedCommand = command;
      for (let i = 0; i < args.length && resolvedCommand.subcommands; i++) {
        const subcommand = resolvedCommand.subcommands[String(args[i]).toLowerCase()];
        if (!subcommand) {
          break;
        }
        resolvedCommand = subcommand;
      }
      const keys = [];
      const parseExternalKey = Boolean(options && options.parseExternalKey);
      const takeDynamicKeys = (args2, startIndex) => {
        const keys2 = [];
        const keyStop = Number(args2[startIndex]);
        for (let i = 0; i < keyStop; i++) {
          keys2.push(i + startIndex + 1);
        }
        return keys2;
      };
      const takeKeyAfterToken = (args2, startIndex, token) => {
        for (let i = startIndex; i < args2.length - 1; i += 1) {
          if (String(args2[i]).toLowerCase() === token.toLowerCase()) {
            return i + 1;
          }
        }
        return null;
      };
      switch (commandName) {
        case "zunionstore":
        case "zinterstore":
        case "zdiffstore":
          keys.push(0, ...takeDynamicKeys(args, 1));
          break;
        case "eval":
        case "evalsha":
        case "eval_ro":
        case "evalsha_ro":
        case "fcall":
        case "fcall_ro":
        case "blmpop":
        case "bzmpop":
          keys.push(...takeDynamicKeys(args, 1));
          break;
        case "sdiffcard":
        case "sintercard":
        case "sunioncard":
        case "lmpop":
        case "zunion":
        case "zinter":
        case "zmpop":
        case "zintercard":
        case "zdiff": {
          keys.push(...takeDynamicKeys(args, 0));
          break;
        }
        case "msetex": {
          const numKeys = Number(args[0]);
          for (let i = 0; i < numKeys; i++) {
            keys.push(1 + i * 2);
          }
          break;
        }
        case "georadius": {
          keys.push(0);
          const storeKey = takeKeyAfterToken(args, 5, "STORE");
          if (storeKey)
            keys.push(storeKey);
          const distKey = takeKeyAfterToken(args, 5, "STOREDIST");
          if (distKey)
            keys.push(distKey);
          break;
        }
        case "georadiusbymember": {
          keys.push(0);
          const storeKey = takeKeyAfterToken(args, 4, "STORE");
          if (storeKey)
            keys.push(storeKey);
          const distKey = takeKeyAfterToken(args, 4, "STOREDIST");
          if (distKey)
            keys.push(distKey);
          break;
        }
        case "sort":
        case "sort_ro":
          keys.push(0);
          for (let i = 1; i < args.length - 1; i++) {
            let arg = args[i];
            if (typeof arg !== "string") {
              continue;
            }
            const directive = arg.toUpperCase();
            if (directive === "GET") {
              i += 1;
              arg = args[i];
              if (arg !== "#") {
                if (parseExternalKey) {
                  keys.push([i, getExternalKeyNameLength(arg)]);
                } else {
                  keys.push(i);
                }
              }
            } else if (directive === "BY") {
              i += 1;
              if (parseExternalKey) {
                keys.push([i, getExternalKeyNameLength(args[i])]);
              } else {
                keys.push(i);
              }
            } else if (directive === "STORE") {
              i += 1;
              keys.push(i);
            }
          }
          break;
        case "migrate":
          if (args[2] === "") {
            for (let i = 5; i < args.length - 1; i++) {
              const arg = args[i];
              if (typeof arg === "string" && arg.toUpperCase() === "KEYS") {
                for (let j = i + 1; j < args.length; j++) {
                  keys.push(j);
                }
                break;
              }
            }
          } else {
            keys.push(2);
          }
          break;
        case "xreadgroup":
        case "xread":
          for (let i = commandName === "xread" ? 0 : 3; i < args.length - 1; i++) {
            if (String(args[i]).toUpperCase() === "STREAMS") {
              for (let j = i + 1; j <= i + (args.length - 1 - i) / 2; j++) {
                keys.push(j);
              }
              break;
            }
          }
          break;
        default:
          if (resolvedCommand.step > 0) {
            const keyStart = resolvedCommand.keyStart - 1;
            const keyStop = resolvedCommand.keyStop > 0 ? resolvedCommand.keyStop : args.length + resolvedCommand.keyStop + 1;
            for (let i = keyStart; i < keyStop; i += resolvedCommand.step) {
              keys.push(i);
            }
          }
          break;
      }
      return keys;
    }
    function getExternalKeyNameLength(key) {
      if (typeof key !== "string") {
        key = String(key);
      }
      const hashPos = key.indexOf("->");
      return hashPos === -1 ? key.length : hashPos;
    }
  }
});

// node_modules/redis-errors/lib/old.js
var require_old = __commonJS({
  "node_modules/redis-errors/lib/old.js"(exports2, module2) {
    "use strict";
    var assert = require("assert");
    var util = require("util");
    function RedisError(message) {
      Object.defineProperty(this, "message", {
        value: message || "",
        configurable: true,
        writable: true
      });
      Error.captureStackTrace(this, this.constructor);
    }
    util.inherits(RedisError, Error);
    Object.defineProperty(RedisError.prototype, "name", {
      value: "RedisError",
      configurable: true,
      writable: true
    });
    function ParserError(message, buffer, offset) {
      assert(buffer);
      assert.strictEqual(typeof offset, "number");
      Object.defineProperty(this, "message", {
        value: message || "",
        configurable: true,
        writable: true
      });
      const tmp = Error.stackTraceLimit;
      Error.stackTraceLimit = 2;
      Error.captureStackTrace(this, this.constructor);
      Error.stackTraceLimit = tmp;
      this.offset = offset;
      this.buffer = buffer;
    }
    util.inherits(ParserError, RedisError);
    Object.defineProperty(ParserError.prototype, "name", {
      value: "ParserError",
      configurable: true,
      writable: true
    });
    function ReplyError(message) {
      Object.defineProperty(this, "message", {
        value: message || "",
        configurable: true,
        writable: true
      });
      const tmp = Error.stackTraceLimit;
      Error.stackTraceLimit = 2;
      Error.captureStackTrace(this, this.constructor);
      Error.stackTraceLimit = tmp;
    }
    util.inherits(ReplyError, RedisError);
    Object.defineProperty(ReplyError.prototype, "name", {
      value: "ReplyError",
      configurable: true,
      writable: true
    });
    function AbortError(message) {
      Object.defineProperty(this, "message", {
        value: message || "",
        configurable: true,
        writable: true
      });
      Error.captureStackTrace(this, this.constructor);
    }
    util.inherits(AbortError, RedisError);
    Object.defineProperty(AbortError.prototype, "name", {
      value: "AbortError",
      configurable: true,
      writable: true
    });
    function InterruptError(message) {
      Object.defineProperty(this, "message", {
        value: message || "",
        configurable: true,
        writable: true
      });
      Error.captureStackTrace(this, this.constructor);
    }
    util.inherits(InterruptError, AbortError);
    Object.defineProperty(InterruptError.prototype, "name", {
      value: "InterruptError",
      configurable: true,
      writable: true
    });
    module2.exports = {
      RedisError,
      ParserError,
      ReplyError,
      AbortError,
      InterruptError
    };
  }
});

// node_modules/redis-errors/lib/modern.js
var require_modern = __commonJS({
  "node_modules/redis-errors/lib/modern.js"(exports2, module2) {
    "use strict";
    var assert = require("assert");
    var RedisError = class extends Error {
      get name() {
        return this.constructor.name;
      }
    };
    var ParserError = class extends RedisError {
      constructor(message, buffer, offset) {
        assert(buffer);
        assert.strictEqual(typeof offset, "number");
        const tmp = Error.stackTraceLimit;
        Error.stackTraceLimit = 2;
        super(message);
        Error.stackTraceLimit = tmp;
        this.offset = offset;
        this.buffer = buffer;
      }
      get name() {
        return this.constructor.name;
      }
    };
    var ReplyError = class extends RedisError {
      constructor(message) {
        const tmp = Error.stackTraceLimit;
        Error.stackTraceLimit = 2;
        super(message);
        Error.stackTraceLimit = tmp;
      }
      get name() {
        return this.constructor.name;
      }
    };
    var AbortError = class extends RedisError {
      get name() {
        return this.constructor.name;
      }
    };
    var InterruptError = class extends AbortError {
      get name() {
        return this.constructor.name;
      }
    };
    module2.exports = {
      RedisError,
      ParserError,
      ReplyError,
      AbortError,
      InterruptError
    };
  }
});

// node_modules/redis-errors/index.js
var require_redis_errors = __commonJS({
  "node_modules/redis-errors/index.js"(exports2, module2) {
    "use strict";
    var Errors = process.version.charCodeAt(1) < 55 && process.version.charCodeAt(2) === 46 ? require_old() : require_modern();
    module2.exports = Errors;
  }
});

// node_modules/standard-as-callback/built/utils.js
var require_utils = __commonJS({
  "node_modules/standard-as-callback/built/utils.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.tryCatch = exports2.errorObj = void 0;
    exports2.errorObj = { e: {} };
    var tryCatchTarget;
    function tryCatcher(err, val) {
      try {
        const target = tryCatchTarget;
        tryCatchTarget = null;
        return target.apply(this, arguments);
      } catch (e) {
        exports2.errorObj.e = e;
        return exports2.errorObj;
      }
    }
    function tryCatch(fn) {
      tryCatchTarget = fn;
      return tryCatcher;
    }
    exports2.tryCatch = tryCatch;
  }
});

// node_modules/standard-as-callback/built/index.js
var require_built2 = __commonJS({
  "node_modules/standard-as-callback/built/index.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var utils_1 = require_utils();
    function throwLater(e) {
      setTimeout(function() {
        throw e;
      }, 0);
    }
    function asCallback(promise, nodeback, options) {
      if (typeof nodeback === "function") {
        promise.then((val) => {
          let ret;
          if (options !== void 0 && Object(options).spread && Array.isArray(val)) {
            ret = utils_1.tryCatch(nodeback).apply(void 0, [null].concat(val));
          } else {
            ret = val === void 0 ? utils_1.tryCatch(nodeback)(null) : utils_1.tryCatch(nodeback)(null, val);
          }
          if (ret === utils_1.errorObj) {
            throwLater(ret.e);
          }
        }, (cause) => {
          if (!cause) {
            const newReason = new Error(cause + "");
            Object.assign(newReason, { cause });
            cause = newReason;
          }
          const ret = utils_1.tryCatch(nodeback)(cause);
          if (ret === utils_1.errorObj) {
            throwLater(ret.e);
          }
        });
      }
      return promise;
    }
    exports2.default = asCallback;
  }
});

// node_modules/ioredis/built/utils/calculateSlot.js
var require_calculateSlot = __commonJS({
  "node_modules/ioredis/built/utils/calculateSlot.js"(exports2, module2) {
    "use strict";
    var lookup = [
      0,
      4129,
      8258,
      12387,
      16516,
      20645,
      24774,
      28903,
      33032,
      37161,
      41290,
      45419,
      49548,
      53677,
      57806,
      61935,
      4657,
      528,
      12915,
      8786,
      21173,
      17044,
      29431,
      25302,
      37689,
      33560,
      45947,
      41818,
      54205,
      50076,
      62463,
      58334,
      9314,
      13379,
      1056,
      5121,
      25830,
      29895,
      17572,
      21637,
      42346,
      46411,
      34088,
      38153,
      58862,
      62927,
      50604,
      54669,
      13907,
      9842,
      5649,
      1584,
      30423,
      26358,
      22165,
      18100,
      46939,
      42874,
      38681,
      34616,
      63455,
      59390,
      55197,
      51132,
      18628,
      22757,
      26758,
      30887,
      2112,
      6241,
      10242,
      14371,
      51660,
      55789,
      59790,
      63919,
      35144,
      39273,
      43274,
      47403,
      23285,
      19156,
      31415,
      27286,
      6769,
      2640,
      14899,
      10770,
      56317,
      52188,
      64447,
      60318,
      39801,
      35672,
      47931,
      43802,
      27814,
      31879,
      19684,
      23749,
      11298,
      15363,
      3168,
      7233,
      60846,
      64911,
      52716,
      56781,
      44330,
      48395,
      36200,
      40265,
      32407,
      28342,
      24277,
      20212,
      15891,
      11826,
      7761,
      3696,
      65439,
      61374,
      57309,
      53244,
      48923,
      44858,
      40793,
      36728,
      37256,
      33193,
      45514,
      41451,
      53516,
      49453,
      61774,
      57711,
      4224,
      161,
      12482,
      8419,
      20484,
      16421,
      28742,
      24679,
      33721,
      37784,
      41979,
      46042,
      49981,
      54044,
      58239,
      62302,
      689,
      4752,
      8947,
      13010,
      16949,
      21012,
      25207,
      29270,
      46570,
      42443,
      38312,
      34185,
      62830,
      58703,
      54572,
      50445,
      13538,
      9411,
      5280,
      1153,
      29798,
      25671,
      21540,
      17413,
      42971,
      47098,
      34713,
      38840,
      59231,
      63358,
      50973,
      55100,
      9939,
      14066,
      1681,
      5808,
      26199,
      30326,
      17941,
      22068,
      55628,
      51565,
      63758,
      59695,
      39368,
      35305,
      47498,
      43435,
      22596,
      18533,
      30726,
      26663,
      6336,
      2273,
      14466,
      10403,
      52093,
      56156,
      60223,
      64286,
      35833,
      39896,
      43963,
      48026,
      19061,
      23124,
      27191,
      31254,
      2801,
      6864,
      10931,
      14994,
      64814,
      60687,
      56684,
      52557,
      48554,
      44427,
      40424,
      36297,
      31782,
      27655,
      23652,
      19525,
      15522,
      11395,
      7392,
      3265,
      61215,
      65342,
      53085,
      57212,
      44955,
      49082,
      36825,
      40952,
      28183,
      32310,
      20053,
      24180,
      11923,
      16050,
      3793,
      7920
    ];
    function toUTF8Array(str) {
      let char;
      let i = 0;
      let p = 0;
      const utf8 = [];
      const len = str.length;
      for (; i < len; i++) {
        char = str.charCodeAt(i);
        if (char < 128) {
          utf8[p++] = char;
        } else if (char < 2048) {
          utf8[p++] = char >> 6 | 192;
          utf8[p++] = char & 63 | 128;
        } else if ((char & 64512) === 55296 && i + 1 < str.length && (str.charCodeAt(i + 1) & 64512) === 56320) {
          char = 65536 + ((char & 1023) << 10) + (str.charCodeAt(++i) & 1023);
          utf8[p++] = char >> 18 | 240;
          utf8[p++] = char >> 12 & 63 | 128;
          utf8[p++] = char >> 6 & 63 | 128;
          utf8[p++] = char & 63 | 128;
        } else {
          if ((char & 63488) === 55296) {
            char = 65533;
          }
          utf8[p++] = char >> 12 | 224;
          utf8[p++] = char >> 6 & 63 | 128;
          utf8[p++] = char & 63 | 128;
        }
      }
      return utf8;
    }
    function generate(str) {
      let char;
      let i = 0;
      let start = -1;
      let done = false;
      let result = 0;
      let resultHash = 0;
      const utf8 = typeof str === "string" ? toUTF8Array(str) : str;
      const len = utf8.length;
      while (i < len) {
        char = utf8[i++];
        if (done || start === -1) {
          if (!done && char === 123) {
            start = i;
          }
        } else if (char !== 125) {
          resultHash = lookup[(char ^ resultHash >> 8) & 255] ^ resultHash << 8;
        } else if (i - 1 !== start) {
          return resultHash & 16383;
        } else {
          done = true;
        }
        result = lookup[(char ^ result >> 8) & 255] ^ result << 8;
      }
      return result & 16383;
    }
    var calculateSlot = generate;
    calculateSlot.generateMulti = function generateMulti(keys) {
      let i = 1;
      const len = keys.length;
      const base = generate(keys[0]);
      while (i < len) {
        if (generate(keys[i++]) !== base)
          return -1;
      }
      return base;
    };
    module2.exports = calculateSlot;
  }
});

// node_modules/ioredis/built/utils/defaults.js
var require_defaults = __commonJS({
  "node_modules/ioredis/built/utils/defaults.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.defaults = void 0;
    var IS_UNSIGNED_INTEGER = /^(?:0|[1-9]\d*)$/;
    function isNil(value) {
      return value == null;
    }
    function eq(value, other) {
      return value === other || Number.isNaN(value) && Number.isNaN(other);
    }
    function isLength(value) {
      return Number.isSafeInteger(value) && value >= 0;
    }
    function isArrayLike(value) {
      return value != null && typeof value !== "function" && isLength(value.length);
    }
    function isObject(value) {
      return value !== null && (typeof value === "object" || typeof value === "function");
    }
    function isIndex(value, length = Number.MAX_SAFE_INTEGER) {
      switch (typeof value) {
        case "number":
          return Number.isInteger(value) && value >= 0 && value < length;
        case "symbol":
          return false;
        case "string":
          return IS_UNSIGNED_INTEGER.test(value);
      }
    }
    function isIterateeCall(value, index, object) {
      if (!isObject(object)) {
        return false;
      }
      if (typeof index === "number" && isArrayLike(object) && isIndex(index) && index < object.length || typeof index === "string" && index in object) {
        return eq(object[index], value);
      }
      return false;
    }
    function defaults(object, ...sources) {
      object = Object(object);
      const objectProto = Object.prototype;
      let length = sources.length;
      const guard = length > 2 ? sources[2] : void 0;
      if (guard && isIterateeCall(sources[0], sources[1], guard)) {
        length = 1;
      }
      for (let i = 0; i < length; i++) {
        if (isNil(sources[i])) {
          continue;
        }
        const source = sources[i];
        for (const key in source) {
          const value = object[key];
          if (value === void 0 || !objectProto.hasOwnProperty.call(object, key) && eq(value, objectProto[key])) {
            object[key] = source[key];
          }
        }
      }
      return object;
    }
    exports2.defaults = defaults;
  }
});

// node_modules/ioredis/built/utils/isArguments.js
var require_isArguments = __commonJS({
  "node_modules/ioredis/built/utils/isArguments.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.isArguments = void 0;
    function getTag(value) {
      if (value == null) {
        return value === void 0 ? "[object Undefined]" : "[object Null]";
      }
      return Object.prototype.toString.call(value);
    }
    function isArguments(value) {
      return value !== null && typeof value === "object" && getTag(value) === "[object Arguments]";
    }
    exports2.isArguments = isArguments;
  }
});

// node_modules/ioredis/built/utils/lodash.js
var require_lodash = __commonJS({
  "node_modules/ioredis/built/utils/lodash.js"(exports2) {
    "use strict";
    var __createBinding = exports2 && exports2.__createBinding || (Object.create ? (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      var desc = Object.getOwnPropertyDescriptor(m, k);
      if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
        desc = { enumerable: true, get: function() {
          return m[k];
        } };
      }
      Object.defineProperty(o, k2, desc);
    }) : (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      o[k2] = m[k];
    }));
    var __exportStar = exports2 && exports2.__exportStar || function(m, exports3) {
      for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports3, p)) __createBinding(exports3, m, p);
    };
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.noop = void 0;
    function noop() {
    }
    exports2.noop = noop;
    __exportStar(require_defaults(), exports2);
    __exportStar(require_isArguments(), exports2);
  }
});

// node_modules/ms/index.js
var require_ms = __commonJS({
  "node_modules/ms/index.js"(exports2, module2) {
    var s = 1e3;
    var m = s * 60;
    var h = m * 60;
    var d = h * 24;
    var w = d * 7;
    var y = d * 365.25;
    module2.exports = function(val, options) {
      options = options || {};
      var type = typeof val;
      if (type === "string" && val.length > 0) {
        return parse(val);
      } else if (type === "number" && isFinite(val)) {
        return options.long ? fmtLong(val) : fmtShort(val);
      }
      throw new Error(
        "val is not a non-empty string or a valid number. val=" + JSON.stringify(val)
      );
    };
    function parse(str) {
      str = String(str);
      if (str.length > 100) {
        return;
      }
      var match = /^(-?(?:\d+)?\.?\d+) *(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)?$/i.exec(
        str
      );
      if (!match) {
        return;
      }
      var n2 = parseFloat(match[1]);
      var type = (match[2] || "ms").toLowerCase();
      switch (type) {
        case "years":
        case "year":
        case "yrs":
        case "yr":
        case "y":
          return n2 * y;
        case "weeks":
        case "week":
        case "w":
          return n2 * w;
        case "days":
        case "day":
        case "d":
          return n2 * d;
        case "hours":
        case "hour":
        case "hrs":
        case "hr":
        case "h":
          return n2 * h;
        case "minutes":
        case "minute":
        case "mins":
        case "min":
        case "m":
          return n2 * m;
        case "seconds":
        case "second":
        case "secs":
        case "sec":
        case "s":
          return n2 * s;
        case "milliseconds":
        case "millisecond":
        case "msecs":
        case "msec":
        case "ms":
          return n2;
        default:
          return void 0;
      }
    }
    function fmtShort(ms) {
      var msAbs = Math.abs(ms);
      if (msAbs >= d) {
        return Math.round(ms / d) + "d";
      }
      if (msAbs >= h) {
        return Math.round(ms / h) + "h";
      }
      if (msAbs >= m) {
        return Math.round(ms / m) + "m";
      }
      if (msAbs >= s) {
        return Math.round(ms / s) + "s";
      }
      return ms + "ms";
    }
    function fmtLong(ms) {
      var msAbs = Math.abs(ms);
      if (msAbs >= d) {
        return plural(ms, msAbs, d, "day");
      }
      if (msAbs >= h) {
        return plural(ms, msAbs, h, "hour");
      }
      if (msAbs >= m) {
        return plural(ms, msAbs, m, "minute");
      }
      if (msAbs >= s) {
        return plural(ms, msAbs, s, "second");
      }
      return ms + " ms";
    }
    function plural(ms, msAbs, n2, name) {
      var isPlural = msAbs >= n2 * 1.5;
      return Math.round(ms / n2) + " " + name + (isPlural ? "s" : "");
    }
  }
});

// node_modules/debug/src/common.js
var require_common = __commonJS({
  "node_modules/debug/src/common.js"(exports2, module2) {
    function setup(env) {
      createDebug.debug = createDebug;
      createDebug.default = createDebug;
      createDebug.coerce = coerce;
      createDebug.disable = disable;
      createDebug.enable = enable;
      createDebug.enabled = enabled;
      createDebug.humanize = require_ms();
      createDebug.destroy = destroy;
      Object.keys(env).forEach((key) => {
        createDebug[key] = env[key];
      });
      createDebug.names = [];
      createDebug.skips = [];
      createDebug.formatters = {};
      function selectColor(namespace) {
        let hash2 = 0;
        for (let i = 0; i < namespace.length; i++) {
          hash2 = (hash2 << 5) - hash2 + namespace.charCodeAt(i);
          hash2 |= 0;
        }
        return createDebug.colors[Math.abs(hash2) % createDebug.colors.length];
      }
      createDebug.selectColor = selectColor;
      function createDebug(namespace) {
        let prevTime;
        let enableOverride = null;
        let namespacesCache;
        let enabledCache;
        function debug(...args) {
          if (!debug.enabled) {
            return;
          }
          const self = debug;
          const curr = Number(/* @__PURE__ */ new Date());
          const ms = curr - (prevTime || curr);
          self.diff = ms;
          self.prev = prevTime;
          self.curr = curr;
          prevTime = curr;
          args[0] = createDebug.coerce(args[0]);
          if (typeof args[0] !== "string") {
            args.unshift("%O");
          }
          let index = 0;
          args[0] = args[0].replace(/%([a-zA-Z%])/g, (match, format) => {
            if (match === "%%") {
              return "%";
            }
            index++;
            const formatter = createDebug.formatters[format];
            if (typeof formatter === "function") {
              const val = args[index];
              match = formatter.call(self, val);
              args.splice(index, 1);
              index--;
            }
            return match;
          });
          createDebug.formatArgs.call(self, args);
          const logFn = self.log || createDebug.log;
          logFn.apply(self, args);
        }
        debug.namespace = namespace;
        debug.useColors = createDebug.useColors();
        debug.color = createDebug.selectColor(namespace);
        debug.extend = extend;
        debug.destroy = createDebug.destroy;
        Object.defineProperty(debug, "enabled", {
          enumerable: true,
          configurable: false,
          get: () => {
            if (enableOverride !== null) {
              return enableOverride;
            }
            if (namespacesCache !== createDebug.namespaces) {
              namespacesCache = createDebug.namespaces;
              enabledCache = createDebug.enabled(namespace);
            }
            return enabledCache;
          },
          set: (v) => {
            enableOverride = v;
          }
        });
        if (typeof createDebug.init === "function") {
          createDebug.init(debug);
        }
        return debug;
      }
      function extend(namespace, delimiter) {
        const newDebug = createDebug(this.namespace + (typeof delimiter === "undefined" ? ":" : delimiter) + namespace);
        newDebug.log = this.log;
        return newDebug;
      }
      function enable(namespaces) {
        createDebug.save(namespaces);
        createDebug.namespaces = namespaces;
        createDebug.names = [];
        createDebug.skips = [];
        const split = (typeof namespaces === "string" ? namespaces : "").trim().replace(/\s+/g, ",").split(",").filter(Boolean);
        for (const ns of split) {
          if (ns[0] === "-") {
            createDebug.skips.push(ns.slice(1));
          } else {
            createDebug.names.push(ns);
          }
        }
      }
      function matchesTemplate(search, template) {
        let searchIndex = 0;
        let templateIndex = 0;
        let starIndex = -1;
        let matchIndex = 0;
        while (searchIndex < search.length) {
          if (templateIndex < template.length && (template[templateIndex] === search[searchIndex] || template[templateIndex] === "*")) {
            if (template[templateIndex] === "*") {
              starIndex = templateIndex;
              matchIndex = searchIndex;
              templateIndex++;
            } else {
              searchIndex++;
              templateIndex++;
            }
          } else if (starIndex !== -1) {
            templateIndex = starIndex + 1;
            matchIndex++;
            searchIndex = matchIndex;
          } else {
            return false;
          }
        }
        while (templateIndex < template.length && template[templateIndex] === "*") {
          templateIndex++;
        }
        return templateIndex === template.length;
      }
      function disable() {
        const namespaces = [
          ...createDebug.names,
          ...createDebug.skips.map((namespace) => "-" + namespace)
        ].join(",");
        createDebug.enable("");
        return namespaces;
      }
      function enabled(name) {
        for (const skip of createDebug.skips) {
          if (matchesTemplate(name, skip)) {
            return false;
          }
        }
        for (const ns of createDebug.names) {
          if (matchesTemplate(name, ns)) {
            return true;
          }
        }
        return false;
      }
      function coerce(val) {
        if (val instanceof Error) {
          return val.stack || val.message;
        }
        return val;
      }
      function destroy() {
        console.warn("Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`.");
      }
      createDebug.enable(createDebug.load());
      return createDebug;
    }
    module2.exports = setup;
  }
});

// node_modules/debug/src/browser.js
var require_browser = __commonJS({
  "node_modules/debug/src/browser.js"(exports2, module2) {
    exports2.formatArgs = formatArgs;
    exports2.save = save;
    exports2.load = load;
    exports2.useColors = useColors;
    exports2.storage = localstorage();
    exports2.destroy = /* @__PURE__ */ (() => {
      let warned = false;
      return () => {
        if (!warned) {
          warned = true;
          console.warn("Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`.");
        }
      };
    })();
    exports2.colors = [
      "#0000CC",
      "#0000FF",
      "#0033CC",
      "#0033FF",
      "#0066CC",
      "#0066FF",
      "#0099CC",
      "#0099FF",
      "#00CC00",
      "#00CC33",
      "#00CC66",
      "#00CC99",
      "#00CCCC",
      "#00CCFF",
      "#3300CC",
      "#3300FF",
      "#3333CC",
      "#3333FF",
      "#3366CC",
      "#3366FF",
      "#3399CC",
      "#3399FF",
      "#33CC00",
      "#33CC33",
      "#33CC66",
      "#33CC99",
      "#33CCCC",
      "#33CCFF",
      "#6600CC",
      "#6600FF",
      "#6633CC",
      "#6633FF",
      "#66CC00",
      "#66CC33",
      "#9900CC",
      "#9900FF",
      "#9933CC",
      "#9933FF",
      "#99CC00",
      "#99CC33",
      "#CC0000",
      "#CC0033",
      "#CC0066",
      "#CC0099",
      "#CC00CC",
      "#CC00FF",
      "#CC3300",
      "#CC3333",
      "#CC3366",
      "#CC3399",
      "#CC33CC",
      "#CC33FF",
      "#CC6600",
      "#CC6633",
      "#CC9900",
      "#CC9933",
      "#CCCC00",
      "#CCCC33",
      "#FF0000",
      "#FF0033",
      "#FF0066",
      "#FF0099",
      "#FF00CC",
      "#FF00FF",
      "#FF3300",
      "#FF3333",
      "#FF3366",
      "#FF3399",
      "#FF33CC",
      "#FF33FF",
      "#FF6600",
      "#FF6633",
      "#FF9900",
      "#FF9933",
      "#FFCC00",
      "#FFCC33"
    ];
    function useColors() {
      if (typeof window !== "undefined" && window.process && (window.process.type === "renderer" || window.process.__nwjs)) {
        return true;
      }
      if (typeof navigator !== "undefined" && navigator.userAgent && navigator.userAgent.toLowerCase().match(/(edge|trident)\/(\d+)/)) {
        return false;
      }
      let m;
      return typeof document !== "undefined" && document.documentElement && document.documentElement.style && document.documentElement.style.WebkitAppearance || // Is firebug? http://stackoverflow.com/a/398120/376773
      typeof window !== "undefined" && window.console && (window.console.firebug || window.console.exception && window.console.table) || // Is firefox >= v31?
      // https://developer.mozilla.org/en-US/docs/Tools/Web_Console#Styling_messages
      typeof navigator !== "undefined" && navigator.userAgent && (m = navigator.userAgent.toLowerCase().match(/firefox\/(\d+)/)) && parseInt(m[1], 10) >= 31 || // Double check webkit in userAgent just in case we are in a worker
      typeof navigator !== "undefined" && navigator.userAgent && navigator.userAgent.toLowerCase().match(/applewebkit\/(\d+)/);
    }
    function formatArgs(args) {
      args[0] = (this.useColors ? "%c" : "") + this.namespace + (this.useColors ? " %c" : " ") + args[0] + (this.useColors ? "%c " : " ") + "+" + module2.exports.humanize(this.diff);
      if (!this.useColors) {
        return;
      }
      const c = "color: " + this.color;
      args.splice(1, 0, c, "color: inherit");
      let index = 0;
      let lastC = 0;
      args[0].replace(/%[a-zA-Z%]/g, (match) => {
        if (match === "%%") {
          return;
        }
        index++;
        if (match === "%c") {
          lastC = index;
        }
      });
      args.splice(lastC, 0, c);
    }
    exports2.log = console.debug || console.log || (() => {
    });
    function save(namespaces) {
      try {
        if (namespaces) {
          exports2.storage.setItem("debug", namespaces);
        } else {
          exports2.storage.removeItem("debug");
        }
      } catch (error) {
      }
    }
    function load() {
      let r;
      try {
        r = exports2.storage.getItem("debug") || exports2.storage.getItem("DEBUG");
      } catch (error) {
      }
      if (!r && typeof process !== "undefined" && "env" in process) {
        r = process.env.DEBUG;
      }
      return r;
    }
    function localstorage() {
      try {
        return localStorage;
      } catch (error) {
      }
    }
    module2.exports = require_common()(exports2);
    var { formatters } = module2.exports;
    formatters.j = function(v) {
      try {
        return JSON.stringify(v);
      } catch (error) {
        return "[UnexpectedJSONParseError]: " + error.message;
      }
    };
  }
});

// node_modules/has-flag/index.js
var require_has_flag = __commonJS({
  "node_modules/has-flag/index.js"(exports2, module2) {
    "use strict";
    module2.exports = (flag, argv = process.argv) => {
      const prefix = flag.startsWith("-") ? "" : flag.length === 1 ? "-" : "--";
      const position = argv.indexOf(prefix + flag);
      const terminatorPosition = argv.indexOf("--");
      return position !== -1 && (terminatorPosition === -1 || position < terminatorPosition);
    };
  }
});

// node_modules/supports-color/index.js
var require_supports_color = __commonJS({
  "node_modules/supports-color/index.js"(exports2, module2) {
    "use strict";
    var os = require("os");
    var tty = require("tty");
    var hasFlag = require_has_flag();
    var { env } = process;
    var forceColor;
    if (hasFlag("no-color") || hasFlag("no-colors") || hasFlag("color=false") || hasFlag("color=never")) {
      forceColor = 0;
    } else if (hasFlag("color") || hasFlag("colors") || hasFlag("color=true") || hasFlag("color=always")) {
      forceColor = 1;
    }
    if ("FORCE_COLOR" in env) {
      if (env.FORCE_COLOR === "true") {
        forceColor = 1;
      } else if (env.FORCE_COLOR === "false") {
        forceColor = 0;
      } else {
        forceColor = env.FORCE_COLOR.length === 0 ? 1 : Math.min(parseInt(env.FORCE_COLOR, 10), 3);
      }
    }
    function translateLevel(level) {
      if (level === 0) {
        return false;
      }
      return {
        level,
        hasBasic: true,
        has256: level >= 2,
        has16m: level >= 3
      };
    }
    function supportsColor(haveStream, streamIsTTY) {
      if (forceColor === 0) {
        return 0;
      }
      if (hasFlag("color=16m") || hasFlag("color=full") || hasFlag("color=truecolor")) {
        return 3;
      }
      if (hasFlag("color=256")) {
        return 2;
      }
      if (haveStream && !streamIsTTY && forceColor === void 0) {
        return 0;
      }
      const min = forceColor || 0;
      if (env.TERM === "dumb") {
        return min;
      }
      if (process.platform === "win32") {
        const osRelease = os.release().split(".");
        if (Number(osRelease[0]) >= 10 && Number(osRelease[2]) >= 10586) {
          return Number(osRelease[2]) >= 14931 ? 3 : 2;
        }
        return 1;
      }
      if ("CI" in env) {
        if (["TRAVIS", "CIRCLECI", "APPVEYOR", "GITLAB_CI", "GITHUB_ACTIONS", "BUILDKITE"].some((sign) => sign in env) || env.CI_NAME === "codeship") {
          return 1;
        }
        return min;
      }
      if ("TEAMCITY_VERSION" in env) {
        return /^(9\.(0*[1-9]\d*)\.|\d{2,}\.)/.test(env.TEAMCITY_VERSION) ? 1 : 0;
      }
      if (env.COLORTERM === "truecolor") {
        return 3;
      }
      if ("TERM_PROGRAM" in env) {
        const version = parseInt((env.TERM_PROGRAM_VERSION || "").split(".")[0], 10);
        switch (env.TERM_PROGRAM) {
          case "iTerm.app":
            return version >= 3 ? 3 : 2;
          case "Apple_Terminal":
            return 2;
        }
      }
      if (/-256(color)?$/i.test(env.TERM)) {
        return 2;
      }
      if (/^screen|^xterm|^vt100|^vt220|^rxvt|color|ansi|cygwin|linux/i.test(env.TERM)) {
        return 1;
      }
      if ("COLORTERM" in env) {
        return 1;
      }
      return min;
    }
    function getSupportLevel(stream) {
      const level = supportsColor(stream, stream && stream.isTTY);
      return translateLevel(level);
    }
    module2.exports = {
      supportsColor: getSupportLevel,
      stdout: translateLevel(supportsColor(true, tty.isatty(1))),
      stderr: translateLevel(supportsColor(true, tty.isatty(2)))
    };
  }
});

// node_modules/debug/src/node.js
var require_node = __commonJS({
  "node_modules/debug/src/node.js"(exports2, module2) {
    var tty = require("tty");
    var util = require("util");
    exports2.init = init;
    exports2.log = log;
    exports2.formatArgs = formatArgs;
    exports2.save = save;
    exports2.load = load;
    exports2.useColors = useColors;
    exports2.destroy = util.deprecate(
      () => {
      },
      "Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`."
    );
    exports2.colors = [6, 2, 3, 4, 5, 1];
    try {
      const supportsColor = require_supports_color();
      if (supportsColor && (supportsColor.stderr || supportsColor).level >= 2) {
        exports2.colors = [
          20,
          21,
          26,
          27,
          32,
          33,
          38,
          39,
          40,
          41,
          42,
          43,
          44,
          45,
          56,
          57,
          62,
          63,
          68,
          69,
          74,
          75,
          76,
          77,
          78,
          79,
          80,
          81,
          92,
          93,
          98,
          99,
          112,
          113,
          128,
          129,
          134,
          135,
          148,
          149,
          160,
          161,
          162,
          163,
          164,
          165,
          166,
          167,
          168,
          169,
          170,
          171,
          172,
          173,
          178,
          179,
          184,
          185,
          196,
          197,
          198,
          199,
          200,
          201,
          202,
          203,
          204,
          205,
          206,
          207,
          208,
          209,
          214,
          215,
          220,
          221
        ];
      }
    } catch (error) {
    }
    exports2.inspectOpts = Object.keys(process.env).filter((key) => {
      return /^debug_/i.test(key);
    }).reduce((obj, key) => {
      const prop = key.substring(6).toLowerCase().replace(/_([a-z])/g, (_, k) => {
        return k.toUpperCase();
      });
      let val = process.env[key];
      if (/^(yes|on|true|enabled)$/i.test(val)) {
        val = true;
      } else if (/^(no|off|false|disabled)$/i.test(val)) {
        val = false;
      } else if (val === "null") {
        val = null;
      } else {
        val = Number(val);
      }
      obj[prop] = val;
      return obj;
    }, {});
    function useColors() {
      return "colors" in exports2.inspectOpts ? Boolean(exports2.inspectOpts.colors) : tty.isatty(process.stderr.fd);
    }
    function formatArgs(args) {
      const { namespace: name, useColors: useColors2 } = this;
      if (useColors2) {
        const c = this.color;
        const colorCode = "\x1B[3" + (c < 8 ? c : "8;5;" + c);
        const prefix = `  ${colorCode};1m${name} \x1B[0m`;
        args[0] = prefix + args[0].split("\n").join("\n" + prefix);
        args.push(colorCode + "m+" + module2.exports.humanize(this.diff) + "\x1B[0m");
      } else {
        args[0] = getDate() + name + " " + args[0];
      }
    }
    function getDate() {
      if (exports2.inspectOpts.hideDate) {
        return "";
      }
      return (/* @__PURE__ */ new Date()).toISOString() + " ";
    }
    function log(...args) {
      return process.stderr.write(util.formatWithOptions(exports2.inspectOpts, ...args) + "\n");
    }
    function save(namespaces) {
      if (namespaces) {
        process.env.DEBUG = namespaces;
      } else {
        delete process.env.DEBUG;
      }
    }
    function load() {
      return process.env.DEBUG;
    }
    function init(debug) {
      debug.inspectOpts = {};
      const keys = Object.keys(exports2.inspectOpts);
      for (let i = 0; i < keys.length; i++) {
        debug.inspectOpts[keys[i]] = exports2.inspectOpts[keys[i]];
      }
    }
    module2.exports = require_common()(exports2);
    var { formatters } = module2.exports;
    formatters.o = function(v) {
      this.inspectOpts.colors = this.useColors;
      return util.inspect(v, this.inspectOpts).split("\n").map((str) => str.trim()).join(" ");
    };
    formatters.O = function(v) {
      this.inspectOpts.colors = this.useColors;
      return util.inspect(v, this.inspectOpts);
    };
  }
});

// node_modules/debug/src/index.js
var require_src = __commonJS({
  "node_modules/debug/src/index.js"(exports2, module2) {
    if (typeof process === "undefined" || process.type === "renderer" || process.browser === true || process.__nwjs) {
      module2.exports = require_browser();
    } else {
      module2.exports = require_node();
    }
  }
});

// node_modules/ioredis/built/utils/debug.js
var require_debug = __commonJS({
  "node_modules/ioredis/built/utils/debug.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.genRedactedString = exports2.getStringValue = exports2.MAX_ARGUMENT_LENGTH = void 0;
    var debug_1 = require_src();
    var MAX_ARGUMENT_LENGTH = 200;
    exports2.MAX_ARGUMENT_LENGTH = MAX_ARGUMENT_LENGTH;
    var NAMESPACE_PREFIX = "ioredis";
    function getStringValue(v) {
      if (v === null) {
        return;
      }
      switch (typeof v) {
        case "boolean":
          return;
        case "number":
          return;
        case "object":
          if (Buffer.isBuffer(v)) {
            return v.toString("hex");
          }
          if (Array.isArray(v)) {
            return v.join(",");
          }
          try {
            return JSON.stringify(v);
          } catch (e) {
            return;
          }
        case "string":
          return v;
      }
    }
    exports2.getStringValue = getStringValue;
    function genRedactedString(str, maxLen) {
      const { length } = str;
      return length <= maxLen ? str : str.slice(0, maxLen) + ' ... <REDACTED full-length="' + length + '">';
    }
    exports2.genRedactedString = genRedactedString;
    function genDebugFunction(namespace) {
      const fn = (0, debug_1.default)(`${NAMESPACE_PREFIX}:${namespace}`);
      function wrappedDebug(...args) {
        if (!fn.enabled) {
          return;
        }
        for (let i = 1; i < args.length; i++) {
          const str = getStringValue(args[i]);
          if (typeof str === "string" && str.length > MAX_ARGUMENT_LENGTH) {
            args[i] = genRedactedString(str, MAX_ARGUMENT_LENGTH);
          }
        }
        return fn.apply(null, args);
      }
      Object.defineProperties(wrappedDebug, {
        namespace: {
          get() {
            return fn.namespace;
          }
        },
        enabled: {
          get() {
            return fn.enabled;
          }
        },
        destroy: {
          get() {
            return fn.destroy;
          }
        },
        log: {
          get() {
            return fn.log;
          },
          set(l) {
            fn.log = l;
          }
        }
      });
      return wrappedDebug;
    }
    exports2.default = genDebugFunction;
  }
});

// node_modules/ioredis/built/constants/TLSProfiles.js
var require_TLSProfiles = __commonJS({
  "node_modules/ioredis/built/constants/TLSProfiles.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var RedisCloudCA = `-----BEGIN CERTIFICATE-----
MIIDTzCCAjegAwIBAgIJAKSVpiDswLcwMA0GCSqGSIb3DQEBBQUAMD4xFjAUBgNV
BAoMDUdhcmFudGlhIERhdGExJDAiBgNVBAMMG1NTTCBDZXJ0aWZpY2F0aW9uIEF1
dGhvcml0eTAeFw0xMzEwMDExMjE0NTVaFw0yMzA5MjkxMjE0NTVaMD4xFjAUBgNV
BAoMDUdhcmFudGlhIERhdGExJDAiBgNVBAMMG1NTTCBDZXJ0aWZpY2F0aW9uIEF1
dGhvcml0eTCCASIwDQYJKoZIhvcNAQEBBQADggEPADCCAQoCggEBALZqkh/DczWP
JnxnHLQ7QL0T4B4CDKWBKCcisriGbA6ZePWVNo4hfKQC6JrzfR+081NeD6VcWUiz
rmd+jtPhIY4c+WVQYm5PKaN6DT1imYdxQw7aqO5j2KUCEh/cznpLxeSHoTxlR34E
QwF28Wl3eg2vc5ct8LjU3eozWVk3gb7alx9mSA2SgmuX5lEQawl++rSjsBStemY2
BDwOpAMXIrdEyP/cVn8mkvi/BDs5M5G+09j0gfhyCzRWMQ7Hn71u1eolRxwVxgi3
TMn+/vTaFSqxKjgck6zuAYjBRPaHe7qLxHNr1So/Mc9nPy+3wHebFwbIcnUojwbp
4nctkWbjb2cCAwEAAaNQME4wHQYDVR0OBBYEFP1whtcrydmW3ZJeuSoKZIKjze3w
MB8GA1UdIwQYMBaAFP1whtcrydmW3ZJeuSoKZIKjze3wMAwGA1UdEwQFMAMBAf8w
DQYJKoZIhvcNAQEFBQADggEBAG2erXhwRAa7+ZOBs0B6X57Hwyd1R4kfmXcs0rta
lbPpvgULSiB+TCbf3EbhJnHGyvdCY1tvlffLjdA7HJ0PCOn+YYLBA0pTU/dyvrN6
Su8NuS5yubnt9mb13nDGYo1rnt0YRfxN+8DM3fXIVr038A30UlPX2Ou1ExFJT0MZ
uFKY6ZvLdI6/1cbgmguMlAhM+DhKyV6Sr5699LM3zqeI816pZmlREETYkGr91q7k
BpXJu/dtHaGxg1ZGu6w/PCsYGUcECWENYD4VQPd8N32JjOfu6vEgoEAwfPP+3oGp
Z4m3ewACcWOAenqflb+cQYC4PsF7qbXDmRaWrbKntOlZ3n0=
-----END CERTIFICATE-----
-----BEGIN CERTIFICATE-----
MIIGMTCCBBmgAwIBAgICEAAwDQYJKoZIhvcNAQELBQAwajELMAkGA1UEBhMCVVMx
CzAJBgNVBAgMAkNBMQswCQYDVQQHDAJDQTESMBAGA1UECgwJUmVkaXNMYWJzMS0w
KwYDVQQDDCRSZWRpc0xhYnMgUm9vdCBDZXJ0aWZpY2F0ZSBBdXRob3JpdHkwHhcN
MTgwMjI1MTUzNzM3WhcNMjgwMjIzMTUzNzM3WjBfMQswCQYDVQQGEwJVUzELMAkG
A1UECAwCQ0ExEjAQBgNVBAoMCVJlZGlzTGFiczEvMC0GA1UEAwwmUkNQIEludGVy
bWVkaWF0ZSBDZXJ0aWZpY2F0ZSBBdXRob3JpdHkwggIiMA0GCSqGSIb3DQEBAQUA
A4ICDwAwggIKAoICAQDf9dqbxc8Bq7Ctq9rWcxrGNKKHivqLAFpPq02yLPx6fsOv
Tq7GsDChAYBBc4v7Y2Ap9RD5Vs3dIhEANcnolf27QwrG9RMnnvzk8pCvp1o6zSU4
VuOE1W66/O1/7e2rVxyrnTcP7UgK43zNIXu7+tiAqWsO92uSnuMoGPGpeaUm1jym
hjWKtkAwDFSqvHY+XL5qDVBEjeUe+WHkYUg40cAXjusAqgm2hZt29c2wnVrxW25W
P0meNlzHGFdA2AC5z54iRiqj57dTfBTkHoBczQxcyw6hhzxZQ4e5I5zOKjXXEhZN
r0tA3YC14CTabKRus/JmZieyZzRgEy2oti64tmLYTqSlAD78pRL40VNoaSYetXLw
hhNsXCHgWaY6d5bLOc/aIQMAV5oLvZQKvuXAF1IDmhPA+bZbpWipp0zagf1P1H3s
UzsMdn2KM0ejzgotbtNlj5TcrVwpmvE3ktvUAuA+hi3FkVx1US+2Gsp5x4YOzJ7u
P1WPk6ShF0JgnJH2ILdj6kttTWwFzH17keSFICWDfH/+kM+k7Y1v3EXMQXE7y0T9
MjvJskz6d/nv+sQhY04xt64xFMGTnZjlJMzfQNi7zWFLTZnDD0lPowq7l3YiPoTT
t5Xky83lu0KZsZBo0WlWaDG00gLVdtRgVbcuSWxpi5BdLb1kRab66JptWjxwXQID
AQABo4HrMIHoMDoGA1UdHwQzMDEwL6AtoCuGKWh0dHBzOi8vcmwtY2Etc2VydmVy
LnJlZGlzbGFicy5jb20vdjEvY3JsMEYGCCsGAQUFBwEBBDowODA2BggrBgEFBQcw
AYYqaHR0cHM6Ly9ybC1jYS1zZXJ2ZXIucmVkaXNsYWJzLmNvbS92MS9vY3NwMB0G
A1UdDgQWBBQHar5OKvQUpP2qWt6mckzToeCOHDAfBgNVHSMEGDAWgBQi42wH6hM4
L2sujEvLM0/u8lRXTzASBgNVHRMBAf8ECDAGAQH/AgEAMA4GA1UdDwEB/wQEAwIB
hjANBgkqhkiG9w0BAQsFAAOCAgEAirEn/iTsAKyhd+pu2W3Z5NjCko4NPU0EYUbr
AP7+POK2rzjIrJO3nFYQ/LLuC7KCXG+2qwan2SAOGmqWst13Y+WHp44Kae0kaChW
vcYLXXSoGQGC8QuFSNUdaeg3RbMDYFT04dOkqufeWVccoHVxyTSg9eD8LZuHn5jw
7QDLiEECBmIJHk5Eeo2TAZrx4Yx6ufSUX5HeVjlAzqwtAqdt99uCJ/EL8bgpWbe+
XoSpvUv0SEC1I1dCAhCKAvRlIOA6VBcmzg5Am12KzkqTul12/VEFIgzqu0Zy2Jbc
AUPrYVu/+tOGXQaijy7YgwH8P8n3s7ZeUa1VABJHcxrxYduDDJBLZi+MjheUDaZ1
jQRHYevI2tlqeSBqdPKG4zBY5lS0GiAlmuze5oENt0P3XboHoZPHiqcK3VECgTVh
/BkJcuudETSJcZDmQ8YfoKfBzRQNg2sv/hwvUv73Ss51Sco8GEt2lD8uEdib1Q6z
zDT5lXJowSzOD5ZA9OGDjnSRL+2riNtKWKEqvtEG3VBJoBzu9GoxbAc7wIZLxmli
iF5a/Zf5X+UXD3s4TMmy6C4QZJpAA2egsSQCnraWO2ULhh7iXMysSkF/nzVfZn43
iqpaB8++9a37hWq14ZmOv0TJIDz//b2+KC4VFXWQ5W5QC6whsjT+OlG4p5ZYG0jo
616pxqo=
-----END CERTIFICATE-----
-----BEGIN CERTIFICATE-----
MIIFujCCA6KgAwIBAgIJAJ1aTT1lu2ScMA0GCSqGSIb3DQEBCwUAMGoxCzAJBgNV
BAYTAlVTMQswCQYDVQQIDAJDQTELMAkGA1UEBwwCQ0ExEjAQBgNVBAoMCVJlZGlz
TGFiczEtMCsGA1UEAwwkUmVkaXNMYWJzIFJvb3QgQ2VydGlmaWNhdGUgQXV0aG9y
aXR5MB4XDTE4MDIyNTE1MjA0MloXDTM4MDIyMDE1MjA0MlowajELMAkGA1UEBhMC
VVMxCzAJBgNVBAgMAkNBMQswCQYDVQQHDAJDQTESMBAGA1UECgwJUmVkaXNMYWJz
MS0wKwYDVQQDDCRSZWRpc0xhYnMgUm9vdCBDZXJ0aWZpY2F0ZSBBdXRob3JpdHkw
ggIiMA0GCSqGSIb3DQEBAQUAA4ICDwAwggIKAoICAQDLEjXy7YrbN5Waau5cd6g1
G5C2tMmeTpZ0duFAPxNU4oE3RHS5gGiok346fUXuUxbZ6QkuzeN2/2Z+RmRcJhQY
Dm0ZgdG4x59An1TJfnzKKoWj8ISmoHS/TGNBdFzXV7FYNLBuqZouqePI6ReC6Qhl
pp45huV32Q3a6IDrrvx7Wo5ZczEQeFNbCeCOQYNDdTmCyEkHqc2AGo8eoIlSTutT
ULOC7R5gzJVTS0e1hesQ7jmqHjbO+VQS1NAL4/5K6cuTEqUl+XhVhPdLWBXJQ5ag
54qhX4v+ojLzeU1R/Vc6NjMvVtptWY6JihpgplprN0Yh2556ewcXMeturcKgXfGJ
xeYzsjzXerEjrVocX5V8BNrg64NlifzTMKNOOv4fVZszq1SIHR8F9ROrqiOdh8iC
JpUbLpXH9hWCSEO6VRMB2xJoKu3cgl63kF30s77x7wLFMEHiwsQRKxooE1UhgS9K
2sO4TlQ1eWUvFvHSTVDQDlGQ6zu4qjbOpb3Q8bQwoK+ai2alkXVR4Ltxe9QlgYK3
StsnPhruzZGA0wbXdpw0bnM+YdlEm5ffSTpNIfgHeaa7Dtb801FtA71ZlH7A6TaI
SIQuUST9EKmv7xrJyx0W1pGoPOLw5T029aTjnICSLdtV9bLwysrLhIYG5bnPq78B
cS+jZHFGzD7PUVGQD01nOQIDAQABo2MwYTAdBgNVHQ4EFgQUIuNsB+oTOC9rLoxL
yzNP7vJUV08wHwYDVR0jBBgwFoAUIuNsB+oTOC9rLoxLyzNP7vJUV08wDwYDVR0T
AQH/BAUwAwEB/zAOBgNVHQ8BAf8EBAMCAYYwDQYJKoZIhvcNAQELBQADggIBAHfg
z5pMNUAKdMzK1aS1EDdK9yKz4qicILz5czSLj1mC7HKDRy8cVADUxEICis++CsCu
rYOvyCVergHQLREcxPq4rc5Nq1uj6J6649NEeh4WazOOjL4ZfQ1jVznMbGy+fJm3
3Hoelv6jWRG9iqeJZja7/1s6YC6bWymI/OY1e4wUKeNHAo+Vger7MlHV+RuabaX+
hSJ8bJAM59NCM7AgMTQpJCncrcdLeceYniGy5Q/qt2b5mJkQVkIdy4TPGGB+AXDJ
D0q3I/JDRkDUFNFdeW0js7fHdsvCR7O3tJy5zIgEV/o/BCkmJVtuwPYOrw/yOlKj
TY/U7ATAx9VFF6/vYEOMYSmrZlFX+98L6nJtwDqfLB5VTltqZ4H/KBxGE3IRSt9l
FXy40U+LnXzhhW+7VBAvyYX8GEXhHkKU8Gqk1xitrqfBXY74xKgyUSTolFSfFVgj
mcM/X4K45bka+qpkj7Kfv/8D4j6aZekwhN2ly6hhC1SmQ8qjMjpG/mrWOSSHZFmf
ybu9iD2AYHeIOkshIl6xYIa++Q/00/vs46IzAbQyriOi0XxlSMMVtPx0Q3isp+ji
n8Mq9eOuxYOEQ4of8twUkUDd528iwGtEdwf0Q01UyT84S62N8AySl1ZBKXJz6W4F
UhWfa/HQYOAPDdEjNgnVwLI23b8t0TozyCWw7q8h
-----END CERTIFICATE-----

-----BEGIN CERTIFICATE-----
MIIEjzCCA3egAwIBAgIQe55B/ALCKJDZtdNT8kD6hTANBgkqhkiG9w0BAQsFADBM
MSAwHgYDVQQLExdHbG9iYWxTaWduIFJvb3QgQ0EgLSBSMzETMBEGA1UEChMKR2xv
YmFsU2lnbjETMBEGA1UEAxMKR2xvYmFsU2lnbjAeFw0yMjAxMjYxMjAwMDBaFw0y
NTAxMjYwMDAwMDBaMFgxCzAJBgNVBAYTAkJFMRkwFwYDVQQKExBHbG9iYWxTaWdu
IG52LXNhMS4wLAYDVQQDEyVHbG9iYWxTaWduIEF0bGFzIFIzIE9WIFRMUyBDQSAy
MDIyIFEyMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAmGmg1LW9b7Lf
8zDD83yBDTEkt+FOxKJZqF4veWc5KZsQj9HfnUS2e5nj/E+JImlGPsQuoiosLuXD
BVBNAMcUFa11buFMGMeEMwiTmCXoXRrXQmH0qjpOfKgYc5gHG3BsRGaRrf7VR4eg
ofNMG9wUBw4/g/TT7+bQJdA4NfE7Y4d5gEryZiBGB/swaX6Jp/8MF4TgUmOWmalK
dZCKyb4sPGQFRTtElk67F7vU+wdGcrcOx1tDcIB0ncjLPMnaFicagl+daWGsKqTh
counQb6QJtYHa91KvCfKWocMxQ7OIbB5UARLPmC4CJ1/f8YFm35ebfzAeULYdGXu
jE9CLor0OwIDAQABo4IBXzCCAVswDgYDVR0PAQH/BAQDAgGGMB0GA1UdJQQWMBQG
CCsGAQUFBwMBBggrBgEFBQcDAjASBgNVHRMBAf8ECDAGAQH/AgEAMB0GA1UdDgQW
BBSH5Zq7a7B/t95GfJWkDBpA8HHqdjAfBgNVHSMEGDAWgBSP8Et/qC5FJK5NUPpj
move4t0bvDB7BggrBgEFBQcBAQRvMG0wLgYIKwYBBQUHMAGGImh0dHA6Ly9vY3Nw
Mi5nbG9iYWxzaWduLmNvbS9yb290cjMwOwYIKwYBBQUHMAKGL2h0dHA6Ly9zZWN1
cmUuZ2xvYmFsc2lnbi5jb20vY2FjZXJ0L3Jvb3QtcjMuY3J0MDYGA1UdHwQvMC0w
K6ApoCeGJWh0dHA6Ly9jcmwuZ2xvYmFsc2lnbi5jb20vcm9vdC1yMy5jcmwwIQYD
VR0gBBowGDAIBgZngQwBAgIwDAYKKwYBBAGgMgoBAjANBgkqhkiG9w0BAQsFAAOC
AQEAKRic9/f+nmhQU/wz04APZLjgG5OgsuUOyUEZjKVhNGDwxGTvKhyXGGAMW2B/
3bRi+aElpXwoxu3pL6fkElbX3B0BeS5LoDtxkyiVEBMZ8m+sXbocwlPyxrPbX6mY
0rVIvnuUeBH8X0L5IwfpNVvKnBIilTbcebfHyXkPezGwz7E1yhUULjJFm2bt0SdX
y+4X/WeiiYIv+fTVgZZgl+/2MKIsu/qdBJc3f3TvJ8nz+Eax1zgZmww+RSQWeOj3
15Iw6Z5FX+NwzY/Ab+9PosR5UosSeq+9HhtaxZttXG1nVh+avYPGYddWmiMT90J5
ZgKnO/Fx2hBgTxhOTMYaD312kg==
-----END CERTIFICATE-----

-----BEGIN CERTIFICATE-----
MIIDXzCCAkegAwIBAgILBAAAAAABIVhTCKIwDQYJKoZIhvcNAQELBQAwTDEgMB4G
A1UECxMXR2xvYmFsU2lnbiBSb290IENBIC0gUjMxEzARBgNVBAoTCkdsb2JhbFNp
Z24xEzARBgNVBAMTCkdsb2JhbFNpZ24wHhcNMDkwMzE4MTAwMDAwWhcNMjkwMzE4
MTAwMDAwWjBMMSAwHgYDVQQLExdHbG9iYWxTaWduIFJvb3QgQ0EgLSBSMzETMBEG
A1UEChMKR2xvYmFsU2lnbjETMBEGA1UEAxMKR2xvYmFsU2lnbjCCASIwDQYJKoZI
hvcNAQEBBQADggEPADCCAQoCggEBAMwldpB5BngiFvXAg7aEyiie/QV2EcWtiHL8
RgJDx7KKnQRfJMsuS+FggkbhUqsMgUdwbN1k0ev1LKMPgj0MK66X17YUhhB5uzsT
gHeMCOFJ0mpiLx9e+pZo34knlTifBtc+ycsmWQ1z3rDI6SYOgxXG71uL0gRgykmm
KPZpO/bLyCiR5Z2KYVc3rHQU3HTgOu5yLy6c+9C7v/U9AOEGM+iCK65TpjoWc4zd
QQ4gOsC0p6Hpsk+QLjJg6VfLuQSSaGjlOCZgdbKfd/+RFO+uIEn8rUAVSNECMWEZ
XriX7613t2Saer9fwRPvm2L7DWzgVGkWqQPabumDk3F2xmmFghcCAwEAAaNCMEAw
DgYDVR0PAQH/BAQDAgEGMA8GA1UdEwEB/wQFMAMBAf8wHQYDVR0OBBYEFI/wS3+o
LkUkrk1Q+mOai97i3Ru8MA0GCSqGSIb3DQEBCwUAA4IBAQBLQNvAUKr+yAzv95ZU
RUm7lgAJQayzE4aGKAczymvmdLm6AC2upArT9fHxD4q/c2dKg8dEe3jgr25sbwMp
jjM5RcOO5LlXbKr8EpbsU8Yt5CRsuZRj+9xTaGdWPoO4zzUhw8lo/s7awlOqzJCK
6fBdRoyV3XpYKBovHd7NADdBj+1EbddTKJd+82cEHhXXipa0095MJ6RMG3NzdvQX
mcIfeg7jLQitChws/zyrVQ4PkX4268NXSb7hLi18YIvDQVETI53O9zJrlAGomecs
Mx86OyXShkDOOyyGeMlhLxS67ttVb9+E7gUJTb0o2HLO02JQZR7rkpeDMdmztcpH
WD9f
-----END CERTIFICATE-----`;
    var TLSProfiles = {
      RedisCloudFixed: { ca: RedisCloudCA },
      RedisCloudFlexible: { ca: RedisCloudCA }
    };
    exports2.default = TLSProfiles;
  }
});

// node_modules/ioredis/built/utils/index.js
var require_utils2 = __commonJS({
  "node_modules/ioredis/built/utils/index.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.noop = exports2.isArguments = exports2.defaults = exports2.Debug = exports2.zipMap = exports2.isResp2SubscriberMode = exports2.CONNECTION_CLOSED_ERROR_MSG = exports2.shuffle = exports2.sample = exports2.resolveTLSProfile = exports2.parseURL = exports2.optimizeErrorStack = exports2.toError = exports2.toArg = exports2.convertMapToArray = exports2.convertObjectToArray = exports2.timeout = exports2.packObject = exports2.isInt = exports2.wrapMultiResult = exports2.convertBufferToString = void 0;
    var lodash_1 = require_lodash();
    Object.defineProperty(exports2, "defaults", { enumerable: true, get: function() {
      return lodash_1.defaults;
    } });
    Object.defineProperty(exports2, "isArguments", { enumerable: true, get: function() {
      return lodash_1.isArguments;
    } });
    Object.defineProperty(exports2, "noop", { enumerable: true, get: function() {
      return lodash_1.noop;
    } });
    var debug_1 = require_debug();
    exports2.Debug = debug_1.default;
    var TLSProfiles_1 = require_TLSProfiles();
    function convertBufferToString(value, encoding) {
      if (value instanceof Buffer) {
        return value.toString(encoding);
      }
      if (Array.isArray(value)) {
        const length = value.length;
        const res = Array(length);
        for (let i = 0; i < length; ++i) {
          res[i] = value[i] instanceof Buffer && encoding === "utf8" ? value[i].toString() : convertBufferToString(value[i], encoding);
        }
        return res;
      }
      if (isPlainObject(value)) {
        const keys = Object.keys(value);
        const res = {};
        for (const element of keys) {
          const item = value[element];
          const converted = item instanceof Buffer && encoding === "utf8" ? item.toString() : convertBufferToString(item, encoding);
          if (element === "__proto__" || element === "constructor") {
            Object.defineProperty(res, element, {
              value: converted,
              configurable: true,
              enumerable: true,
              writable: true
            });
          } else {
            res[element] = converted;
          }
        }
        return res;
      }
      return value;
    }
    exports2.convertBufferToString = convertBufferToString;
    function isPlainObject(value) {
      if (value === null || typeof value !== "object") {
        return false;
      }
      const proto = Object.getPrototypeOf(value);
      return proto === Object.prototype || proto === null;
    }
    function wrapMultiResult(arr) {
      if (!arr) {
        return null;
      }
      const result = [];
      const length = arr.length;
      for (let i = 0; i < length; ++i) {
        const item = arr[i];
        if (item instanceof Error) {
          result.push([item]);
        } else {
          result.push([null, item]);
        }
      }
      return result;
    }
    exports2.wrapMultiResult = wrapMultiResult;
    function isInt(value) {
      const x = parseFloat(value);
      return !isNaN(value) && (x | 0) === x;
    }
    exports2.isInt = isInt;
    function packObject(array) {
      const result = {};
      const length = array.length;
      for (let i = 1; i < length; i += 2) {
        result[array[i - 1]] = array[i];
      }
      return result;
    }
    exports2.packObject = packObject;
    function timeout(callback, timeout2) {
      let timer = null;
      const run = function() {
        if (timer) {
          clearTimeout(timer);
          timer = null;
          callback.apply(this, arguments);
        }
      };
      timer = setTimeout(run, timeout2, new Error("timeout"));
      return run;
    }
    exports2.timeout = timeout;
    function convertObjectToArray(obj) {
      const result = [];
      const keys = Object.keys(obj);
      for (let i = 0, l = keys.length; i < l; i++) {
        result.push(keys[i], obj[keys[i]]);
      }
      return result;
    }
    exports2.convertObjectToArray = convertObjectToArray;
    function convertMapToArray(map) {
      const result = [];
      let pos = 0;
      map.forEach(function(value, key) {
        result[pos] = key;
        result[pos + 1] = value;
        pos += 2;
      });
      return result;
    }
    exports2.convertMapToArray = convertMapToArray;
    function toArg(arg) {
      if (arg === null || typeof arg === "undefined") {
        return "";
      }
      if (typeof arg === "number" && Number.isInteger(arg) && !Number.isSafeInteger(arg)) {
        return BigInt(arg).toString();
      }
      return String(arg);
    }
    exports2.toArg = toArg;
    function toError(value) {
      return value instanceof Error ? value : new Error(String(value));
    }
    exports2.toError = toError;
    function optimizeErrorStack(error, friendlyStack, filterPath) {
      const stacks = friendlyStack.split("\n");
      let lines = "";
      let i;
      for (i = 1; i < stacks.length; ++i) {
        if (stacks[i].indexOf(filterPath) === -1) {
          break;
        }
      }
      for (let j = i; j < stacks.length; ++j) {
        lines += "\n" + stacks[j];
      }
      if (error.stack) {
        const pos = error.stack.indexOf("\n");
        error.stack = error.stack.slice(0, pos) + lines;
      }
      return error;
    }
    exports2.optimizeErrorStack = optimizeErrorStack;
    function parseURL(url) {
      if (isInt(url)) {
        return { port: url };
      }
      const rawUrl = url;
      const hasProtocol = /^rediss?:\/\//i.test(rawUrl);
      const isProtocolRelative = rawUrl.startsWith("//");
      if (rawUrl[0] === "/" && !isProtocolRelative) {
        const qIdx = rawUrl.indexOf("?");
        const result2 = {
          path: qIdx === -1 ? rawUrl : rawUrl.slice(0, qIdx)
        };
        if (qIdx !== -1) {
          const options2 = {};
          const params = new URLSearchParams(rawUrl.slice(qIdx + 1));
          params.forEach((value, key) => {
            options2[key] = parseURLQueryItem(key, value);
          });
          (0, lodash_1.defaults)(result2, options2);
        }
        return result2;
      }
      let parsed;
      if (hasProtocol) {
        parsed = new URL(rawUrl);
      } else if (isProtocolRelative) {
        parsed = new URL("redis:" + rawUrl);
      } else {
        parsed = new URL("redis://" + rawUrl);
      }
      const options = {};
      parsed.searchParams.forEach((value, key) => {
        options[key] = parseURLQueryItem(key, value);
      });
      const result = {};
      if (parsed.username || parsed.password) {
        result.username = decodeURIComponent(parsed.username);
        result.password = decodeURIComponent(parsed.password);
      }
      if (parsed.pathname && parsed.pathname !== "/") {
        if (hasProtocol || isProtocolRelative) {
          if (parsed.pathname.length > 1) {
            result.db = parsed.pathname.slice(1);
          }
        } else {
          result.path = parsed.pathname;
        }
      }
      if (parsed.hostname) {
        result.host = parsed.hostname.replace(/^\[|\]$/g, "");
      }
      if (parsed.port) {
        result.port = parsed.port;
      }
      (0, lodash_1.defaults)(result, options);
      return result;
    }
    exports2.parseURL = parseURL;
    function parseURLQueryItem(key, value) {
      if (key === "family") {
        const intFamily = Number.parseInt(value, 10);
        if (!Number.isNaN(intFamily)) {
          return intFamily;
        }
      }
      return value;
    }
    function resolveTLSProfile(options) {
      let tls = options?.tls;
      if (typeof tls === "string")
        tls = { profile: tls };
      const profile = TLSProfiles_1.default[tls?.profile];
      if (profile) {
        tls = Object.assign({}, profile, tls);
        delete tls.profile;
        options = Object.assign({}, options, { tls });
      }
      return options;
    }
    exports2.resolveTLSProfile = resolveTLSProfile;
    function sample(array, from = 0) {
      const length = array.length;
      if (from >= length) {
        return null;
      }
      return array[from + Math.floor(Math.random() * (length - from))];
    }
    exports2.sample = sample;
    function shuffle(array) {
      let counter = array.length;
      while (counter > 0) {
        const index = Math.floor(Math.random() * counter);
        counter--;
        [array[counter], array[index]] = [array[index], array[counter]];
      }
      return array;
    }
    exports2.shuffle = shuffle;
    exports2.CONNECTION_CLOSED_ERROR_MSG = "Connection is closed.";
    function isResp2SubscriberMode(condition) {
      return Boolean(condition?.subscriber) && condition?.protocol !== 3;
    }
    exports2.isResp2SubscriberMode = isResp2SubscriberMode;
    function zipMap(keys, values) {
      const map = /* @__PURE__ */ new Map();
      keys.forEach((key, index) => {
        map.set(key, values[index]);
      });
      return map;
    }
    exports2.zipMap = zipMap;
  }
});

// node_modules/ioredis/built/utils/argumentParsers.js
var require_argumentParsers = __commonJS({
  "node_modules/ioredis/built/utils/argumentParsers.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.parseBlockOption = exports2.parseSecondsArgument = void 0;
    var parseNumberArgument = (arg) => {
      if (typeof arg === "number") {
        return arg;
      }
      if (Buffer.isBuffer(arg)) {
        return parseNumberArgument(arg.toString());
      }
      if (typeof arg === "string") {
        const value = Number(arg);
        return Number.isFinite(value) ? value : void 0;
      }
      return void 0;
    };
    var parseStringArgument = (arg) => {
      if (typeof arg === "string") {
        return arg;
      }
      if (Buffer.isBuffer(arg)) {
        return arg.toString();
      }
      return void 0;
    };
    var parseSecondsArgument = (arg) => {
      const value = parseNumberArgument(arg);
      if (value === void 0) {
        return void 0;
      }
      if (value <= 0) {
        return 0;
      }
      return value * 1e3;
    };
    exports2.parseSecondsArgument = parseSecondsArgument;
    var parseBlockOption = (args) => {
      for (let i = 0; i < args.length; i++) {
        const token = parseStringArgument(args[i]);
        if (token && token.toLowerCase() === "block") {
          const duration = parseNumberArgument(args[i + 1]);
          if (duration === void 0) {
            return void 0;
          }
          if (duration <= 0) {
            return 0;
          }
          return duration;
        }
      }
      return null;
    };
    exports2.parseBlockOption = parseBlockOption;
  }
});

// node_modules/ioredis/built/replyTransformers.js
var require_replyTransformers = __commonJS({
  "node_modules/ioredis/built/replyTransformers.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.sortedSetWithScorePairCommands = exports2.transformStreamReadReply = exports2.transformPairReply = exports2.transformVsimReply = exports2.wrapStreamMapPairs = exports2.flattenNestedArrayItems = exports2.passthroughReplyTransformer = void 0;
    var passthroughReplyTransformer = function(result) {
      return result;
    };
    exports2.passthroughReplyTransformer = passthroughReplyTransformer;
    var flattenNestedArrayItems = function(result) {
      if (!Array.isArray(result)) {
        return result;
      }
      let flat = null;
      for (let i = 0; i < result.length; i++) {
        const item = result[i];
        if (Array.isArray(item)) {
          if (!flat) {
            flat = result.slice(0, i);
          }
          flat.push(...item);
        } else if (flat) {
          flat.push(item);
        }
      }
      return flat ?? result;
    };
    exports2.flattenNestedArrayItems = flattenNestedArrayItems;
    var flattenPairTransformers = {
      2: {
        legacy: exports2.passthroughReplyTransformer,
        resp3: exports2.passthroughReplyTransformer
      },
      3: {
        legacy: exports2.flattenNestedArrayItems,
        resp3: exports2.passthroughReplyTransformer
      }
    };
    var vsimTransformers = {
      2: {
        legacy: exports2.flattenNestedArrayItems,
        resp3: exports2.passthroughReplyTransformer
      },
      3: {
        legacy: exports2.flattenNestedArrayItems,
        resp3: exports2.passthroughReplyTransformer
      }
    };
    var wrapStreamMapPairs = function(result) {
      if (!Array.isArray(result)) {
        return result;
      }
      const wrapped = [];
      for (let i = 0; i < result.length; i += 2) {
        wrapped.push([result[i], result[i + 1]]);
      }
      return wrapped;
    };
    exports2.wrapStreamMapPairs = wrapStreamMapPairs;
    var streamReadTransformers = {
      2: {
        legacy: exports2.passthroughReplyTransformer,
        resp3: exports2.passthroughReplyTransformer
      },
      3: {
        legacy: exports2.wrapStreamMapPairs,
        resp3: exports2.passthroughReplyTransformer
      }
    };
    var transformVsimReply = function(result, context) {
      return vsimTransformers[context.protocol][context.replyMapping](result, context);
    };
    exports2.transformVsimReply = transformVsimReply;
    var transformPairReply = function(result, context) {
      return flattenPairTransformers[context.protocol][context.replyMapping](result, context);
    };
    exports2.transformPairReply = transformPairReply;
    var transformStreamReadReply = function(result, context) {
      return streamReadTransformers[context.protocol][context.replyMapping](result, context);
    };
    exports2.transformStreamReadReply = transformStreamReadReply;
    exports2.sortedSetWithScorePairCommands = [
      "zdiff",
      "zinter",
      "zpopmax",
      "zpopmin",
      "zunion",
      "zrandmember",
      "zrange",
      "zrangebyscore",
      "zrevrange",
      "zrevrangebyscore"
    ];
  }
});

// node_modules/ioredis/built/Command.js
var require_Command = __commonJS({
  "node_modules/ioredis/built/Command.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var commands_1 = require_built();
    var calculateSlot = require_calculateSlot();
    var standard_as_callback_1 = require_built2();
    var utils_1 = require_utils2();
    var argumentParsers_1 = require_argumentParsers();
    var replyTransformers_1 = require_replyTransformers();
    var caseInsensitiveReplyTransformers = /* @__PURE__ */ new Set([
      replyTransformers_1.transformPairReply,
      replyTransformers_1.transformStreamReadReply,
      replyTransformers_1.transformVsimReply
    ]);
    var Command = class _Command {
      static {
        this.FLAGS = {
          VALID_IN_SUBSCRIBER_MODE: [
            "subscribe",
            "psubscribe",
            "unsubscribe",
            "punsubscribe",
            "ssubscribe",
            "sunsubscribe",
            "ping",
            "quit"
          ],
          VALID_IN_MONITOR_MODE: ["monitor", "auth"],
          ENTER_SUBSCRIBER_MODE: ["subscribe", "psubscribe", "ssubscribe"],
          EXIT_SUBSCRIBER_MODE: ["unsubscribe", "punsubscribe", "sunsubscribe"],
          WILL_DISCONNECT: ["quit"],
          HANDSHAKE_COMMANDS: [
            "auth",
            "hello",
            "select",
            "client",
            "readonly",
            "info"
          ],
          IGNORE_RECONNECT_ON_ERROR: ["client"],
          BLOCKING_COMMANDS: [
            "blpop",
            "brpop",
            "brpoplpush",
            "blmove",
            "blmovem",
            "bzmove",
            "bzpopmin",
            "bzpopmax",
            "bzmpop",
            "blmpop",
            "xread",
            "xreadgroup"
          ],
          LAST_ARG_TIMEOUT_COMMANDS: [
            "blpop",
            "brpop",
            "brpoplpush",
            "blmove",
            "bzpopmin",
            "bzpopmax"
          ],
          FIRST_ARG_TIMEOUT_COMMANDS: ["bzmpop", "blmpop"],
          BLOCK_OPTION_COMMANDS: ["xread", "xreadgroup"],
          SENSITIVE_ARGS_COMMANDS: [
            "auth",
            "hello",
            "migrate",
            "acl",
            "config",
            "sentinel"
          ]
        };
      }
      static {
        this._transformer = {
          argument: {},
          reply: {}
        };
      }
      /**
       * Check whether the command has the flag
       */
      static checkFlag(flagName, commandName) {
        commandName = commandName.toLowerCase();
        return !!this.getFlagMap()[flagName][commandName];
      }
      /**
       * Returns the arguments of a command with credentials replaced by `"[REDACTED]"`,
       * so that the command can be attached to errors and logged safely:
       *
       * - `AUTH`: all arguments
       * - `HELLO ... AUTH username password`: the username and the password
       * - `MIGRATE ... AUTH password` / `AUTH2 username password`: the credentials
       * - `ACL SETUSER username ...rules`: the password rules (`>`, `<`, `#` and `!`)
       * - `CONFIG SET parameter value ...`: the values
       * - `SENTINEL SET master option value ...`: the values of `auth-pass` and `auth-user`
       * - `SENTINEL CONFIG SET parameter value ...`: the values
       *
       * Other commands get their arguments back unchanged.
       */
      static redactSensitiveArgs(commandName, args) {
        if (!_Command.checkFlag("SENSITIVE_ARGS_COMMANDS", commandName)) {
          return args;
        }
        const token = (index) => index < args.length ? String(args[index]).toLowerCase() : void 0;
        const redacted = args.slice();
        const redact = (index) => {
          if (index < redacted.length) {
            redacted[index] = "[REDACTED]";
          }
        };
        const redactParameterValues = (start) => {
          const malformed = (args.length - start) % 2 !== 0;
          for (let i = start; i < args.length; i++) {
            if (malformed || (i - start) % 2 === 1) {
              redact(i);
            }
          }
        };
        switch (commandName.toLowerCase()) {
          case "auth":
            return args.map(() => "[REDACTED]");
          case "hello":
            for (let i = 0; i < args.length; i++) {
              if (token(i) === "auth") {
                redact(i + 1);
                redact(i + 2);
                i += 2;
              } else if (token(i) === "setname") {
                i += 1;
              }
            }
            return redacted;
          case "migrate":
            for (let i = 3; i < args.length; i++) {
              if (token(i) === "auth") {
                redact(i + 1);
                i += 1;
              } else if (token(i) === "auth2") {
                redact(i + 1);
                redact(i + 2);
                i += 2;
              } else if (token(i) === "keys") {
                break;
              }
            }
            return redacted;
          case "acl":
            if (token(0) === "setuser") {
              for (let i = 2; i < args.length; i++) {
                if (/^[><#!]/.test(String(args[i]))) {
                  redact(i);
                }
              }
            }
            return redacted;
          case "config":
            if (token(0) === "set") {
              redactParameterValues(1);
            }
            return redacted;
          case "sentinel":
            if (token(0) === "set") {
              for (let i = 2; i < args.length; i++) {
                if (token(i) === "auth-pass" || token(i) === "auth-user") {
                  redact(i + 1);
                  i += 1;
                }
              }
            } else if (token(0) === "config" && token(1) === "set") {
              redactParameterValues(2);
            }
            return redacted;
          default:
            return args;
        }
      }
      static setArgumentTransformer(name, func) {
        this._transformer.argument[name] = func;
      }
      static setReplyTransformer(name, func) {
        this._transformer.reply[name] = func;
      }
      static getFlagMap() {
        if (!this.flagMap) {
          this.flagMap = Object.keys(_Command.FLAGS).reduce((map, flagName) => {
            map[flagName] = {};
            _Command.FLAGS[flagName].forEach((commandName) => {
              map[flagName][commandName] = true;
            });
            return map;
          }, {});
        }
        return this.flagMap;
      }
      /**
       * Creates an instance of Command.
       * @param name Command name
       * @param args An array of command arguments
       * @param options
       * @param callback The callback that handles the response.
       * If omit, the response will be handled via Promise
       */
      constructor(name, args = [], options = {}, callback) {
        this.name = name;
        this.inTransaction = false;
        this.isTraced = false;
        this.isResolved = false;
        this.isSettled = false;
        this.transformed = false;
        this.replyEncoding = options.replyEncoding;
        this.protocol = 2;
        this.replyMapping = "legacy";
        this.errorStack = options.errorStack;
        this.args = args.flat();
        this.callback = callback;
        this.initPromise();
        if (options.keyPrefix) {
          const isBufferKeyPrefix = options.keyPrefix instanceof Buffer;
          let keyPrefixBuffer = isBufferKeyPrefix ? options.keyPrefix : null;
          this._iterateKeys((key) => {
            if (key instanceof Buffer) {
              if (keyPrefixBuffer === null) {
                keyPrefixBuffer = Buffer.from(options.keyPrefix);
              }
              return Buffer.concat([keyPrefixBuffer, key]);
            } else if (isBufferKeyPrefix) {
              return Buffer.concat([options.keyPrefix, Buffer.from(String(key))]);
            }
            return options.keyPrefix + key;
          });
        }
        if (options.readOnly) {
          this.isReadOnly = true;
        }
      }
      getSlot() {
        if (typeof this.slot === "undefined") {
          const key = this.getKeys()[0];
          this.slot = key == null ? null : calculateSlot(key);
        }
        return this.slot;
      }
      getKeys() {
        return this._iterateKeys();
      }
      setReplyContext(context) {
        this.protocol = context?.protocol ?? 2;
        this.replyMapping = context?.replyMapping ?? "legacy";
      }
      /**
       * Convert command to writable buffer or string
       */
      toWritable(_socket) {
        let result;
        const commandStr = "*" + (this.args.length + 1) + "\r\n$" + Buffer.byteLength(this.name) + "\r\n" + this.name + "\r\n";
        if (this.bufferMode) {
          const buffers = new MixedBuffers();
          buffers.push(commandStr);
          for (let i = 0; i < this.args.length; ++i) {
            const arg = this.args[i];
            if (arg instanceof Buffer) {
              if (arg.length === 0) {
                buffers.push("$0\r\n\r\n");
              } else {
                buffers.push("$" + arg.length + "\r\n");
                buffers.push(arg);
                buffers.push("\r\n");
              }
            } else {
              buffers.push("$" + Buffer.byteLength(arg) + "\r\n" + arg + "\r\n");
            }
          }
          result = buffers.toBuffer();
        } else {
          result = commandStr;
          for (let i = 0; i < this.args.length; ++i) {
            const arg = this.args[i];
            result += "$" + Buffer.byteLength(arg) + "\r\n" + arg + "\r\n";
          }
        }
        return result;
      }
      stringifyArguments() {
        for (let i = 0; i < this.args.length; ++i) {
          const arg = this.args[i];
          if (typeof arg === "string") {
          } else if (arg instanceof Buffer) {
            this.bufferMode = true;
          } else {
            this.args[i] = (0, utils_1.toArg)(arg);
          }
        }
      }
      /**
       * Convert buffer/buffer[] to string/string[],
       * and apply reply transformer.
       */
      transformReply(result) {
        if (this.replyEncoding) {
          result = (0, utils_1.convertBufferToString)(result, this.replyEncoding);
        }
        let transformer = _Command._transformer.reply[this.name];
        if (!transformer) {
          const lowercaseTransformer = _Command._transformer.reply[this.name.toLowerCase()];
          if (caseInsensitiveReplyTransformers.has(lowercaseTransformer)) {
            transformer = lowercaseTransformer;
          }
        }
        if (transformer) {
          result = transformer(result, {
            commandName: this.name,
            protocol: this.protocol,
            replyMapping: this.replyMapping
          });
        }
        return result;
      }
      /**
       * Set the wait time before terminating the attempt to execute a command
       * and generating an error.
       */
      setTimeout(ms, createTimeoutError) {
        if (!this._commandTimeoutTimer) {
          this._commandDeadline = Date.now() + ms;
          this._commandTimeoutTimer = setTimeout(() => {
            if (!this.isSettled) {
              this.reject(createTimeoutError ? createTimeoutError() : new Error("Command timed out"));
            }
          }, ms);
        }
      }
      /**
       * Extend a running command timeout so that it expires no earlier than
       * `ms` from now. The deadline is only ever extended, never shortened, and
       * a command without a running timeout is left untouched. The timeout error
       * is always replaced, even when the deadline stays unchanged.
       */
      extendTimeout(ms, createTimeoutError) {
        if (!this._commandTimeoutTimer || this.isSettled) {
          return;
        }
        const proposed = Date.now() + ms;
        const deadline = this._commandDeadline === void 0 ? proposed : Math.max(this._commandDeadline, proposed);
        clearTimeout(this._commandTimeoutTimer);
        this._commandDeadline = deadline;
        this._commandTimeoutTimer = setTimeout(() => {
          if (!this.isSettled) {
            this.reject(createTimeoutError ? createTimeoutError() : new Error("Command timed out"));
          }
        }, deadline - Date.now());
      }
      /**
       * Set a timeout for blocking commands.
       * When the timeout expires, the command resolves with null (matching Redis behavior).
       * This handles the case of undetectable network failures (e.g., docker network disconnect)
       * where the TCP connection becomes a zombie and no close event fires.
       */
      setBlockingTimeout(ms) {
        if (ms <= 0) {
          return;
        }
        if (this._blockingTimeoutTimer) {
          clearTimeout(this._blockingTimeoutTimer);
          this._blockingTimeoutTimer = void 0;
        }
        const now = Date.now();
        if (this._blockingDeadline === void 0) {
          this._blockingDeadline = now + ms;
        }
        const remaining = this._blockingDeadline - now;
        if (remaining <= 0) {
          this.resolve(null);
          return;
        }
        this._blockingTimeoutTimer = setTimeout(() => {
          if (this.isSettled) {
            this._blockingTimeoutTimer = void 0;
            return;
          }
          this._blockingTimeoutTimer = void 0;
          this.resolve(null);
        }, remaining);
      }
      /**
       * Extract the blocking timeout from the command arguments.
       *
       * @returns The timeout in seconds, null for indefinite blocking (timeout of 0),
       *          or undefined if this is not a blocking command
       */
      extractBlockingTimeout() {
        const args = this.args;
        if (!args || args.length === 0) {
          return void 0;
        }
        const name = this.name.toLowerCase();
        if (name === "blmovem") {
          return (0, argumentParsers_1.parseSecondsArgument)(args[4]);
        }
        if (name === "bzmove") {
          return (0, argumentParsers_1.parseSecondsArgument)(args[3]);
        }
        if (_Command.checkFlag("LAST_ARG_TIMEOUT_COMMANDS", name)) {
          return (0, argumentParsers_1.parseSecondsArgument)(args[args.length - 1]);
        }
        if (_Command.checkFlag("FIRST_ARG_TIMEOUT_COMMANDS", name)) {
          return (0, argumentParsers_1.parseSecondsArgument)(args[0]);
        }
        if (_Command.checkFlag("BLOCK_OPTION_COMMANDS", name)) {
          return (0, argumentParsers_1.parseBlockOption)(args);
        }
        return void 0;
      }
      _clearTimers() {
        const existingTimer = this._commandTimeoutTimer;
        if (existingTimer) {
          clearTimeout(existingTimer);
          delete this._commandTimeoutTimer;
        }
        const blockingTimer = this._blockingTimeoutTimer;
        if (blockingTimer) {
          clearTimeout(blockingTimer);
          delete this._blockingTimeoutTimer;
        }
      }
      initPromise() {
        this.isResolved = false;
        this.isSettled = false;
        const promise = new Promise((resolve, reject) => {
          if (!this.transformed) {
            this.transformed = true;
            const transformer = _Command._transformer.argument[this.name];
            if (transformer) {
              this.args = transformer(this.args);
            }
            this.stringifyArguments();
          }
          this.resolve = this._convertValue(resolve);
          this.reject = (err) => {
            this._clearTimers();
            this.isSettled = true;
            if (this.errorStack) {
              reject((0, utils_1.optimizeErrorStack)(err, this.errorStack.stack, __dirname));
            } else {
              reject(err);
            }
          };
        });
        this.promise = (0, standard_as_callback_1.default)(promise, this.callback);
      }
      /**
       * Iterate through the command arguments that are considered keys.
       */
      _iterateKeys(transform = (key) => key) {
        if (typeof this.keys === "undefined") {
          this.keys = [];
          if ((0, commands_1.exists)(this.name, { caseInsensitive: true })) {
            const keyIndexes = (0, commands_1.getKeyIndexes)(this.name, this.args, {
              nameCaseInsensitive: true
            });
            for (const index of keyIndexes) {
              this.args[index] = transform(this.args[index]);
              this.keys.push(this.args[index]);
            }
          }
        }
        return this.keys;
      }
      /**
       * Convert the value from buffer to the target encoding.
       */
      _convertValue(resolve) {
        return (value) => {
          try {
            this._clearTimers();
            resolve(this.transformReply(value));
            this.isResolved = true;
            this.isSettled = true;
          } catch (err) {
            this.reject(err);
          }
          return this.promise;
        };
      }
    };
    exports2.default = Command;
    var msetArgumentTransformer = function(args) {
      if (args.length === 1) {
        if (args[0] instanceof Map) {
          return (0, utils_1.convertMapToArray)(args[0]);
        }
        if (typeof args[0] === "object" && args[0] !== null) {
          return (0, utils_1.convertObjectToArray)(args[0]);
        }
      }
      return args;
    };
    var hsetArgumentTransformer = function(args) {
      if (args.length === 2) {
        if (args[1] instanceof Map) {
          return [args[0]].concat((0, utils_1.convertMapToArray)(args[1]));
        }
        if (typeof args[1] === "object" && args[1] !== null) {
          return [args[0]].concat((0, utils_1.convertObjectToArray)(args[1]));
        }
      }
      return args;
    };
    Command.setArgumentTransformer("mset", msetArgumentTransformer);
    Command.setArgumentTransformer("msetnx", msetArgumentTransformer);
    Command.setArgumentTransformer("hset", hsetArgumentTransformer);
    Command.setArgumentTransformer("hmset", hsetArgumentTransformer);
    Command.setReplyTransformer("hgetall", function(result) {
      if (Array.isArray(result)) {
        const obj = {};
        for (let i = 0; i < result.length; i += 2) {
          const key = result[i];
          const value = result[i + 1];
          if (key in obj) {
            Object.defineProperty(obj, key, {
              value,
              configurable: true,
              enumerable: true,
              writable: true
            });
          } else {
            obj[key] = value;
          }
        }
        return obj;
      }
      return result;
    });
    Command.setReplyTransformer("vsim", replyTransformers_1.transformVsimReply);
    Command.setReplyTransformer("hrandfield", replyTransformers_1.transformPairReply);
    Command.setReplyTransformer("xread", replyTransformers_1.transformStreamReadReply);
    Command.setReplyTransformer("xreadgroup", replyTransformers_1.transformStreamReadReply);
    for (const command of replyTransformers_1.sortedSetWithScorePairCommands) {
      Command.setReplyTransformer(command, replyTransformers_1.transformPairReply);
    }
    var MixedBuffers = class {
      constructor() {
        this.length = 0;
        this.items = [];
      }
      push(x) {
        this.length += Buffer.byteLength(x);
        this.items.push(x);
      }
      toBuffer() {
        const result = Buffer.allocUnsafe(this.length);
        let offset = 0;
        for (const item of this.items) {
          const length = Buffer.byteLength(item);
          Buffer.isBuffer(item) ? item.copy(result, offset) : result.write(item, offset, length);
          offset += length;
        }
        return result;
      }
    };
  }
});

// node_modules/ioredis/built/errors/ClusterAllFailedError.js
var require_ClusterAllFailedError = __commonJS({
  "node_modules/ioredis/built/errors/ClusterAllFailedError.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var redis_errors_1 = require_redis_errors();
    var ClusterAllFailedError = class extends redis_errors_1.RedisError {
      static {
        this.defaultMessage = "Failed to refresh slots cache.";
      }
      constructor(message, lastNodeError) {
        super(message);
        this.lastNodeError = lastNodeError;
        Error.captureStackTrace(this, this.constructor);
      }
      get name() {
        return this.constructor.name;
      }
    };
    exports2.default = ClusterAllFailedError;
  }
});

// node_modules/ioredis/built/ScanStream.js
var require_ScanStream = __commonJS({
  "node_modules/ioredis/built/ScanStream.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var stream_1 = require("stream");
    var ScanStream = class extends stream_1.Readable {
      constructor(opt) {
        super(opt);
        this.opt = opt;
        this._redisCursor = "0";
        this._redisDrained = false;
      }
      _read() {
        if (this._redisDrained) {
          this.push(null);
          return;
        }
        const args = [this._redisCursor];
        if (this.opt.key !== void 0) {
          args.unshift(this.opt.key);
        }
        if (this.opt.match !== void 0) {
          args.push("MATCH", this.opt.match);
        }
        if (this.opt.type) {
          args.push("TYPE", this.opt.type);
        }
        if (this.opt.count) {
          args.push("COUNT", String(this.opt.count));
        }
        if (this.opt.noValues) {
          args.push("NOVALUES");
        }
        this.opt.redis[this.opt.command](args, (err, res) => {
          if (err) {
            this.emit("error", err);
            return;
          }
          this._redisCursor = res[0] instanceof Buffer ? res[0].toString() : res[0];
          if (this._redisCursor === "0") {
            this._redisDrained = true;
          }
          this.push(res[1]);
        });
      }
      close() {
        this._redisDrained = true;
      }
    };
    exports2.default = ScanStream;
  }
});

// node_modules/ioredis/built/cluster/util.js
var require_util = __commonJS({
  "node_modules/ioredis/built/cluster/util.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.getConnectionName = exports2.weightSrvRecords = exports2.groupSrvRecords = exports2.getUniqueHostnamesFromOptions = exports2.normalizeNodeOptions = exports2.nodeKeyToRedisOptions = exports2.getNodeKey = exports2.waitForRedisReady = void 0;
    var utils_1 = require_utils2();
    var net_1 = require("net");
    function waitForRedisReady(redis2) {
      if (redis2.status === "ready") {
        return Promise.resolve();
      }
      if (redis2.status === "wait") {
        return redis2.connect();
      }
      if (redis2.status === "end") {
        return Promise.reject(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG));
      }
      return new Promise((resolve, reject) => {
        const onReady = () => {
          redis2.removeListener("end", onEnd);
          resolve();
        };
        const onEnd = () => {
          redis2.removeListener("ready", onReady);
          reject(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG));
        };
        redis2.once("ready", onReady);
        redis2.once("end", onEnd);
      });
    }
    exports2.waitForRedisReady = waitForRedisReady;
    function getNodeKey(node) {
      node.port = node.port || 6379;
      node.host = node.host || "127.0.0.1";
      return node.host + ":" + node.port;
    }
    exports2.getNodeKey = getNodeKey;
    function nodeKeyToRedisOptions(nodeKey) {
      const portIndex = nodeKey.lastIndexOf(":");
      if (portIndex === -1) {
        throw new Error(`Invalid node key ${nodeKey}`);
      }
      return {
        host: nodeKey.slice(0, portIndex),
        port: Number(nodeKey.slice(portIndex + 1))
      };
    }
    exports2.nodeKeyToRedisOptions = nodeKeyToRedisOptions;
    function normalizeNodeOptions(nodes) {
      return nodes.map((node) => {
        const options = {};
        if (typeof node === "object") {
          Object.assign(options, node);
        } else if (typeof node === "string") {
          Object.assign(options, (0, utils_1.parseURL)(node));
        } else if (typeof node === "number") {
          options.port = node;
        } else {
          throw new Error("Invalid argument " + node);
        }
        if (typeof options.port === "string") {
          options.port = parseInt(options.port, 10);
        }
        delete options.db;
        if (!options.port) {
          options.port = 6379;
        }
        if (!options.host) {
          options.host = "127.0.0.1";
        }
        return (0, utils_1.resolveTLSProfile)(options);
      });
    }
    exports2.normalizeNodeOptions = normalizeNodeOptions;
    function getUniqueHostnamesFromOptions(nodes) {
      const uniqueHostsMap = {};
      nodes.forEach((node) => {
        uniqueHostsMap[node.host] = true;
      });
      return Object.keys(uniqueHostsMap).filter((host) => !(0, net_1.isIP)(host));
    }
    exports2.getUniqueHostnamesFromOptions = getUniqueHostnamesFromOptions;
    function groupSrvRecords(records) {
      const recordsByPriority = {};
      for (const record of records) {
        if (!recordsByPriority.hasOwnProperty(record.priority)) {
          recordsByPriority[record.priority] = {
            totalWeight: record.weight,
            records: [record]
          };
        } else {
          recordsByPriority[record.priority].totalWeight += record.weight;
          recordsByPriority[record.priority].records.push(record);
        }
      }
      return recordsByPriority;
    }
    exports2.groupSrvRecords = groupSrvRecords;
    function weightSrvRecords(recordsGroup) {
      if (recordsGroup.records.length === 1) {
        recordsGroup.totalWeight = 0;
        return recordsGroup.records.shift();
      }
      const random = Math.floor(Math.random() * (recordsGroup.totalWeight + recordsGroup.records.length));
      let total = 0;
      for (const [i, record] of recordsGroup.records.entries()) {
        total += 1 + record.weight;
        if (total > random) {
          recordsGroup.totalWeight -= record.weight;
          recordsGroup.records.splice(i, 1);
          return record;
        }
      }
    }
    exports2.weightSrvRecords = weightSrvRecords;
    function getConnectionName(component, nodeConnectionName) {
      const prefix = `ioredis-cluster(${component})`;
      return nodeConnectionName ? `${prefix}:${nodeConnectionName}` : prefix;
    }
    exports2.getConnectionName = getConnectionName;
  }
});

// node_modules/ioredis/built/autoPipelining.js
var require_autoPipelining = __commonJS({
  "node_modules/ioredis/built/autoPipelining.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.executeWithAutoPipelining = exports2.getFirstValueInFlattenedArray = exports2.shouldUseAutoPipelining = exports2.notAllowedAutoPipelineCommands = exports2.kCallbacks = exports2.kExec = void 0;
    var lodash_1 = require_lodash();
    var calculateSlot = require_calculateSlot();
    var standard_as_callback_1 = require_built2();
    var commands_1 = require_built();
    exports2.kExec = /* @__PURE__ */ Symbol("exec");
    exports2.kCallbacks = /* @__PURE__ */ Symbol("callbacks");
    exports2.notAllowedAutoPipelineCommands = [
      "auth",
      "info",
      "script",
      "quit",
      "cluster",
      "pipeline",
      "multi",
      "subscribe",
      "psubscribe",
      "unsubscribe",
      "punsubscribe",
      "ssubscribe",
      "sunsubscribe",
      "select",
      "client",
      "hello",
      "readonly",
      "himport"
    ];
    function executeAutoPipeline(client, slotKey) {
      if (client._runningAutoPipelines.has(slotKey)) {
        return;
      }
      if (!client._autoPipelines.has(slotKey)) {
        return;
      }
      client._runningAutoPipelines.add(slotKey);
      const pipeline = client._autoPipelines.get(slotKey);
      client._autoPipelines.delete(slotKey);
      const callbacks = pipeline[exports2.kCallbacks];
      pipeline[exports2.kCallbacks] = null;
      pipeline.exec(function(err, results) {
        client._runningAutoPipelines.delete(slotKey);
        if (err) {
          for (let i = 0; i < callbacks.length; i++) {
            process.nextTick(callbacks[i], err);
          }
        } else {
          for (let i = 0; i < callbacks.length; i++) {
            process.nextTick(callbacks[i], ...results[i]);
          }
        }
        if (client._autoPipelines.has(slotKey)) {
          executeAutoPipeline(client, slotKey);
        }
      });
    }
    function shouldUseAutoPipelining(client, functionName, commandName) {
      return functionName && client.options.enableAutoPipelining && !client.isPipeline && !exports2.notAllowedAutoPipelineCommands.includes(commandName) && !client.options.autoPipeliningIgnoredCommands.includes(commandName);
    }
    exports2.shouldUseAutoPipelining = shouldUseAutoPipelining;
    function getFirstValueInFlattenedArray(args) {
      for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        if (typeof arg === "string") {
          return arg;
        } else if (Array.isArray(arg) || (0, lodash_1.isArguments)(arg)) {
          if (arg.length === 0) {
            continue;
          }
          return arg[0];
        }
        const flattened = [arg].flat();
        if (flattened.length > 0) {
          return flattened[0];
        }
      }
      return void 0;
    }
    exports2.getFirstValueInFlattenedArray = getFirstValueInFlattenedArray;
    function getFirstKeyForCommand(commandName, args) {
      if ((0, commands_1.exists)(commandName, { caseInsensitive: true })) {
        const flattenedArgs = args.flat();
        const keyIndexes = (0, commands_1.getKeyIndexes)(commandName, flattenedArgs, {
          nameCaseInsensitive: true
        });
        if (keyIndexes.length) {
          const key = flattenedArgs[keyIndexes[0]];
          if (key instanceof Map) {
            return key.keys().next().value;
          }
          if (typeof key === "object" && key !== null && !Buffer.isBuffer(key)) {
            return Object.keys(key)[0];
          }
          return key;
        }
      }
      return getFirstValueInFlattenedArray(args);
    }
    function executeWithAutoPipelining(client, functionName, commandName, args, callback) {
      if (client.isCluster && !client.slots.length) {
        if (client.status === "wait")
          client.connect().catch(lodash_1.noop);
        return (0, standard_as_callback_1.default)(new Promise(function(resolve, reject) {
          client.delayUntilReady((err) => {
            if (err) {
              reject(err);
              return;
            }
            executeWithAutoPipelining(client, functionName, commandName, args, null).then(resolve, reject);
          });
        }), callback);
      }
      let slotKey = "main";
      if (client.isCluster) {
        const prefix = client.options.keyPrefix || "";
        const key = getFirstKeyForCommand(commandName, args);
        const slot = Buffer.isBuffer(key) ? calculateSlot(Buffer.concat([Buffer.from(prefix), key])) : calculateSlot(`${prefix}${key}`);
        const nodeKeys = client.slots[slot];
        slotKey = nodeKeys ? nodeKeys.join(",") : `#slot:${slot}`;
      }
      if (client.isCluster && client.options.scaleReads !== "master") {
        const isReadOnly = (0, commands_1.exists)(commandName) && (0, commands_1.hasFlag)(commandName, "readonly");
        slotKey += isReadOnly ? ":read" : ":write";
      }
      if (!client._autoPipelines.has(slotKey)) {
        const pipeline2 = client.pipeline();
        pipeline2[exports2.kExec] = false;
        pipeline2[exports2.kCallbacks] = [];
        client._autoPipelines.set(slotKey, pipeline2);
      }
      const pipeline = client._autoPipelines.get(slotKey);
      if (!pipeline[exports2.kExec]) {
        pipeline[exports2.kExec] = true;
        setImmediate(executeAutoPipeline, client, slotKey);
      }
      const autoPipelinePromise = new Promise(function(resolve, reject) {
        if (functionName === "call" || functionName === "callBuffer") {
          args.unshift(commandName);
        }
        const isDynamicCommand = Object.prototype.hasOwnProperty.call(client.scriptsSet, commandName) || client.addedBuiltinSet.has(commandName);
        const command = isDynamicCommand ? client[functionName] : pipeline[functionName];
        command.call(pipeline, ...args);
        pipeline[exports2.kCallbacks].push(function(err, value) {
          if (err) {
            reject(err);
            return;
          }
          resolve(value);
        });
      });
      return (0, standard_as_callback_1.default)(autoPipelinePromise, callback);
    }
    exports2.executeWithAutoPipelining = executeWithAutoPipelining;
  }
});

// node_modules/ioredis/built/Script.js
var require_Script = __commonJS({
  "node_modules/ioredis/built/Script.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var crypto_1 = require("crypto");
    var Command_1 = require_Command();
    var standard_as_callback_1 = require_built2();
    var Script = class {
      constructor(lua, numberOfKeys = null, keyPrefix = "", readOnly = false) {
        this.lua = lua;
        this.numberOfKeys = numberOfKeys;
        this.keyPrefix = keyPrefix;
        this.readOnly = readOnly;
        this.sha = (0, crypto_1.createHash)("sha1").update(lua).digest("hex");
        const sha = this.sha;
        const socketHasScriptLoaded = /* @__PURE__ */ new WeakSet();
        this.Command = class CustomScriptCommand extends Command_1.default {
          toWritable(socket) {
            const origReject = this.reject;
            this.reject = (err) => {
              if (err.message.indexOf("NOSCRIPT") !== -1) {
                socketHasScriptLoaded.delete(socket);
              }
              origReject.call(this, err);
            };
            if (!socketHasScriptLoaded.has(socket)) {
              socketHasScriptLoaded.add(socket);
              this.name = "eval";
              this.args[0] = lua;
            } else if (this.name === "eval") {
              this.name = "evalsha";
              this.args[0] = sha;
            }
            return super.toWritable(socket);
          }
        };
      }
      execute(container, args, options, callback) {
        if (typeof this.numberOfKeys === "number") {
          args.unshift(this.numberOfKeys);
        }
        if (this.keyPrefix) {
          options.keyPrefix = this.keyPrefix;
        }
        if (this.readOnly) {
          options.readOnly = true;
        }
        const evalsha = new this.Command("evalsha", [this.sha, ...args], options);
        evalsha.promise = evalsha.promise.catch((err) => {
          if (err.message.indexOf("NOSCRIPT") === -1) {
            throw err;
          }
          const resend = new this.Command("evalsha", [this.sha, ...args], options);
          const client = container.isPipeline ? container.redis : container;
          return client.sendCommand(resend);
        });
        (0, standard_as_callback_1.default)(evalsha.promise, callback);
        return container.sendCommand(evalsha);
      }
    };
    exports2.default = Script;
  }
});

// node_modules/ioredis/built/utils/Commander.js
var require_Commander = __commonJS({
  "node_modules/ioredis/built/utils/Commander.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var commands_1 = require_built();
    var autoPipelining_1 = require_autoPipelining();
    var Command_1 = require_Command();
    var Script_1 = require_Script();
    var Commander = class {
      constructor() {
        this.options = {};
        this.scriptsSet = {};
        this.addedBuiltinSet = /* @__PURE__ */ new Set();
      }
      /**
       * Return supported builtin commands
       */
      getBuiltinCommands() {
        return commands.slice(0);
      }
      /**
       * Create a builtin command
       */
      createBuiltinCommand(commandName) {
        return {
          string: generateFunction(null, commandName, "utf8"),
          buffer: generateFunction(null, commandName, null)
        };
      }
      /**
       * Create add builtin command
       */
      addBuiltinCommand(commandName) {
        this.addedBuiltinSet.add(commandName);
        this[commandName] = generateFunction(commandName, commandName, "utf8");
        this[commandName + "Buffer"] = generateFunction(commandName + "Buffer", commandName, null);
      }
      /**
       * Define a custom command using lua script
       */
      defineCommand(name, definition) {
        const script = new Script_1.default(definition.lua, definition.numberOfKeys, this.options.keyPrefix, definition.readOnly);
        this.scriptsSet[name] = script;
        this[name] = generateScriptingFunction(name, name, script, "utf8");
        this[name + "Buffer"] = generateScriptingFunction(name + "Buffer", name, script, null);
      }
      /**
       * @ignore
       */
      sendCommand(command, stream, node) {
        throw new Error('"sendCommand" is not implemented');
      }
    };
    var commands = commands_1.list.filter((command) => command !== "monitor");
    commands.push("sentinel");
    commands.forEach(function(commandName) {
      Commander.prototype[commandName] = generateFunction(commandName, commandName, "utf8");
      Commander.prototype[commandName + "Buffer"] = generateFunction(commandName + "Buffer", commandName, null);
    });
    Commander.prototype.call = generateFunction("call", "utf8");
    Commander.prototype.callBuffer = generateFunction("callBuffer", null);
    Commander.prototype.send_command = Commander.prototype.call;
    function generateFunction(functionName, _commandName, _encoding) {
      if (typeof _encoding === "undefined") {
        _encoding = _commandName;
        _commandName = null;
      }
      return function(...args) {
        const commandName = _commandName || args.shift();
        let callback = args[args.length - 1];
        if (typeof callback === "function") {
          args.pop();
        } else {
          callback = void 0;
        }
        const options = {
          errorStack: this.options.showFriendlyErrorStack ? new Error() : void 0,
          keyPrefix: this.options.keyPrefix,
          replyEncoding: _encoding
        };
        if (!(0, autoPipelining_1.shouldUseAutoPipelining)(this, functionName, commandName)) {
          return this.sendCommand(
            // @ts-expect-error
            new Command_1.default(commandName, args, options, callback)
          );
        }
        return (0, autoPipelining_1.executeWithAutoPipelining)(
          this,
          functionName,
          commandName,
          // @ts-expect-error
          args,
          callback
        );
      };
    }
    function generateScriptingFunction(functionName, commandName, script, encoding) {
      return function(...args) {
        const callback = typeof args[args.length - 1] === "function" ? args.pop() : void 0;
        const options = {
          replyEncoding: encoding
        };
        if (this.options.showFriendlyErrorStack) {
          options.errorStack = new Error();
        }
        if (!(0, autoPipelining_1.shouldUseAutoPipelining)(this, functionName, commandName)) {
          return script.execute(this, args, options, callback);
        }
        return (0, autoPipelining_1.executeWithAutoPipelining)(this, functionName, commandName, args, callback);
      };
    }
    exports2.default = Commander;
  }
});

// node_modules/ioredis/built/himport/HimportCoordinator.js
var require_HimportCoordinator = __commonJS({
  "node_modules/ioredis/built/himport/HimportCoordinator.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.interceptHimportControlCommand = exports2.isHimportControlCommand = exports2.isInternalHimportCommand = exports2.unbindHimportCoordinator = exports2.setHimportRole = exports2.interceptHimportPipeline = exports2.interceptHimportCommand = exports2.getHimportBinding = exports2.bindHimportCoordinator = exports2.cloneHimportFieldsets = exports2.hasHimportCoordinator = void 0;
    var Command_1 = require_Command();
    var utils_1 = require_utils2();
    exports2.hasHimportCoordinator = /* @__PURE__ */ Symbol("hasHimportCoordinator");
    var bindings = /* @__PURE__ */ new WeakMap();
    var internalCommands = /* @__PURE__ */ new WeakSet();
    var debug = (0, utils_1.Debug)("himport");
    function copyValue(value) {
      return value instanceof Buffer ? Buffer.from(value) : value;
    }
    function canonicalize(value) {
      return Buffer.from(value).toString("base64");
    }
    function commandToken(value) {
      if (value === void 0) {
        return "";
      }
      return Buffer.isBuffer(value) ? value.toString("utf8").toUpperCase() : String(value).toUpperCase();
    }
    function cloneHimportFieldsets(fieldsets) {
      if (fieldsets === void 0) {
        return void 0;
      }
      if (!Array.isArray(fieldsets)) {
        throw new TypeError("himportFieldsets must be an array");
      }
      const names = /* @__PURE__ */ new Set();
      const copied = fieldsets.map((fieldset) => {
        if (!fieldset || typeof fieldset !== "object") {
          throw new TypeError("Each HIMPORT fieldset must be an object");
        }
        if (typeof fieldset.name !== "string" && !Buffer.isBuffer(fieldset.name)) {
          throw new TypeError("Each HIMPORT fieldset name must be a string or Buffer");
        }
        if (!Array.isArray(fieldset.fields)) {
          throw new TypeError("Each HIMPORT fieldset fields value must be an array");
        }
        const name = copyValue(fieldset.name);
        const canonicalName = canonicalize(name);
        if (names.has(canonicalName)) {
          throw new TypeError("Duplicate HIMPORT fieldset name");
        }
        names.add(canonicalName);
        const fields = fieldset.fields.map((field) => {
          if (typeof field !== "string" && !Buffer.isBuffer(field)) {
            throw new TypeError("Each HIMPORT field must be a string or Buffer");
          }
          return copyValue(field);
        });
        return Object.freeze({
          name,
          fields: Object.freeze(fields)
        });
      });
      return Object.freeze(copied);
    }
    exports2.cloneHimportFieldsets = cloneHimportFieldsets;
    var HimportCoordinator = class {
      constructor(fieldsets) {
        this.definitionsByName = /* @__PURE__ */ new Map();
        this.sessions = /* @__PURE__ */ new WeakMap();
        this.managedSets = /* @__PURE__ */ new WeakMap();
        this.definitions = fieldsets.map((fieldset) => {
          const definition = {
            canonicalName: canonicalize(fieldset.name),
            name: fieldset.name,
            fields: fieldset.fields
          };
          this.definitionsByName.set(definition.canonicalName, definition);
          return definition;
        });
      }
      get size() {
        return this.definitions.length;
      }
      beginSession(connection) {
        this.sessions.set(connection, {
          fieldsets: /* @__PURE__ */ new Map()
        });
      }
      detach(connection) {
        this.sessions.delete(connection);
      }
      invalidate(connection) {
        const session = this.sessions.get(connection);
        if (session) {
          session.fieldsets.clear();
        }
      }
      getDefinitions() {
        return this.definitions;
      }
      classify(command) {
        const existing = this.managedSets.get(command);
        if (existing) {
          return existing;
        }
        if (command.name.toLowerCase() !== "himport" || commandToken(command.args[0]) !== "SET") {
          return void 0;
        }
        const fieldsetName = command.args[2];
        if (typeof fieldsetName !== "string" && !Buffer.isBuffer(fieldsetName)) {
          return void 0;
        }
        const definition = this.definitionsByName.get(canonicalize(fieldsetName));
        if (!definition) {
          return void 0;
        }
        const context = {
          definition,
          recoveryAttempts: 0,
          recoveryInstalled: false
        };
        this.managedSets.set(command, context);
        return context;
      }
      prepareCommand(connection, command) {
        const context = this.classify(command);
        if (!context) {
          return void 0;
        }
        return this.ensurePrepared(connection, context.definition);
      }
      hasManagedSet(commands) {
        return commands.some((command) => this.classify(command) !== void 0);
      }
      prepareCommands(connection, commands) {
        const preparations = /* @__PURE__ */ new Set();
        for (const command of commands) {
          const preparation = this.prepareCommand(connection, command);
          if (preparation) {
            preparations.add(preparation);
          }
        }
        if (preparations.size === 0) {
          return void 0;
        }
        return Promise.all(preparations).then(() => void 0);
      }
      interceptCommand(connection, command, ready, resumeSend) {
        if (command.isSettled) {
          return true;
        }
        if (command.name.toLowerCase() === "reset") {
          this.invalidate(connection);
        }
        const managedSet = this.classify(command);
        if (!managedSet) {
          return false;
        }
        this.installRecovery(connection, command, resumeSend);
        const maySend = this.consumeAllowedSend(connection, command);
        if (!ready || maySend) {
          return false;
        }
        const preparation = this.prepareCommand(connection, command);
        if (!preparation) {
          return false;
        }
        preparation.then(() => {
          if (command.isSettled) {
            return;
          }
          try {
            this.allowNextSend(connection, command);
            resumeSend();
          } catch (error) {
            command.reject(error);
          }
        }, (error) => {
          if (!command.isSettled) {
            command.reject(error);
          }
        });
        return true;
      }
      allowNextSend(connection, command) {
        const context = this.classify(command);
        if (context) {
          context.sendWithoutPreparationOn = connection;
        }
      }
      consumeAllowedSend(connection, command) {
        const context = this.managedSets.get(command);
        if (context?.sendWithoutPreparationOn !== connection) {
          return false;
        }
        context.sendWithoutPreparationOn = void 0;
        return true;
      }
      installRecovery(connection, command, resumeSend) {
        const context = this.classify(command);
        if (!context) {
          return;
        }
        context.lastConnection = connection;
        context.resumeSend = resumeSend;
        if (context.recoveryInstalled) {
          return;
        }
        context.recoveryInstalled = true;
        const reject = command.reject;
        command.reject = (error) => {
          if (command.isSettled) {
            return;
          }
          const recoveryConnection = context.lastConnection;
          const recoverySend = context.resumeSend;
          if (context.recoveryAttempts > 0 || !recoveryConnection || !recoverySend || !isMissingFieldsetError(error)) {
            reject.call(command, error);
            return;
          }
          context.recoveryAttempts += 1;
          this.markUnprepared(recoveryConnection, context.definition);
          const preparation = this.ensurePrepared(recoveryConnection, context.definition);
          Promise.resolve(preparation).then(() => {
            if (command.isSettled) {
              return;
            }
            try {
              this.allowNextSend(recoveryConnection, command);
              recoverySend();
            } catch (sendError) {
              reject.call(command, sendError);
            }
          }, (preparationError) => {
            if (!command.isSettled) {
              reject.call(command, preparationError);
            }
          });
        };
      }
      ensurePrepared(connection, definition) {
        const session = this.getSession(connection);
        const current = session.fieldsets.get(definition.canonicalName);
        if (current?.status === "prepared") {
          return void 0;
        }
        if (current?.status === "preparing") {
          return current.promise;
        }
        const command = new Command_1.default("himport", [
          "PREPARE",
          definition.name,
          ...definition.fields
        ]);
        internalCommands.add(command);
        const promise = Promise.resolve(connection.sendCommand(command)).then(() => {
          if (this.sessions.get(connection) !== session) {
            return this.ensurePrepared(connection, definition) ?? Promise.resolve();
          }
          const latest = session.fieldsets.get(definition.canonicalName);
          if (latest?.status === "preparing" && latest.promise === promise) {
            session.fieldsets.set(definition.canonicalName, {
              status: "prepared"
            });
          }
        }, (error) => {
          if (this.sessions.get(connection) !== session) {
            return this.ensurePrepared(connection, definition) ?? Promise.resolve();
          }
          const latest = session.fieldsets.get(definition.canonicalName);
          if (latest?.status === "preparing" && latest.promise === promise) {
            session.fieldsets.delete(definition.canonicalName);
          }
          throw error;
        });
        session.fieldsets.set(definition.canonicalName, {
          status: "preparing",
          promise
        });
        return promise;
      }
      getSession(connection) {
        let session = this.sessions.get(connection);
        if (!session) {
          session = {
            fieldsets: /* @__PURE__ */ new Map()
          };
          this.sessions.set(connection, session);
        }
        return session;
      }
      markUnprepared(connection, definition) {
        const fieldsets = this.getSession(connection).fieldsets;
        if (fieldsets.get(definition.canonicalName)?.status === "prepared") {
          fieldsets.delete(definition.canonicalName);
        }
      }
    };
    exports2.default = HimportCoordinator;
    function bindHimportCoordinator(owner, coordinator, role) {
      bindings.set(owner, { coordinator, role });
      owner[exports2.hasHimportCoordinator] = true;
    }
    exports2.bindHimportCoordinator = bindHimportCoordinator;
    function getHimportBinding(owner) {
      return bindings.get(owner);
    }
    exports2.getHimportBinding = getHimportBinding;
    function interceptHimportCommand(connection, command, ready, resumeSend) {
      const binding = bindings.get(connection);
      if (!binding || binding.role === "replica" || isInternalHimportCommand(command)) {
        return false;
      }
      return binding.coordinator.interceptCommand(connection, command, ready, resumeSend);
    }
    exports2.interceptHimportCommand = interceptHimportCommand;
    function interceptHimportPipeline({ owner, commands, slot, preferredNodeKey, setDestination, resume, reject }) {
      const binding = bindings.get(owner);
      if (!binding || !binding.coordinator.hasManagedSet(commands)) {
        return false;
      }
      let connection = owner;
      if (binding.role === "cluster") {
        const nodeKey = preferredNodeKey ?? owner.slots?.[slot]?.[0];
        const connectionPool = owner.connectionPool;
        const clusterConnection = nodeKey && connectionPool?.getInstanceByKey(nodeKey) || connectionPool?.getSampleInstance("master");
        if (!clusterConnection) {
          reject(new Error("No master node is available for the pipeline"));
          return true;
        }
        connection = clusterConnection;
        setDestination(connection);
      }
      const preparation = binding.coordinator.prepareCommands(connection, commands);
      if (!preparation) {
        return false;
      }
      preparation.then(() => {
        try {
          resume();
        } catch (error) {
          reject(error);
        }
      }, (error) => {
        reject(error);
      });
      return true;
    }
    exports2.interceptHimportPipeline = interceptHimportPipeline;
    function setHimportRole(owner, role) {
      const binding = bindings.get(owner);
      if (binding) {
        binding.role = role;
      }
    }
    exports2.setHimportRole = setHimportRole;
    function unbindHimportCoordinator(owner) {
      const binding = bindings.get(owner);
      if (binding) {
        binding.coordinator.detach(owner);
        bindings.delete(owner);
      }
      owner[exports2.hasHimportCoordinator] = false;
    }
    exports2.unbindHimportCoordinator = unbindHimportCoordinator;
    function isInternalHimportCommand(command) {
      return internalCommands.has(command);
    }
    exports2.isInternalHimportCommand = isInternalHimportCommand;
    function isHimportControlCommand(command) {
      if (command.name.toLowerCase() !== "himport") {
        return false;
      }
      return ["PREPARE", "DISCARD", "DISCARDALL"].includes(commandToken(command.args[0]));
    }
    exports2.isHimportControlCommand = isHimportControlCommand;
    function interceptHimportControlCommand(connections, command) {
      if (!isHimportControlCommand(command) || connections.length === 0) {
        return false;
      }
      const replies = connections.map((connection) => {
        const clone = new Command_1.default(command.name, command.args);
        connection.sendCommand(clone);
        return clone.promise;
      });
      Promise.allSettled(replies).then((results) => {
        let firstReply;
        let hasFirstReply = false;
        for (const result of results) {
          if (result.status === "rejected") {
            command.reject(result.reason);
            return;
          }
          if (!hasFirstReply) {
            firstReply = result.value;
            hasFirstReply = true;
          } else if (String(result.value) !== String(firstReply)) {
            debug("divergent HIMPORT reply across masters (%s != %s)", result.value, firstReply);
          }
        }
        command.resolve(firstReply);
      });
      return true;
    }
    exports2.interceptHimportControlCommand = interceptHimportControlCommand;
    function isMissingFieldsetError(error) {
      return error.message.toLowerCase().includes("no such fieldset");
    }
  }
});

// node_modules/ioredis/built/Pipeline.js
var require_Pipeline = __commonJS({
  "node_modules/ioredis/built/Pipeline.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var calculateSlot = require_calculateSlot();
    var commands_1 = require_built();
    var standard_as_callback_1 = require_built2();
    var util_1 = require("util");
    var Command_1 = require_Command();
    var buffer_1 = require("buffer");
    var utils_1 = require_utils2();
    var util_2 = require_util();
    var Commander_1 = require_Commander();
    var HimportCoordinator_1 = require_HimportCoordinator();
    function generateMultiWithNodes(redis2, keys) {
      const slot = calculateSlot(keys[0]);
      const target = redis2._groupsBySlot[slot];
      for (let i = 1; i < keys.length; i++) {
        if (redis2._groupsBySlot[calculateSlot(keys[i])] !== target) {
          return -1;
        }
      }
      return slot;
    }
    function isRedirectionError(err) {
      const code = typeof err?.message === "string" && err.message.split(" ")[0];
      return code === "MOVED" || code === "ASK" || code === "TRYAGAIN";
    }
    function isReadOnly(command) {
      return (0, commands_1.exists)(command.name, { caseInsensitive: true }) && (0, commands_1.hasFlag)(command.name, "readonly", { nameCaseInsensitive: true });
    }
    function resendOnRedirection(cluster, command, node) {
      const reject = command.reject;
      command.reject = function(err) {
        command.reject = reject;
        if (!isRedirectionError(err)) {
          reject.call(command, err);
          return;
        }
        command.pipelineIndex = void 0;
        command.redirection = { error: err, from: node.redis };
        cluster.sendCommand(command);
      };
    }
    var Pipeline = class extends Commander_1.default {
      constructor(redis2) {
        super();
        this.redis = redis2;
        this.isPipeline = true;
        this.replyPending = 0;
        this._queue = [];
        this._result = [];
        this._transactions = 0;
        this._shaToScript = {};
        this.isCluster = this.redis.constructor.name === "Cluster" || this.redis.isCluster;
        this.options = redis2.options;
        Object.keys(redis2.scriptsSet).forEach((name) => {
          const script = redis2.scriptsSet[name];
          this._shaToScript[script.sha] = script;
          this[name] = redis2[name];
          this[name + "Buffer"] = redis2[name + "Buffer"];
        });
        redis2.addedBuiltinSet.forEach((name) => {
          this[name] = redis2[name];
          this[name + "Buffer"] = redis2[name + "Buffer"];
        });
        this.promise = new Promise((resolve, reject) => {
          this.resolve = resolve;
          this.reject = reject;
        });
        const _this = this;
        Object.defineProperty(this, "length", {
          get: function() {
            return _this._queue.length;
          }
        });
      }
      fillResult(value, position) {
        if (this._queue[position].name === "exec" && Array.isArray(value[1])) {
          const execLength = value[1].length;
          for (let i = 0; i < execLength; i++) {
            if (value[1][i] instanceof Error) {
              continue;
            }
            const cmd = this._queue[position - (execLength - i)];
            try {
              value[1][i] = cmd.transformReply(value[1][i]);
            } catch (err) {
              value[1][i] = err;
            }
          }
        }
        this._result[position] = value;
        if (--this.replyPending) {
          return;
        }
        if (this.isCluster) {
          let retriable = true;
          let commonError;
          for (let i = 0; i < this._result.length; ++i) {
            const error = this._result[i][0];
            const command = this._queue[i];
            if (error) {
              if (command.name === "exec" && error.message === "EXECABORT Transaction discarded because of previous errors.") {
                continue;
              }
              if (!commonError) {
                commonError = {
                  name: error.name,
                  message: error.message
                };
              } else if (commonError.name !== error.name || commonError.message !== error.message) {
                retriable = false;
                break;
              }
            } else if (!command.inTransaction && !isReadOnly(command)) {
              retriable = false;
              break;
            }
          }
          if (commonError && retriable) {
            const _this = this;
            const errv = commonError.message.split(" ");
            const queue = this._queue;
            let inTransaction = false;
            this._queue = [];
            for (let i = 0; i < queue.length; ++i) {
              if (errv[0] === "ASK" && !inTransaction && queue[i].name !== "asking" && (!queue[i - 1] || queue[i - 1].name !== "asking")) {
                const asking = new Command_1.default("asking");
                asking.ignore = true;
                this.sendCommand(asking);
              }
              queue[i].initPromise();
              this.sendCommand(queue[i]);
              inTransaction = queue[i].inTransaction;
            }
            let matched = true;
            if (typeof this.leftRedirections === "undefined") {
              this.leftRedirections = {};
            }
            const exec = function() {
              _this.exec();
            };
            const cluster = this.redis;
            cluster.handleError(commonError, this.leftRedirections, {
              moved: function(slot, key) {
                const mapped = cluster["natMapper"](key);
                const mappedKey = (0, util_2.getNodeKey)(mapped);
                cluster["connectionPool"].findOrCreate(mapped);
                _this.preferKey = mappedKey;
                if (cluster.slots[slot]) {
                  if (cluster.slots[slot][0] !== mappedKey) {
                    cluster.slots[slot] = [mappedKey];
                  }
                } else {
                  cluster.slots[slot] = [mappedKey];
                }
                cluster._groupsBySlot[slot] = cluster._groupsIds[cluster.slots[slot].join(";")];
                cluster.refreshSlotsCache();
                _this.exec();
              },
              ask: function(_slot, key) {
                const mapped = cluster["natMapper"](key);
                cluster["connectionPool"].findOrCreate(mapped);
                _this.preferKey = (0, util_2.getNodeKey)(mapped);
                _this.exec();
              },
              tryagain: exec,
              clusterDown: exec,
              connectionClosed: exec,
              maxRedirections: () => {
                matched = false;
              },
              defaults: () => {
                matched = false;
              }
            });
            if (matched) {
              return;
            }
          }
        }
        let ignoredCount = 0;
        for (let i = 0; i < this._queue.length - ignoredCount; ++i) {
          if (this._queue[i + ignoredCount].ignore) {
            ignoredCount += 1;
          }
          this._result[i] = this._result[i + ignoredCount];
        }
        this.resolve(this._result.slice(0, this._result.length - ignoredCount));
      }
      sendCommand(command) {
        if (this._transactions > 0) {
          command.inTransaction = true;
        }
        const position = this._queue.length;
        command.pipelineIndex = position;
        command.promise.then((result) => {
          this.fillResult([null, result], position);
        }).catch((error) => {
          this.fillResult([error], position);
        });
        this._queue.push(command);
        return this;
      }
      addBatch(commands) {
        let command, commandName, args;
        for (let i = 0; i < commands.length; ++i) {
          command = commands[i];
          commandName = command[0];
          args = command.slice(1);
          this[commandName].apply(this, args);
        }
        return this;
      }
    };
    exports2.default = Pipeline;
    var multi = Pipeline.prototype.multi;
    Pipeline.prototype.multi = function() {
      this._transactions += 1;
      return multi.apply(this, arguments);
    };
    var execBuffer = Pipeline.prototype.execBuffer;
    Pipeline.prototype.execBuffer = (0, util_1.deprecate)(function() {
      if (this._transactions > 0) {
        this._transactions -= 1;
      }
      return execBuffer.apply(this, arguments);
    }, "Pipeline#execBuffer: Use Pipeline#exec instead");
    Pipeline.prototype.exec = function(callback) {
      if (this.isCluster && !this.redis.slots.length) {
        if (this.redis.status === "wait")
          this.redis.connect().catch(utils_1.noop);
        if (callback && !this.nodeifiedPromise) {
          this.nodeifiedPromise = true;
          (0, standard_as_callback_1.default)(this.promise, callback);
        }
        this.redis.delayUntilReady((err) => {
          if (err) {
            this.reject(err);
            return;
          }
          this.exec(callback);
        });
        return this.promise;
      }
      if (this._transactions > 0) {
        this._transactions -= 1;
        return execBuffer.apply(this, arguments);
      }
      if (!this.nodeifiedPromise) {
        this.nodeifiedPromise = true;
        (0, standard_as_callback_1.default)(this.promise, callback);
      }
      if (!this._queue.length) {
        this.resolve([]);
      }
      let pipelineSlot;
      if (this.isCluster) {
        const sampleKeys = [];
        for (let i = 0; i < this._queue.length; i++) {
          const keys = this._queue[i].getKeys();
          if (keys.length) {
            sampleKeys.push(keys[0]);
          }
          if (keys.length && calculateSlot.generateMulti(keys) < 0) {
            this.reject(new Error("All the keys in a pipeline command should belong to the same slot"));
            return this.promise;
          }
        }
        if (sampleKeys.length) {
          pipelineSlot = generateMultiWithNodes(this.redis, sampleKeys);
          if (pipelineSlot < 0) {
            this.reject(new Error("All keys in the pipeline should belong to the same slots allocation group"));
            return this.promise;
          }
        } else {
          pipelineSlot = Math.random() * 16384 | 0;
        }
      }
      const _this = this;
      let node;
      const himportIntercepted = (0, HimportCoordinator_1.interceptHimportPipeline)({
        owner: _this.redis,
        commands: _this._queue,
        slot: pipelineSlot,
        preferredNodeKey: _this.preferKey,
        setDestination(connection) {
          node = {
            slot: pipelineSlot,
            redis: connection
          };
        },
        resume: execPipeline,
        reject(error) {
          _this.reject(error);
        }
      });
      if (!himportIntercepted) {
        execPipeline();
      }
      return this.promise;
      function execPipeline() {
        let writePending = _this.replyPending = _this._queue.length;
        if (_this.isCluster && !node) {
          node = {
            slot: pipelineSlot,
            redis: _this.redis.connectionPool.nodes.all[_this.preferKey]
          };
        }
        let data = "";
        let buffers;
        const stream = {
          isPipeline: true,
          containsMulti: _this._queue.some((command) => command.name === "multi"),
          destination: _this.isCluster ? node : { redis: _this.redis },
          write(writable) {
            if (typeof writable !== "string") {
              if (!buffers) {
                buffers = [];
              }
              if (data) {
                buffers.push(Buffer.from(data, "utf8"));
                data = "";
              }
              buffers.push(writable);
            } else {
              if (data.length + writable.length >= buffer_1.constants.MAX_STRING_LENGTH) {
                if (!buffers) {
                  buffers = [];
                }
                if (data) {
                  buffers.push(Buffer.from(data, "utf8"));
                  data = "";
                }
              }
              data += writable;
            }
            if (!--writePending) {
              if (buffers) {
                if (data) {
                  buffers.push(Buffer.from(data, "utf8"));
                }
                stream.destination.redis.stream.write(Buffer.concat(buffers));
              } else {
                stream.destination.redis.stream.write(data);
              }
              writePending = _this._queue.length;
              data = "";
              buffers = void 0;
            }
          }
        };
        const resendRedirected = _this.isCluster && _this.redis.options.maxRedirections > 0;
        for (let i = 0; i < _this._queue.length; ++i) {
          const command = _this._queue[i];
          if (resendRedirected && !command.ignore && !command.inTransaction && command.name !== "exec" && (!stream.containsMulti || isReadOnly(command))) {
            resendOnRedirection(_this.redis, command, node);
          }
          _this.redis.sendCommand(command, stream, node);
        }
        return _this.promise;
      }
    };
  }
});

// node_modules/ioredis/built/tracing.js
var require_tracing = __commonJS({
  "node_modules/ioredis/built/tracing.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.traceConnect = exports2.traceBatch = exports2.traceCommand = exports2.sanitizeArgs = void 0;
    var SERIALIZATION_SUBSETS = [
      { regex: /^ECHO/i, args: 0 },
      {
        regex: /^(GETSET|LPUSH|MSET|PFA|PSETEX|PUBLISH|RPUSH|SADD|SET|SPUBLISH|XADD|ZADD)/i,
        args: 1
      },
      { regex: /^(HSET|HMSET|LSET|LINSERT)/i, args: 2 },
      {
        regex: /^(ACL|BIT|B[LRZ]|CLIENT|CLUSTER|CONFIG|COMMAND|DECR|DEL|EVAL|EX|FUNCTION|GEO|GET|HINCR|HMGET|HSCAN|INCR|L[TRLM]|MEMORY|P[EFISTU]|RPOP|S[CDIMORSU]|XACK|X[CDGILPRT]|Z[CDILMPRS])/i,
        args: -1
      }
    ];
    function sanitizeArgs(commandName, args) {
      let allowedArgCount = 0;
      for (const subset of SERIALIZATION_SUBSETS) {
        if (subset.regex.test(commandName)) {
          allowedArgCount = subset.args;
          break;
        }
      }
      if (allowedArgCount === -1) {
        return args.map((a) => String(a));
      }
      const result = [];
      for (let i = 0; i < args.length; i++) {
        if (i < allowedArgCount) {
          result.push(String(args[i]));
        } else {
          result.push("?");
        }
      }
      return result;
    }
    exports2.sanitizeArgs = sanitizeArgs;
    var dc = (() => {
      try {
        return "getBuiltinModule" in process ? process.getBuiltinModule("node:diagnostics_channel") : require("node:diagnostics_channel");
      } catch {
        return void 0;
      }
    })();
    var hasTracingChannel = dc && typeof dc.tracingChannel === "function";
    var commandChannel = hasTracingChannel ? dc.tracingChannel("ioredis:command") : void 0;
    var batchChannel = hasTracingChannel ? dc.tracingChannel("ioredis:batch") : void 0;
    var connectChannel = hasTracingChannel ? dc.tracingChannel("ioredis:connect") : void 0;
    function shouldTrace(channel) {
      return !!channel && channel.hasSubscribers !== false;
    }
    var noop = () => {
    };
    function traceCommand(fn, contextFactory) {
      if (!shouldTrace(commandChannel))
        return fn();
      const traced = commandChannel.tracePromise(fn, contextFactory());
      traced.catch(noop);
      return traced;
    }
    exports2.traceCommand = traceCommand;
    function traceBatch(fn, contextFactory) {
      if (!shouldTrace(batchChannel))
        return fn();
      const traced = batchChannel.tracePromise(fn, contextFactory());
      traced.catch(noop);
      return traced;
    }
    exports2.traceBatch = traceBatch;
    function traceConnect(fn, contextFactory) {
      if (!shouldTrace(connectChannel))
        return fn();
      return connectChannel.tracePromise(fn, contextFactory());
    }
    exports2.traceConnect = traceConnect;
  }
});

// node_modules/ioredis/built/transaction.js
var require_transaction = __commonJS({
  "node_modules/ioredis/built/transaction.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.addTransactionSupport = void 0;
    var utils_1 = require_utils2();
    var standard_as_callback_1 = require_built2();
    var Pipeline_1 = require_Pipeline();
    var tracing_1 = require_tracing();
    function addTransactionSupport(redis2) {
      redis2.pipeline = function(commands) {
        const pipeline = new Pipeline_1.default(this);
        if (Array.isArray(commands)) {
          pipeline.addBatch(commands);
        }
        return pipeline;
      };
      const { multi } = redis2;
      redis2.multi = function(commands, options) {
        if (typeof options === "undefined" && !Array.isArray(commands)) {
          options = commands;
          commands = null;
        }
        if (options && options.pipeline === false) {
          return multi.call(this);
        }
        const pipeline = new Pipeline_1.default(this);
        pipeline.multi();
        if (Array.isArray(commands)) {
          pipeline.addBatch(commands);
        }
        const exec2 = pipeline.exec;
        pipeline.exec = function(callback) {
          if (this.isCluster && !this.redis.slots.length) {
            if (this.redis.status === "wait")
              this.redis.connect().catch(utils_1.noop);
            return (0, standard_as_callback_1.default)(new Promise((resolve, reject) => {
              this.redis.delayUntilReady((err) => {
                if (err) {
                  reject(err);
                  return;
                }
                this.exec(pipeline).then(resolve, reject);
              });
            }), callback);
          }
          if (this._transactions > 0) {
            exec2.call(pipeline);
          }
          if (this.nodeifiedPromise) {
            return exec2.call(pipeline);
          }
          const batchSize = Math.max(pipeline.length - 2, 0);
          const execAndUnwrap = () => exec2.call(pipeline).then(function(result) {
            const execResult = result[result.length - 1];
            if (typeof execResult === "undefined") {
              throw new Error("Pipeline cannot be used to send any commands when the `exec()` has been called on it.");
            }
            if (execResult[0]) {
              execResult[0].previousErrors = [];
              for (let i = 0; i < result.length - 1; ++i) {
                if (result[i][0] && result[i][0] !== execResult[0]) {
                  execResult[0].previousErrors.push(result[i][0]);
                }
              }
              throw execResult[0];
            }
            return (0, utils_1.wrapMultiResult)(execResult[1]);
          });
          const promise = "_buildBatchContext" in this.redis ? (0, tracing_1.traceBatch)(execAndUnwrap, () => this.redis._buildBatchContext(batchSize)) : execAndUnwrap();
          return (0, standard_as_callback_1.default)(promise, callback);
        };
        const { execBuffer } = pipeline;
        pipeline.execBuffer = function(callback) {
          if (this._transactions > 0) {
            execBuffer.call(pipeline);
          }
          return pipeline.exec(callback);
        };
        return pipeline;
      };
      const { exec } = redis2;
      redis2.exec = function(callback) {
        return (0, standard_as_callback_1.default)(exec.call(this).then(function(results) {
          if (Array.isArray(results)) {
            results = (0, utils_1.wrapMultiResult)(results);
          }
          return results;
        }), callback);
      };
    }
    exports2.addTransactionSupport = addTransactionSupport;
  }
});

// node_modules/ioredis/built/utils/applyMixin.js
var require_applyMixin = __commonJS({
  "node_modules/ioredis/built/utils/applyMixin.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    function applyMixin(derivedConstructor, mixinConstructor) {
      Object.getOwnPropertyNames(mixinConstructor.prototype).forEach((name) => {
        Object.defineProperty(derivedConstructor.prototype, name, Object.getOwnPropertyDescriptor(mixinConstructor.prototype, name));
      });
    }
    exports2.default = applyMixin;
  }
});

// node_modules/ioredis/built/cluster/ClusterOptions.js
var require_ClusterOptions = __commonJS({
  "node_modules/ioredis/built/cluster/ClusterOptions.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.DEFAULT_CLUSTER_OPTIONS = void 0;
    var dns_1 = require("dns");
    exports2.DEFAULT_CLUSTER_OPTIONS = {
      clusterRetryStrategy: (times) => Math.min(100 + times * 2, 2e3),
      clusterNodeRetryStrategy: null,
      enableOfflineQueue: true,
      commandTimeoutIncludesOfflineQueue: false,
      enableReadyCheck: true,
      scaleReads: "master",
      subscriberNodeRole: "all",
      maxRedirections: 16,
      retryDelayOnMoved: 0,
      retryDelayOnFailover: 100,
      retryDelayOnClusterDown: 100,
      retryDelayOnTryAgain: 100,
      slotsRefreshTimeout: 1e3,
      useSRVRecords: false,
      resolveSrv: dns_1.resolveSrv,
      dnsLookup: dns_1.lookup,
      enableAutoPipelining: false,
      autoPipeliningIgnoredCommands: [],
      shardedSubscribers: false,
      shardedSubscriberHealthCheckInterval: 1e4
    };
  }
});

// node_modules/ioredis/built/cluster/ClusterSubscriber.js
var require_ClusterSubscriber = __commonJS({
  "node_modules/ioredis/built/cluster/ClusterSubscriber.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var util_1 = require_util();
    var utils_1 = require_utils2();
    var Redis_1 = require_Redis();
    var debug = (0, utils_1.Debug)("cluster:subscriber");
    var ClusterSubscriber = class {
      constructor(connectionPool, emitter, subscriberNodeRole = "all", isSharded = false) {
        this.connectionPool = connectionPool;
        this.emitter = emitter;
        this.subscriberNodeRole = subscriberNodeRole;
        this.isSharded = isSharded;
        this.started = false;
        this.subscriber = null;
        this.slotRange = [];
        this.onSubscriberEnd = () => {
          if (!this.started) {
            debug("subscriber has disconnected, but ClusterSubscriber is not started, so not reconnecting.");
            return;
          }
          debug("subscriber has disconnected, selecting a new one...");
          this.selectSubscriber();
        };
        this.connectionPool.on("-node", (_, key) => {
          if (!this.started || !this.subscriber) {
            return;
          }
          if ((0, util_1.getNodeKey)(this.subscriber.options) === key) {
            debug("subscriber has left, selecting a new one...");
            this.selectSubscriber();
          }
        });
        this.connectionPool.on("+node", () => {
          if (!this.started || this.subscriber || this.subscriberNodeRole !== "all") {
            return;
          }
          debug("a new node is discovered and there is no subscriber, selecting a new one...");
          this.selectSubscriber();
        });
      }
      getInstance() {
        return this.subscriber;
      }
      /**
       * Associate this subscriber to a specific slot range.
       *
       * Returns the range or an empty array if the slot range couldn't be associated.
       *
       * BTW: This is more for debugging and testing purposes.
       *
       * @param range
       */
      associateSlotRange(range) {
        if (this.isSharded) {
          this.slotRange = range;
        }
        return this.slotRange;
      }
      start() {
        this.started = true;
        this.selectSubscriber();
        debug("started");
      }
      stop() {
        this.started = false;
        if (this.subscriber) {
          this.subscriber.disconnect();
          this.subscriber = null;
        }
      }
      isStarted() {
        return this.started;
      }
      selectSubscriberIfNeeded() {
        if (!this.started || this.subscriber) {
          return;
        }
        this.selectSubscriber();
      }
      selectSubscriber() {
        const lastActiveSubscriber = this.lastActiveSubscriber;
        if (lastActiveSubscriber) {
          lastActiveSubscriber.off("end", this.onSubscriberEnd);
          lastActiveSubscriber.disconnect();
        }
        if (this.subscriber) {
          this.subscriber.off("end", this.onSubscriberEnd);
          this.subscriber.disconnect();
        }
        const sampleNode = (0, utils_1.sample)(this.connectionPool.getNodes(this.subscriberNodeRole));
        if (!sampleNode) {
          debug("selecting subscriber failed since there is no node discovered in the cluster yet");
          this.subscriber = null;
          return;
        }
        const { options } = sampleNode;
        debug("selected a subscriber %s:%s", options.host, options.port);
        let connectionPrefix = "subscriber";
        if (this.isSharded)
          connectionPrefix = "ssubscriber";
        this.subscriber = new Redis_1.default({
          port: options.port,
          host: options.host,
          username: options.username,
          password: options.password,
          connectTimeout: options.connectTimeout,
          socketTimeout: options.socketTimeout,
          keepAlive: options.keepAlive,
          noDelay: options.noDelay,
          family: options.family,
          enableReadyCheck: true,
          connectionName: (0, util_1.getConnectionName)(connectionPrefix, options.connectionName),
          lazyConnect: true,
          tls: options.tls,
          protocol: options.protocol,
          replyMapping: options.replyMapping,
          // Don't try to reconnect the subscriber connection. If the connection fails
          // we will get an end event (handled below), at which point we'll pick a new
          // node from the pool and try to connect to that as the subscriber connection.
          retryStrategy: null,
          // Maintenance notifications are currently only supported on standalone
          // clients.
          maintNotifications: "disabled"
        });
        this.subscriber.on("error", utils_1.noop);
        this.subscriber.on("moved", () => {
          this.emitter.emit("forceRefresh");
        });
        this.subscriber.once("end", this.onSubscriberEnd);
        const previousChannels = { subscribe: [], psubscribe: [], ssubscribe: [] };
        if (lastActiveSubscriber) {
          const condition = lastActiveSubscriber.condition || lastActiveSubscriber.prevCondition;
          if (condition && condition.subscriber) {
            previousChannels.subscribe = condition.subscriber.channels("subscribe");
            previousChannels.psubscribe = condition.subscriber.channels("psubscribe");
            previousChannels.ssubscribe = condition.subscriber.channels("ssubscribe");
          }
        }
        if (previousChannels.subscribe.length || previousChannels.psubscribe.length || previousChannels.ssubscribe.length) {
          let pending = 0;
          for (const type of ["subscribe", "psubscribe", "ssubscribe"]) {
            const channels = previousChannels[type];
            if (channels.length == 0) {
              continue;
            }
            debug("%s %d channels", type, channels.length);
            if (type === "ssubscribe") {
              for (const channel of channels) {
                pending += 1;
                this.subscriber[type](channel).then(() => {
                  if (!--pending) {
                    this.lastActiveSubscriber = this.subscriber;
                  }
                }).catch(() => {
                  debug("failed to ssubscribe to channel: %s", channel);
                });
              }
            } else {
              pending += 1;
              this.subscriber[type](channels).then(() => {
                if (!--pending) {
                  this.lastActiveSubscriber = this.subscriber;
                }
              }).catch(() => {
                debug("failed to %s %d channels", type, channels.length);
              });
            }
          }
        } else {
          this.lastActiveSubscriber = this.subscriber;
        }
        for (const event of [
          "message",
          "messageBuffer"
        ]) {
          this.subscriber.on(event, (arg1, arg2) => {
            this.emitter.emit(event, arg1, arg2);
          });
        }
        for (const event of ["pmessage", "pmessageBuffer"]) {
          this.subscriber.on(event, (arg1, arg2, arg3) => {
            this.emitter.emit(event, arg1, arg2, arg3);
          });
        }
        if (this.isSharded == true) {
          for (const event of [
            "smessage",
            "smessageBuffer"
          ]) {
            this.subscriber.on(event, (arg1, arg2) => {
              this.emitter.emit(event, arg1, arg2);
            });
          }
        }
      }
    };
    exports2.default = ClusterSubscriber;
  }
});

// node_modules/ioredis/built/cluster/ConnectionPool.js
var require_ConnectionPool = __commonJS({
  "node_modules/ioredis/built/cluster/ConnectionPool.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var events_1 = require("events");
    var utils_1 = require_utils2();
    var util_1 = require_util();
    var Redis_1 = require_Redis();
    var debug = (0, utils_1.Debug)("cluster:connectionPool");
    var ConnectionPool = class extends events_1.EventEmitter {
      constructor(redisOptions, clusterNodeRetryStrategy = null, hooks = {}) {
        super();
        this.redisOptions = redisOptions;
        this.clusterNodeRetryStrategy = clusterNodeRetryStrategy;
        this.hooks = hooks;
        this.nodes = {
          all: {},
          master: {},
          slave: {}
        };
        this.specifiedOptions = {};
        this.drained = true;
      }
      getNodes(role = "all") {
        const nodes = this.nodes[role];
        return Object.keys(nodes).map((key) => nodes[key]);
      }
      getInstanceByKey(key) {
        return this.nodes.all[key];
      }
      getSampleInstance(role) {
        const keys = Object.keys(this.nodes[role]);
        const sampleKey = (0, utils_1.sample)(keys);
        return this.nodes[role][sampleKey];
      }
      /**
       * Add a master node to the pool
       * @param node
       */
      addMasterNode(node) {
        const key = (0, util_1.getNodeKey)(node.options);
        const redis2 = this.createRedisFromOptions(node, node.options.readOnly);
        if (!node.options.readOnly) {
          this.nodes.all[key] = redis2;
          this.nodes.master[key] = redis2;
          this.drained = false;
          return true;
        }
        return false;
      }
      /**
       * Creates a Redis connection instance from the node options
       * @param node
       * @param readOnly
       */
      createRedisFromOptions(node, readOnly) {
        const redis2 = new Redis_1.default((0, utils_1.defaults)({
          // By default, never try to reconnect when a node is lost,
          // instead, waiting for a `MOVED` error and fetching slots again.
          // When `clusterNodeRetryStrategy` is set, use it to allow
          // reconnection (e.g. for replica nodes that restart without
          // any slot changes).
          retryStrategy: typeof this.clusterNodeRetryStrategy === "function" ? this.clusterNodeRetryStrategy : null,
          // Offline queue should be enabled so that
          // we don't need to wait for the `ready` event
          // before sending commands to the node.
          enableOfflineQueue: true,
          readOnly,
          // Maintenance notifications are currently only supported on
          // standalone clients.
          maintNotifications: "disabled"
        }, node, this.redisOptions, { lazyConnect: true }));
        this.hooks.onCreate?.(redis2, readOnly);
        return redis2;
      }
      /**
       * Find or create a connection to the node
       */
      findOrCreate(node, readOnly = false) {
        const key = (0, util_1.getNodeKey)(node);
        readOnly = Boolean(readOnly);
        if (this.specifiedOptions[key]) {
          Object.assign(node, this.specifiedOptions[key]);
        } else {
          this.specifiedOptions[key] = node;
        }
        let redis2;
        if (this.nodes.all[key]) {
          redis2 = this.nodes.all[key];
          if (redis2.options.readOnly !== readOnly) {
            redis2.options.readOnly = readOnly;
            debug("Change role of %s to %s", key, readOnly ? "slave" : "master");
            redis2[readOnly ? "readonly" : "readwrite"]().catch(utils_1.noop);
            if (readOnly) {
              delete this.nodes.master[key];
              this.nodes.slave[key] = redis2;
            } else {
              delete this.nodes.slave[key];
              this.nodes.master[key] = redis2;
            }
            this.hooks.onRoleChange?.(redis2, key, readOnly);
          }
        } else {
          debug("Connecting to %s as %s", key, readOnly ? "slave" : "master");
          redis2 = this.createRedisFromOptions(node, readOnly);
          this.nodes.all[key] = redis2;
          this.nodes[readOnly ? "slave" : "master"][key] = redis2;
          this.drained = false;
          redis2.once("end", () => {
            if (this.nodes.all[key] && this.nodes.all[key] !== redis2) {
              return;
            }
            this.removeNode(key);
            this.emit("-node", redis2, key);
            if (!this.drained && !Object.keys(this.nodes.all).length) {
              this.drained = true;
              this.emit("drain");
            }
          });
          this.emit("+node", redis2, key);
          redis2.on("error", (error) => {
            this.emit("nodeError", error, key);
          });
        }
        return redis2;
      }
      /**
       * Replace the connection to the node with a fresh one. Used when the
       * existing connection is known to be stale, e.g. after a MOVED redirect
       * that points back at the node it came from.
       */
      recreate(node, readOnly = false) {
        const key = (0, util_1.getNodeKey)(node);
        const existing = this.nodes.all[key];
        if (existing) {
          debug("Recreating connection to %s", key);
          this.removeNode(key);
          existing.disconnect();
        }
        const redis2 = this.findOrCreate(node, readOnly);
        if (existing) {
          this.emit("-node", existing, key);
        }
        return redis2;
      }
      /**
       * Reset the pool with a set of nodes.
       * The old node will be removed.
       */
      reset(nodes) {
        debug("Reset with %O", nodes);
        const newNodes = {};
        nodes.forEach((node) => {
          const key = (0, util_1.getNodeKey)(node);
          if (!(node.readOnly && newNodes[key])) {
            newNodes[key] = node;
          }
        });
        Object.keys(this.nodes.all).forEach((key) => {
          if (!newNodes[key]) {
            debug("Disconnect %s because the node does not hold any slot", key);
            this.nodes.all[key].disconnect();
            this.removeNode(key);
          }
        });
        Object.keys(newNodes).forEach((key) => {
          const node = newNodes[key];
          this.findOrCreate(node, node.readOnly);
        });
      }
      /**
       * Remove a node from the pool.
       */
      removeNode(key) {
        const { nodes } = this;
        if (nodes.all[key]) {
          debug("Remove %s from the pool", key);
          this.hooks.onRemove?.(nodes.all[key]);
          delete nodes.all[key];
        }
        delete nodes.master[key];
        delete nodes.slave[key];
      }
    };
    exports2.default = ConnectionPool;
  }
});

// node_modules/denque/index.js
var require_denque = __commonJS({
  "node_modules/denque/index.js"(exports2, module2) {
    "use strict";
    function Denque(array, options) {
      var options = options || {};
      this._capacity = options.capacity;
      this._head = 0;
      this._tail = 0;
      if (Array.isArray(array)) {
        this._fromArray(array);
      } else {
        this._capacityMask = 3;
        this._list = new Array(4);
      }
    }
    Denque.prototype.peekAt = function peekAt(index) {
      var i = index;
      if (i !== (i | 0)) {
        return void 0;
      }
      var len = this.size();
      if (i >= len || i < -len) return void 0;
      if (i < 0) i += len;
      i = this._head + i & this._capacityMask;
      return this._list[i];
    };
    Denque.prototype.get = function get(i) {
      return this.peekAt(i);
    };
    Denque.prototype.peek = function peek() {
      if (this._head === this._tail) return void 0;
      return this._list[this._head];
    };
    Denque.prototype.peekFront = function peekFront() {
      return this.peek();
    };
    Denque.prototype.peekBack = function peekBack() {
      return this.peekAt(-1);
    };
    Object.defineProperty(Denque.prototype, "length", {
      get: function length() {
        return this.size();
      }
    });
    Denque.prototype.size = function size() {
      if (this._head === this._tail) return 0;
      if (this._head < this._tail) return this._tail - this._head;
      else return this._capacityMask + 1 - (this._head - this._tail);
    };
    Denque.prototype.unshift = function unshift(item) {
      if (arguments.length === 0) return this.size();
      var len = this._list.length;
      this._head = this._head - 1 + len & this._capacityMask;
      this._list[this._head] = item;
      if (this._tail === this._head) this._growArray();
      if (this._capacity && this.size() > this._capacity) this.pop();
      if (this._head < this._tail) return this._tail - this._head;
      else return this._capacityMask + 1 - (this._head - this._tail);
    };
    Denque.prototype.shift = function shift() {
      var head = this._head;
      if (head === this._tail) return void 0;
      var item = this._list[head];
      this._list[head] = void 0;
      this._head = head + 1 & this._capacityMask;
      if (head < 2 && this._tail > 1e4 && this._tail <= this._list.length >>> 2) this._shrinkArray();
      return item;
    };
    Denque.prototype.push = function push(item) {
      if (arguments.length === 0) return this.size();
      var tail = this._tail;
      this._list[tail] = item;
      this._tail = tail + 1 & this._capacityMask;
      if (this._tail === this._head) {
        this._growArray();
      }
      if (this._capacity && this.size() > this._capacity) {
        this.shift();
      }
      if (this._head < this._tail) return this._tail - this._head;
      else return this._capacityMask + 1 - (this._head - this._tail);
    };
    Denque.prototype.pop = function pop() {
      var tail = this._tail;
      if (tail === this._head) return void 0;
      var len = this._list.length;
      this._tail = tail - 1 + len & this._capacityMask;
      var item = this._list[this._tail];
      this._list[this._tail] = void 0;
      if (this._head < 2 && tail > 1e4 && tail <= len >>> 2) this._shrinkArray();
      return item;
    };
    Denque.prototype.removeOne = function removeOne(index) {
      var i = index;
      if (i !== (i | 0)) {
        return void 0;
      }
      if (this._head === this._tail) return void 0;
      var size = this.size();
      var len = this._list.length;
      if (i >= size || i < -size) return void 0;
      if (i < 0) i += size;
      i = this._head + i & this._capacityMask;
      var item = this._list[i];
      var k;
      if (index < size / 2) {
        for (k = index; k > 0; k--) {
          this._list[i] = this._list[i = i - 1 + len & this._capacityMask];
        }
        this._list[i] = void 0;
        this._head = this._head + 1 + len & this._capacityMask;
      } else {
        for (k = size - 1 - index; k > 0; k--) {
          this._list[i] = this._list[i = i + 1 + len & this._capacityMask];
        }
        this._list[i] = void 0;
        this._tail = this._tail - 1 + len & this._capacityMask;
      }
      return item;
    };
    Denque.prototype.remove = function remove(index, count) {
      var i = index;
      var removed;
      var del_count = count;
      if (i !== (i | 0)) {
        return void 0;
      }
      if (this._head === this._tail) return void 0;
      var size = this.size();
      var len = this._list.length;
      if (i >= size || i < -size || count < 1) return void 0;
      if (i < 0) i += size;
      if (count === 1 || !count) {
        removed = new Array(1);
        removed[0] = this.removeOne(i);
        return removed;
      }
      if (i === 0 && i + count >= size) {
        removed = this.toArray();
        this.clear();
        return removed;
      }
      if (i + count > size) count = size - i;
      var k;
      removed = new Array(count);
      for (k = 0; k < count; k++) {
        removed[k] = this._list[this._head + i + k & this._capacityMask];
      }
      i = this._head + i & this._capacityMask;
      if (index + count === size) {
        this._tail = this._tail - count + len & this._capacityMask;
        for (k = count; k > 0; k--) {
          this._list[i = i + 1 + len & this._capacityMask] = void 0;
        }
        return removed;
      }
      if (index === 0) {
        this._head = this._head + count + len & this._capacityMask;
        for (k = count - 1; k > 0; k--) {
          this._list[i = i + 1 + len & this._capacityMask] = void 0;
        }
        return removed;
      }
      if (i < size / 2) {
        this._head = this._head + index + count + len & this._capacityMask;
        for (k = index; k > 0; k--) {
          this.unshift(this._list[i = i - 1 + len & this._capacityMask]);
        }
        i = this._head - 1 + len & this._capacityMask;
        while (del_count > 0) {
          this._list[i = i - 1 + len & this._capacityMask] = void 0;
          del_count--;
        }
        if (index < 0) this._tail = i;
      } else {
        this._tail = i;
        i = i + count + len & this._capacityMask;
        for (k = size - (count + index); k > 0; k--) {
          this.push(this._list[i++]);
        }
        i = this._tail;
        while (del_count > 0) {
          this._list[i = i + 1 + len & this._capacityMask] = void 0;
          del_count--;
        }
      }
      if (this._head < 2 && this._tail > 1e4 && this._tail <= len >>> 2) this._shrinkArray();
      return removed;
    };
    Denque.prototype.splice = function splice(index, count) {
      var i = index;
      if (i !== (i | 0)) {
        return void 0;
      }
      var size = this.size();
      if (i < 0) i += size;
      if (i > size) return void 0;
      if (arguments.length > 2) {
        var k;
        var temp;
        var removed;
        var arg_len = arguments.length;
        var len = this._list.length;
        var arguments_index = 2;
        if (!size || i < size / 2) {
          temp = new Array(i);
          for (k = 0; k < i; k++) {
            temp[k] = this._list[this._head + k & this._capacityMask];
          }
          if (count === 0) {
            removed = [];
            if (i > 0) {
              this._head = this._head + i + len & this._capacityMask;
            }
          } else {
            removed = this.remove(i, count);
            this._head = this._head + i + len & this._capacityMask;
          }
          while (arg_len > arguments_index) {
            this.unshift(arguments[--arg_len]);
          }
          for (k = i; k > 0; k--) {
            this.unshift(temp[k - 1]);
          }
        } else {
          temp = new Array(size - (i + count));
          var leng = temp.length;
          for (k = 0; k < leng; k++) {
            temp[k] = this._list[this._head + i + count + k & this._capacityMask];
          }
          if (count === 0) {
            removed = [];
            if (i != size) {
              this._tail = this._head + i + len & this._capacityMask;
            }
          } else {
            removed = this.remove(i, count);
            this._tail = this._tail - leng + len & this._capacityMask;
          }
          while (arguments_index < arg_len) {
            this.push(arguments[arguments_index++]);
          }
          for (k = 0; k < leng; k++) {
            this.push(temp[k]);
          }
        }
        return removed;
      } else {
        return this.remove(i, count);
      }
    };
    Denque.prototype.clear = function clear() {
      this._list = new Array(this._list.length);
      this._head = 0;
      this._tail = 0;
    };
    Denque.prototype.isEmpty = function isEmpty() {
      return this._head === this._tail;
    };
    Denque.prototype.toArray = function toArray() {
      return this._copyArray(false);
    };
    Denque.prototype._fromArray = function _fromArray(array) {
      var length = array.length;
      var capacity = this._nextPowerOf2(length);
      this._list = new Array(capacity);
      this._capacityMask = capacity - 1;
      this._tail = length;
      for (var i = 0; i < length; i++) this._list[i] = array[i];
    };
    Denque.prototype._copyArray = function _copyArray(fullCopy, size) {
      var src = this._list;
      var capacity = src.length;
      var length = this.length;
      size = size | length;
      if (size == length && this._head < this._tail) {
        return this._list.slice(this._head, this._tail);
      }
      var dest = new Array(size);
      var k = 0;
      var i;
      if (fullCopy || this._head > this._tail) {
        for (i = this._head; i < capacity; i++) dest[k++] = src[i];
        for (i = 0; i < this._tail; i++) dest[k++] = src[i];
      } else {
        for (i = this._head; i < this._tail; i++) dest[k++] = src[i];
      }
      return dest;
    };
    Denque.prototype._growArray = function _growArray() {
      if (this._head != 0) {
        var newList = this._copyArray(true, this._list.length << 1);
        this._tail = this._list.length;
        this._head = 0;
        this._list = newList;
      } else {
        this._tail = this._list.length;
        this._list.length <<= 1;
      }
      this._capacityMask = this._capacityMask << 1 | 1;
    };
    Denque.prototype._shrinkArray = function _shrinkArray() {
      this._list.length >>>= 1;
      this._capacityMask >>>= 1;
    };
    Denque.prototype._nextPowerOf2 = function _nextPowerOf2(num) {
      var log2 = Math.log(num) / Math.log(2);
      var nextPow2 = 1 << log2 + 1;
      return Math.max(nextPow2, 4);
    };
    module2.exports = Denque;
  }
});

// node_modules/ioredis/built/cluster/DelayQueue.js
var require_DelayQueue = __commonJS({
  "node_modules/ioredis/built/cluster/DelayQueue.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var utils_1 = require_utils2();
    var Deque = require_denque();
    var debug = (0, utils_1.Debug)("delayqueue");
    var DelayQueue = class {
      constructor() {
        this.queues = {};
        this.timeouts = {};
      }
      /**
       * Add a new item to the queue
       *
       * @param bucket bucket name
       * @param item function that will run later
       * @param options
       */
      push(bucket, item, options) {
        const callback = options.callback || process.nextTick;
        if (!this.queues[bucket]) {
          this.queues[bucket] = new Deque();
        }
        const queue = this.queues[bucket];
        queue.push(item);
        if (!this.timeouts[bucket]) {
          this.timeouts[bucket] = setTimeout(() => {
            callback(() => {
              this.timeouts[bucket] = null;
              this.execute(bucket);
            });
          }, options.timeout);
        }
      }
      execute(bucket) {
        const queue = this.queues[bucket];
        if (!queue) {
          return;
        }
        const { length } = queue;
        if (!length) {
          return;
        }
        debug("send %d commands in %s queue", length, bucket);
        this.queues[bucket] = null;
        while (queue.length > 0) {
          queue.shift()();
        }
      }
    };
    exports2.default = DelayQueue;
  }
});

// node_modules/ioredis/built/cluster/ShardedSubscriberHealthCheck.js
var require_ShardedSubscriberHealthCheck = __commonJS({
  "node_modules/ioredis/built/cluster/ShardedSubscriberHealthCheck.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var redis_errors_1 = require_redis_errors();
    var Command_1 = require_Command();
    var utils_1 = require_utils2();
    var debug = (0, utils_1.Debug)("cluster:subscriberGroup:shardedSubscriber:healthCheck");
    var FIRST_PING_JITTER_MIN_MS = 50;
    var FIRST_PING_JITTER_MAX_MS = 200;
    var ShardedSubscriberHealthCheck = class {
      constructor(instance, intervalMs, nodeKey) {
        this.instance = instance;
        this.intervalMs = intervalMs;
        this.nodeKey = nodeKey;
        this.ready = false;
        this.stop = () => {
          clearTimeout(this.timer);
          this.timer = void 0;
          this.ready = false;
          this.pendingPing = void 0;
        };
        this.arm = () => {
          this.stop();
          this.timer = setTimeout(this.onFire, this.intervalMs);
        };
        this.onReady = () => {
          this.ready = true;
          if (!this.timer) {
            return;
          }
          clearTimeout(this.timer);
          const jitterMs = FIRST_PING_JITTER_MIN_MS + Math.floor(Math.random() * (FIRST_PING_JITTER_MAX_MS - FIRST_PING_JITTER_MIN_MS));
          this.timer = setTimeout(this.onFire, this.intervalMs + jitterMs);
        };
        this.onFire = () => {
          if (!this.ready || this.pendingPing) {
            const what = this.ready ? "PING" : "handshake";
            this.stop();
            debug("%s left %s unanswered for %dms, disconnecting", this.nodeKey, what, this.intervalMs);
            this.instance.disconnect();
            return;
          }
          const ping = new Command_1.default("PING");
          this.pendingPing = ping;
          const answered = () => {
            if (this.pendingPing === ping) {
              this.pendingPing = void 0;
            }
          };
          ping.promise.then(answered, (err) => {
            if (err instanceof redis_errors_1.ReplyError) {
              answered();
            }
          });
          this.instance.sendCommand(ping);
          ping.extendTimeout(this.intervalMs);
          this.timer = setTimeout(this.onFire, this.intervalMs);
        };
        instance.on("connect", this.arm);
        instance.on("ready", this.onReady);
        instance.on("close", this.stop);
      }
    };
    exports2.default = ShardedSubscriberHealthCheck;
  }
});

// node_modules/ioredis/built/cluster/ShardedSubscriber.js
var require_ShardedSubscriber = __commonJS({
  "node_modules/ioredis/built/cluster/ShardedSubscriber.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var util_1 = require_util();
    var utils_1 = require_utils2();
    var Redis_1 = require_Redis();
    var ShardedSubscriberHealthCheck_1 = require_ShardedSubscriberHealthCheck();
    var debug = (0, utils_1.Debug)("cluster:subscriberGroup:shardedSubscriber");
    var SubscriberStatus = {
      IDLE: "idle",
      STARTING: "starting",
      CONNECTED: "connected",
      STOPPING: "stopping",
      ENDED: "ended"
    };
    var ALLOWED_STATUS_UPDATES = {
      [SubscriberStatus.IDLE]: [
        SubscriberStatus.STARTING,
        SubscriberStatus.STOPPING,
        SubscriberStatus.ENDED
      ],
      [SubscriberStatus.STARTING]: [
        SubscriberStatus.CONNECTED,
        SubscriberStatus.STOPPING,
        SubscriberStatus.ENDED
      ],
      [SubscriberStatus.CONNECTED]: [
        SubscriberStatus.STOPPING,
        SubscriberStatus.ENDED
      ],
      [SubscriberStatus.STOPPING]: [SubscriberStatus.ENDED],
      [SubscriberStatus.ENDED]: []
    };
    var ShardedSubscriber = class {
      constructor(emitter, options, redisOptions, healthCheckInterval) {
        this.emitter = emitter;
        this.status = SubscriberStatus.IDLE;
        this.instance = null;
        this.connectPromise = null;
        this.finishStart = null;
        this.messageListeners = /* @__PURE__ */ new Map();
        this.onEnd = () => {
          const wasConnected = this.status === SubscriberStatus.CONNECTED;
          this.updateStatus(SubscriberStatus.ENDED);
          this.emitter.emit("-node", this.instance, this.nodeKey);
          if (wasConnected) {
            this.emitter.emit("subscriberLost", this.nodeKey);
          }
        };
        this.onError = (error) => {
          this.emitter.emit("nodeError", error, this.nodeKey);
        };
        this.onMoved = () => {
          this.emitter.emit("moved");
        };
        this.instance = new Redis_1.default((0, utils_1.defaults)({
          enableReadyCheck: false,
          enableOfflineQueue: true,
          connectionName: (0, util_1.getConnectionName)("ssubscriber", options.connectionName),
          /**
           * Disable auto reconnection for subscribers.
           * The ClusterSubscriberGroup will handle the reconnection.
           */
          retryStrategy: null,
          lazyConnect: true,
          // Maintenance notifications are currently only supported on
          // standalone clients.
          maintNotifications: "disabled",
          // The Cluster applies `keyPrefix` before a command gets here, and
          // the channels to restore after a reconnect are tracked with it, so
          // this connection must not prefix them again.
          keyPrefix: ""
        }, options, redisOptions));
        this.lazyConnect = redisOptions?.lazyConnect ?? true;
        this.nodeKey = (0, util_1.getNodeKey)(options);
        this.instance.on("end", this.onEnd);
        this.instance.on("error", this.onError);
        this.instance.on("moved", this.onMoved);
        for (const event of ["smessage", "smessageBuffer"]) {
          const listener = (...args) => {
            this.emitter.emit(event, ...args);
          };
          this.messageListeners.set(event, listener);
          this.instance.on(event, listener);
        }
        this.healthCheck = healthCheckInterval ? new ShardedSubscriberHealthCheck_1.default(this.instance, healthCheckInterval, this.nodeKey) : null;
      }
      async start() {
        if (this.connectPromise) {
          return this.connectPromise;
        }
        if (this.status === SubscriberStatus.STARTING || this.status === SubscriberStatus.CONNECTED) {
          return;
        }
        if (this.status === SubscriberStatus.ENDED || !this.instance) {
          throw new Error(`Sharded subscriber ${this.nodeKey} cannot be restarted once ended.`);
        }
        this.updateStatus(SubscriberStatus.STARTING);
        const stopped = new Promise((resolve) => {
          this.finishStart = resolve;
        });
        this.connectPromise = Promise.race([this.instance.connect(), stopped]);
        try {
          await this.connectPromise;
          this.updateStatus(SubscriberStatus.CONNECTED);
        } catch (err) {
          this.updateStatus(SubscriberStatus.ENDED);
          throw err;
        } finally {
          this.finishStart = null;
          this.connectPromise = null;
        }
      }
      stop() {
        this.healthCheck?.stop();
        this.updateStatus(SubscriberStatus.STOPPING);
        if (this.finishStart) {
          this.finishStart();
        }
        if (this.instance) {
          this.instance.disconnect();
          this.instance.removeAllListeners();
          this.messageListeners.clear();
          this.instance = null;
        }
        this.updateStatus(SubscriberStatus.ENDED);
        debug("stopped %s", this.nodeKey);
      }
      isStarted() {
        return [
          SubscriberStatus.CONNECTED,
          SubscriberStatus.STARTING
        ].includes(this.status);
      }
      get subscriberStatus() {
        return this.status;
      }
      isHealthy() {
        return (this.status === SubscriberStatus.IDLE || this.status === SubscriberStatus.CONNECTED || this.status === SubscriberStatus.STARTING) && this.instance !== null;
      }
      getInstance() {
        return this.instance;
      }
      getNodeKey() {
        return this.nodeKey;
      }
      isLazyConnect() {
        return this.lazyConnect;
      }
      updateStatus(nextStatus) {
        if (this.status === nextStatus) {
          return;
        }
        if (!ALLOWED_STATUS_UPDATES[this.status].includes(nextStatus)) {
          debug("Invalid status transition for %s: %s -> %s", this.nodeKey, this.status, nextStatus);
          return;
        }
        this.status = nextStatus;
      }
    };
    exports2.default = ShardedSubscriber;
  }
});

// node_modules/ioredis/built/cluster/ClusterSubscriberGroup.js
var require_ClusterSubscriberGroup = __commonJS({
  "node_modules/ioredis/built/cluster/ClusterSubscriberGroup.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var redis_errors_1 = require_redis_errors();
    var utils_1 = require_utils2();
    var util_1 = require_util();
    var calculateSlot = require_calculateSlot();
    var ShardedSubscriber_1 = require_ShardedSubscriber();
    var debug = (0, utils_1.Debug)("cluster:subscriberGroup");
    var TRANSIENT_REPLY_ERROR = /^(MOVED|ASK|TRYAGAIN|CLUSTERDOWN|LOADING) /;
    var ClusterSubscriberGroup = class _ClusterSubscriberGroup {
      static {
        this.MAX_RETRY_ATTEMPTS = 10;
      }
      static {
        this.MAX_BACKOFF_MS = 2e3;
      }
      static {
        this.BASE_BACKOFF_MS = 100;
      }
      /**
       * Register callbacks
       *
       * @param cluster
       */
      constructor(subscriberGroupEmitter, options) {
        this.subscriberGroupEmitter = subscriberGroupEmitter;
        this.options = options;
        this.shardedSubscribers = /* @__PURE__ */ new Map();
        this.clusterSlots = [];
        this.subscriberToSlotsIndex = /* @__PURE__ */ new Map();
        this.channels = /* @__PURE__ */ new Map();
        this.failedAttemptsByNode = /* @__PURE__ */ new Map();
        this.unsubscribedSlots = /* @__PURE__ */ new Set();
        this.resubscribeAttempts = 0;
        this.resubscribeRetryTimer = null;
        this.isResubscribeRetryDue = false;
        this.subscribersAwaitingReady = /* @__PURE__ */ new WeakSet();
        this.isResetting = false;
        this.pendingReset = null;
        this.handleSubscriberConnectFailed = (error, nodeKey) => {
          const currentAttempts = this.failedAttemptsByNode.get(nodeKey) || 0;
          const failedAttempts = currentAttempts + 1;
          this.failedAttemptsByNode.set(nodeKey, failedAttempts);
          const delay = this.backoffDelay(failedAttempts);
          debug("Failed to connect subscriber for %s. Refreshing slots in %dms", nodeKey, delay);
          this.subscriberGroupEmitter.emit("subscriberConnectFailed", {
            delay,
            error
          });
        };
        this.handleSubscriberConnectSucceeded = (sub) => {
          if (sub.subscriberStatus === "connected") {
            this.failedAttemptsByNode.delete(sub.getNodeKey());
          }
        };
      }
      /**
       * Get the responsible subscriber.
       *
       * @param slot
       */
      getResponsibleSubscriber(slot) {
        const nodeKey = this.clusterSlots[slot][0];
        const sub = this.shardedSubscribers.get(nodeKey);
        if (sub && sub.subscriberStatus === "idle") {
          sub.start().then(() => {
            this.handleSubscriberConnectSucceeded(sub);
          }).catch((err) => {
            this.handleSubscriberConnectFailed(err, sub.getNodeKey());
          });
        }
        return sub;
      }
      /**
       * Adds a channel for which this subscriber group is responsible
       *
       * @param channels
       */
      addChannels(channels) {
        const slot = calculateSlot(channels[0]);
        for (const c of channels) {
          if (calculateSlot(c) !== slot) {
            return -1;
          }
        }
        const currChannels = this.channels.get(slot);
        if (!currChannels) {
          this.channels.set(slot, channels);
        } else {
          this.channels.set(slot, currChannels.concat(channels));
        }
        return Array.from(this.channels.values()).reduce((sum, array) => sum + array.length, 0);
      }
      /**
       * Removes channels for which the subscriber group is responsible by optionally unsubscribing
       * @param channels
       */
      removeChannels(channels) {
        const slot = calculateSlot(channels[0]);
        for (const c of channels) {
          if (calculateSlot(c) !== slot) {
            return -1;
          }
        }
        const slotChannels = this.channels.get(slot);
        if (slotChannels) {
          const updatedChannels = slotChannels.filter((c) => !channels.some((channel) => typeof c === "string" && typeof channel === "string" ? c === channel : Buffer.from(c).equals(Buffer.from(channel))));
          this.channels.set(slot, updatedChannels);
          if (updatedChannels.length === 0) {
            this.markSlotResubscribed(slot);
          }
        }
        return Array.from(this.channels.values()).reduce((sum, array) => sum + array.length, 0);
      }
      /**
       * Unsubscribe every sharded subscriber from all of its shard channels.
       *
       * A zero-argument `SUNSUBSCRIBE` carries no channel to compute a target slot
       * from, so it can't be routed to a single subscriber. Redis unsubscribes the
       * connection from all of its shard channels in that case; we mirror that by
       * fanning the command out to every subscriber that currently holds channels.
       *
       * @returns the number of remaining shard subscriptions (always 0)
       */
      async sunsubscribeAll() {
        const pending = [];
        for (const [nodeKey, subscriber] of this.shardedSubscribers) {
          if (!this.hasSubscribedChannels(nodeKey)) {
            continue;
          }
          const redis2 = subscriber.getInstance();
          if (!redis2) {
            continue;
          }
          const result = redis2.sunsubscribe();
          if (redis2.status === "ready") {
            pending.push({ nodeKey, result });
          } else {
            result.catch(() => {
            });
          }
        }
        const settled = await Promise.allSettled(pending.map((p) => p.result));
        const failed = pending.filter((_, i) => settled[i].status === "rejected");
        if (failed.length > 0) {
          throw new Error(`SUNSUBSCRIBE failed on ${failed.map((p) => p.nodeKey).join(", ")}`);
        }
        this.channels.clear();
        this.clearResubscribeRetry();
        return 0;
      }
      /**
       * Disconnect all subscribers and clear some of the internal state.
       */
      stop() {
        for (const s of this.shardedSubscribers.values()) {
          s.stop();
        }
        this.pendingReset = null;
        this.clearResubscribeRetry();
        this.shardedSubscribers.clear();
        this.subscriberToSlotsIndex.clear();
      }
      /**
       * Start all not yet started subscribers
       */
      start() {
        const startPromises = [];
        for (const s of this.shardedSubscribers.values()) {
          if (this.shouldStartSubscriber(s)) {
            startPromises.push(s.start().then(() => {
              this.handleSubscriberConnectSucceeded(s);
            }).catch((err) => {
              this.handleSubscriberConnectFailed(err, s.getNodeKey());
            }));
            this.subscriberGroupEmitter.emit("+subscriber");
          }
        }
        return Promise.all(startPromises);
      }
      /**
       * Resets the subscriber group by disconnecting all subscribers that are no longer needed and connecting new ones.
       */
      async reset(clusterSlots, clusterNodes) {
        if (this.isResetting) {
          this.pendingReset = { slots: clusterSlots, nodes: clusterNodes };
          return;
        }
        this.isResetting = true;
        try {
          const hasTopologyChanged = this._refreshSlots(clusterSlots);
          const hasFailedSubscribers = this.hasUnhealthySubscribers();
          const isResubscribeRetryDue = this.isResubscribeRetryDue;
          this.isResubscribeRetryDue = false;
          if (!hasTopologyChanged && !hasFailedSubscribers && !isResubscribeRetryDue) {
            debug("No topology change detected or failed subscribers. Skipping reset.");
            return;
          }
          for (const [nodeKey, shardedSubscriber] of this.shardedSubscribers) {
            if (
              // If the subscriber is still responsible for a slot range and is healthy then keep it
              this.subscriberToSlotsIndex.has(nodeKey) && shardedSubscriber.isHealthy()
            ) {
              debug("Skipping deleting subscriber for %s", nodeKey);
              continue;
            }
            debug("Removing subscriber for %s", nodeKey);
            shardedSubscriber.stop();
            this.shardedSubscribers.delete(nodeKey);
            this.subscriberGroupEmitter.emit("-subscriber");
          }
          const startPromises = [];
          for (const [nodeKey, _] of this.subscriberToSlotsIndex) {
            const existingSubscriber = this.shardedSubscribers.get(nodeKey);
            if (existingSubscriber && existingSubscriber.isHealthy()) {
              debug("Skipping creating new subscriber for %s", nodeKey);
              if (!existingSubscriber.isStarted() && this.shouldStartSubscriber(existingSubscriber)) {
                startPromises.push(existingSubscriber.start().then(() => {
                  this.handleSubscriberConnectSucceeded(existingSubscriber);
                }).catch((error) => {
                  this.handleSubscriberConnectFailed(error, nodeKey);
                }));
              }
              continue;
            }
            if (existingSubscriber && !existingSubscriber.isHealthy()) {
              debug("Replacing subscriber for %s", nodeKey);
              existingSubscriber.stop();
              this.shardedSubscribers.delete(nodeKey);
              this.subscriberGroupEmitter.emit("-subscriber");
            }
            debug("Creating new subscriber for %s", nodeKey);
            const redis2 = clusterNodes.find((node) => {
              return (0, util_1.getNodeKey)(node.options) === nodeKey;
            });
            if (!redis2) {
              debug("Failed to find node for key %s", nodeKey);
              continue;
            }
            const sub = new ShardedSubscriber_1.default(this.subscriberGroupEmitter, redis2.options, this.options.redisOptions, this.options.shardedSubscriberHealthCheckInterval);
            this.shardedSubscribers.set(nodeKey, sub);
            if (this.shouldStartSubscriber(sub)) {
              startPromises.push(sub.start().then(() => {
                this.handleSubscriberConnectSucceeded(sub);
              }).catch((error) => {
                this.handleSubscriberConnectFailed(error, nodeKey);
              }));
            }
            this.subscriberGroupEmitter.emit("+subscriber");
          }
          await Promise.all(startPromises);
          this._resubscribe();
          this.subscriberGroupEmitter.emit("subscribersReady");
        } finally {
          this.isResetting = false;
          if (this.pendingReset) {
            const { slots, nodes } = this.pendingReset;
            this.pendingReset = null;
            await this.reset(slots, nodes);
          }
        }
      }
      /**
       * Refreshes the subscriber-related slot ranges
       *
       * Returns false if no refresh was needed
       *
       * @param targetSlots
       */
      _refreshSlots(targetSlots) {
        if (this._slotsAreEqual(targetSlots) && this.subscriberToSlotsIndex.size > 0) {
          debug("Nothing to refresh because the new cluster map is equal to the previous one.");
          return false;
        }
        debug("Refreshing the slots of the subscriber group.");
        this.subscriberToSlotsIndex = /* @__PURE__ */ new Map();
        for (let slot = 0; slot < targetSlots.length; slot++) {
          const node = targetSlots[slot][0];
          if (!this.subscriberToSlotsIndex.has(node)) {
            this.subscriberToSlotsIndex.set(node, []);
          }
          this.subscriberToSlotsIndex.get(node).push(Number(slot));
        }
        this.clusterSlots = JSON.parse(JSON.stringify(targetSlots));
        return true;
      }
      /**
       * Resubscribes to the previous channels
       *
       * A subscriber that is still connecting gets a single "ready" listener, no
       * matter how many resets run before it is ready. Its slots and channels are
       * read when it becomes ready, so they reflect the latest state.
       *
       * @private
       */
      _resubscribe() {
        for (const [nodeKey, s] of this.shardedSubscribers) {
          const redis2 = s.getInstance();
          if (!redis2 || redis2.status === "end" || !this.hasSubscribedChannels(nodeKey)) {
            continue;
          }
          if (redis2.status === "ready") {
            this.resubscribeSubscriber(s, nodeKey);
          } else if (!this.subscribersAwaitingReady.has(s)) {
            this.subscribersAwaitingReady.add(s);
            redis2.once("ready", () => {
              this.subscribersAwaitingReady.delete(s);
              this.resubscribeSubscriber(s, nodeKey);
            });
          }
        }
      }
      /**
       * Sends SSUBSCRIBE for every slot of the subscriber that has channels.
       */
      resubscribeSubscriber(s, nodeKey) {
        const redis2 = s.getInstance();
        if (!redis2) {
          return;
        }
        for (const ss of this.subscriberToSlotsIndex.get(nodeKey) ?? []) {
          const channels = this.channels.get(ss);
          if (!channels?.length) {
            continue;
          }
          const isCurrent = () => this.shardedSubscribers.get(nodeKey) === s && this.clusterSlots[ss]?.[0] === nodeKey;
          redis2.ssubscribe(...channels).then(() => {
            if (isCurrent()) {
              this.markSlotResubscribed(ss);
            }
          }, (err) => {
            if (isCurrent()) {
              this.handleResubscribeFailed(err, ss, nodeKey);
            }
          });
        }
      }
      /**
       * Deep equality of the cluster slots objects
       *
       * @param other
       * @private
       */
      _slotsAreEqual(other) {
        if (this.clusterSlots === void 0) {
          return false;
        } else {
          return JSON.stringify(this.clusterSlots) === JSON.stringify(other);
        }
      }
      /**
       * Checks if any subscribers are in an unhealthy state.
       *
       * A subscriber is considered unhealthy if:
       * - It exists but is not started (failed/disconnected)
       * - It's missing entirely for a node that should have one
       *
       * @returns true if any subscribers need to be recreated
       */
      hasUnhealthySubscribers() {
        const hasFailedSubscribers = Array.from(this.shardedSubscribers.values()).some((sub) => !sub.isHealthy());
        const hasMissingSubscribers = Array.from(this.subscriberToSlotsIndex.keys()).some((nodeKey) => !this.shardedSubscribers.has(nodeKey));
        return hasFailedSubscribers || hasMissingSubscribers;
      }
      backoffDelay(failedAttempts) {
        const attempts = Math.min(failedAttempts, _ClusterSubscriberGroup.MAX_RETRY_ATTEMPTS);
        const backoff = Math.min(_ClusterSubscriberGroup.BASE_BACKOFF_MS * 2 ** attempts, _ClusterSubscriberGroup.MAX_BACKOFF_MS);
        const jitter = Math.floor((Math.random() - 0.5) * (backoff * 0.5));
        return Math.max(0, backoff + jitter);
      }
      markSlotResubscribed(slot) {
        this.unsubscribedSlots.delete(slot);
        if (this.unsubscribedSlots.size === 0) {
          this.clearResubscribeRetry();
        }
      }
      clearResubscribeRetry() {
        this.unsubscribedSlots.clear();
        this.resubscribeAttempts = 0;
        this.isResubscribeRetryDue = false;
        if (this.resubscribeRetryTimer) {
          clearTimeout(this.resubscribeRetryTimer);
          this.resubscribeRetryTimer = null;
        }
      }
      /**
       * Handles a failed resubscribe. The slot stays marked until a later
       * resubscribe succeeds, and a slots refresh is requested after a backoff so
       * that reset() runs again. A node can answer MOVED while still listing
       * itself as the slot owner, so the refresh may need several attempts.
       *
       * An error reply that a retry cannot fix (for example NOPERM) means the
       * slot's channels stay unsubscribed, so it is reported to the application
       * instead of being retried.
       *
       * A local error is not retried. A closed connection ends the subscriber,
       * and the reset that follows replaces it and resubscribes its slots. A
       * timed-out SSUBSCRIBE still runs if the node is alive, and if the node is
       * stuck, a resend would only queue behind it. Finding a stuck connection is
       * the job of the health check.
       */
      handleResubscribeFailed(error, slot, nodeKey) {
        debug("Failed to ssubscribe on node %s: %s", nodeKey, error);
        if (!this.channels.get(slot)?.length) {
          return;
        }
        if (!(error instanceof redis_errors_1.ReplyError)) {
          return;
        }
        if (!TRANSIENT_REPLY_ERROR.test(error.message)) {
          this.subscriberGroupEmitter.emit("resubscribeError", error);
          return;
        }
        this.unsubscribedSlots.add(slot);
        if (this.resubscribeRetryTimer) {
          return;
        }
        this.resubscribeAttempts += 1;
        const delay = this.backoffDelay(this.resubscribeAttempts);
        debug("Retrying resubscribe by refreshing slots in %dms", delay);
        this.resubscribeRetryTimer = setTimeout(() => {
          this.resubscribeRetryTimer = null;
          this.isResubscribeRetryDue = true;
          this.subscriberGroupEmitter.emit("resubscribeRetry");
        }, delay);
      }
      shouldStartSubscriber(sub) {
        if (sub.isStarted()) {
          return false;
        }
        if (!sub.isLazyConnect()) {
          return true;
        }
        return this.hasSubscribedChannels(sub.getNodeKey());
      }
      /**
       * Whether the subscriber owning `nodeKey` currently holds any active channels.
       */
      hasSubscribedChannels(nodeKey) {
        const subscriberSlots = this.subscriberToSlotsIndex.get(nodeKey);
        if (!subscriberSlots) {
          return false;
        }
        return subscriberSlots.some((slot) => {
          const channels = this.channels.get(slot);
          return Boolean(channels && channels.length > 0);
        });
      }
    };
    exports2.default = ClusterSubscriberGroup;
  }
});

// node_modules/ioredis/built/cluster/index.js
var require_cluster = __commonJS({
  "node_modules/ioredis/built/cluster/index.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var commands_1 = require_built();
    var events_1 = require("events");
    var redis_errors_1 = require_redis_errors();
    var standard_as_callback_1 = require_built2();
    var Command_1 = require_Command();
    var ClusterAllFailedError_1 = require_ClusterAllFailedError();
    var Redis_1 = require_Redis();
    var ScanStream_1 = require_ScanStream();
    var transaction_1 = require_transaction();
    var utils_1 = require_utils2();
    var applyMixin_1 = require_applyMixin();
    var Commander_1 = require_Commander();
    var ClusterOptions_1 = require_ClusterOptions();
    var ClusterSubscriber_1 = require_ClusterSubscriber();
    var ConnectionPool_1 = require_ConnectionPool();
    var DelayQueue_1 = require_DelayQueue();
    var util_1 = require_util();
    var Deque = require_denque();
    var ClusterSubscriberGroup_1 = require_ClusterSubscriberGroup();
    var HimportCoordinator_1 = require_HimportCoordinator();
    var debug = (0, utils_1.Debug)("cluster");
    var REJECT_OVERWRITTEN_PROMISES = /* @__PURE__ */ new WeakSet();
    var Cluster = class _Cluster extends Commander_1.default {
      /**
       * Creates an instance of Cluster.
       */
      //TODO: Add an option that enables or disables sharded PubSub
      // `redisOptions.replyMapping` carries the `ReplyMapping` class type parameter
      // so RESP3 return shapes are inferred from the options literal at construction,
      // mirroring the single-node `Redis` constructor.
      constructor(startupNodes, options = {}) {
        super();
        this.slots = [];
        this._groupsIds = {};
        this._groupsBySlot = Array(16384);
        this.isCluster = true;
        this.retryAttempts = 0;
        this.delayQueue = new DelayQueue_1.default();
        this.offlineQueue = new Deque();
        this.isRefreshing = false;
        this._refreshSlotsCacheCallbacks = [];
        this._autoPipelines = /* @__PURE__ */ new Map();
        this._runningAutoPipelines = /* @__PURE__ */ new Set();
        this._readyDelayedCallbacks = [];
        this.connectionEpoch = 0;
        events_1.EventEmitter.call(this);
        this.startupNodes = startupNodes;
        this.options = (0, utils_1.defaults)({}, options, ClusterOptions_1.DEFAULT_CLUSTER_OPTIONS, this.options);
        this.options.himportFieldsets = (0, HimportCoordinator_1.cloneHimportFieldsets)(this.options.himportFieldsets);
        const himportCoordinator = this.options.himportFieldsets?.length ? new HimportCoordinator_1.default(this.options.himportFieldsets) : void 0;
        if (himportCoordinator) {
          (0, HimportCoordinator_1.bindHimportCoordinator)(this, himportCoordinator, "cluster");
        }
        if (this.options.shardedSubscribers) {
          this.createShardedSubscriberGroup();
        }
        if (this.options.redisOptions && this.options.redisOptions.keyPrefix && !this.options.keyPrefix) {
          this.options.keyPrefix = this.options.redisOptions.keyPrefix;
        }
        if (typeof this.options.scaleReads !== "function" && ["all", "master", "slave"].indexOf(this.options.scaleReads) === -1) {
          throw new Error('Invalid option scaleReads "' + this.options.scaleReads + '". Expected "all", "master", "slave" or a custom function');
        }
        if (["all", "master", "slave"].indexOf(this.options.subscriberNodeRole) === -1) {
          throw new Error('Invalid option subscriberNodeRole "' + this.options.subscriberNodeRole + '". Expected "all", "master" or "slave"');
        }
        const MIN_HEALTH_CHECK_INTERVAL_MS = 1e3;
        const healthCheckInterval = this.options.shardedSubscriberHealthCheckInterval;
        if (healthCheckInterval !== null && !(typeof healthCheckInterval === "number" && Number.isFinite(healthCheckInterval) && healthCheckInterval >= MIN_HEALTH_CHECK_INTERVAL_MS)) {
          throw new Error('Invalid option shardedSubscriberHealthCheckInterval "' + healthCheckInterval + `". Expected null or a number of at least ${MIN_HEALTH_CHECK_INTERVAL_MS}`);
        }
        const redisOptions = { ...this.options.redisOptions ?? {} };
        delete redisOptions.himportFieldsets;
        this.connectionPool = new ConnectionPool_1.default(redisOptions, this.options.clusterNodeRetryStrategy, himportCoordinator ? {
          onCreate: (redis2, readOnly) => {
            (0, HimportCoordinator_1.bindHimportCoordinator)(redis2, himportCoordinator, readOnly ? "replica" : "master");
          },
          onRoleChange: (redis2, key, readOnly) => {
            (0, HimportCoordinator_1.setHimportRole)(redis2, readOnly ? "replica" : "master");
            himportCoordinator.invalidate(redis2);
            if (!readOnly) {
              (0, util_1.waitForRedisReady)(redis2).then(() => {
                for (const definition of himportCoordinator.getDefinitions()) {
                  const preparation = himportCoordinator.ensurePrepared(redis2, definition);
                  preparation?.catch((error) => {
                    this.emit("node error", error, key);
                  });
                }
              }, (error) => {
                this.emit("node error", error, key);
              });
            }
          },
          onRemove: (redis2) => {
            (0, HimportCoordinator_1.unbindHimportCoordinator)(redis2);
          }
        } : void 0);
        this.connectionPool.on("-node", (redis2, key) => {
          this.emit("-node", redis2);
        });
        this.connectionPool.on("+node", (redis2) => {
          this.emit("+node", redis2);
        });
        this.connectionPool.on("drain", () => {
          if (this.status === "end") {
            return;
          }
          this.setStatus("close");
        });
        this.connectionPool.on("nodeError", (error, key) => {
          this.emit("node error", error, key);
        });
        this.subscriber = new ClusterSubscriber_1.default(this.connectionPool, this, this.options.subscriberNodeRole);
        if (this.options.scripts) {
          Object.entries(this.options.scripts).forEach(([name, definition]) => {
            this.defineCommand(name, definition);
          });
        }
        if (this.options.lazyConnect) {
          this.setStatus("wait");
        } else {
          this.connect().catch((err) => {
            debug("connecting failed: %s", err);
          });
        }
      }
      /**
       * Connect to a cluster
       */
      connect() {
        return new Promise((resolve, reject) => {
          if (this.status === "connecting" || this.status === "connect" || this.status === "ready") {
            reject(new Error("Redis is already connecting/connected"));
            return;
          }
          if (this.status === "end") {
            this.retryAttempts = 0;
            if (this.options.shardedSubscribers) {
              this.subscriberGroupEmitter.removeAllListeners();
              this.addSubscriberGroupListeners();
            }
          }
          const epoch = ++this.connectionEpoch;
          this.setStatus("connecting");
          this.resolveStartupNodeHostnames().then((nodes) => {
            if (this.connectionEpoch !== epoch) {
              debug("discard connecting after resolving startup nodes because epoch not match: %d != %d", epoch, this.connectionEpoch);
              reject(new redis_errors_1.RedisError("Connection is discarded because a new connection is made"));
              return;
            }
            if (this.status !== "connecting") {
              debug("discard connecting after resolving startup nodes because the status changed to %s", this.status);
              reject(new redis_errors_1.RedisError("Connection is aborted"));
              this.handleAbortedConnect();
              return;
            }
            this.connectionPool.reset(nodes);
            if (this.options.shardedSubscribers) {
              this.shardedSubscribers.reset(this.slots, this.connectionPool.getNodes("all")).catch((err) => {
                debug("Error while starting subscribers: %s", err);
              });
            }
            const readyHandler = () => {
              this.setStatus("ready");
              this.retryAttempts = 0;
              this.executeOfflineCommands();
              this.resetNodesRefreshInterval();
              resolve();
            };
            let closeListener = void 0;
            const refreshListener = () => {
              this.invokeReadyDelayedCallbacks(void 0);
              this.removeListener("close", closeListener);
              this.manuallyClosing = false;
              this.setStatus("connect");
              if (this.options.subscriberNodeRole !== "all" && !this.subscriber.isStarted()) {
                this.subscriber.start();
              }
              if (this.options.enableReadyCheck) {
                this.readyCheck((err, fail) => {
                  if (err || fail) {
                    debug("Ready check failed (%s). Reconnecting...", err || fail);
                    if (this.status === "connect") {
                      this.disconnect(true);
                    }
                  } else {
                    readyHandler();
                  }
                });
              } else {
                readyHandler();
              }
            };
            closeListener = () => {
              const error = new Error("None of startup nodes is available");
              this.removeListener("refresh", refreshListener);
              this.invokeReadyDelayedCallbacks(error);
              reject(error);
            };
            this.once("refresh", refreshListener);
            this.once("close", closeListener);
            this.once("close", this.handleCloseEvent.bind(this));
            this.refreshSlotsCache((err) => {
              if (err && err.message === ClusterAllFailedError_1.default.defaultMessage) {
                Redis_1.default.prototype.silentEmit.call(this, "error", err);
                this.connectionPool.reset([]);
              }
            });
            if (this.options.subscriberNodeRole === "all") {
              this.subscriber.start();
            }
            if (this.options.shardedSubscribers) {
              this.shardedSubscribers.start().catch((err) => {
                debug("Error while starting subscribers: %s", err);
              });
            }
          }).catch((err) => {
            this.setStatus("close");
            this.handleCloseEvent(err);
            this.invokeReadyDelayedCallbacks(err);
            reject(err);
          });
        });
      }
      /**
       * Disconnect from every node in the cluster.
       */
      disconnect(reconnect = false) {
        const status = this.status;
        this.setStatus("disconnecting");
        if (!reconnect) {
          this.manuallyClosing = true;
        }
        if (this.reconnectTimeout && !reconnect) {
          clearTimeout(this.reconnectTimeout);
          this.reconnectTimeout = null;
          debug("Canceled reconnecting attempts");
        }
        this.clearNodesRefreshInterval();
        this.subscriber.stop();
        if (this.options.shardedSubscribers) {
          this.shardedSubscribers.stop();
        }
        if (status === "wait" || status === "reconnecting" && !reconnect) {
          this.setStatus("close");
          this.handleCloseEvent();
        } else {
          this.connectionPool.reset([]);
        }
      }
      /**
       * Quit the cluster gracefully.
       */
      quit(callback) {
        const status = this.status;
        this.setStatus("disconnecting");
        this.manuallyClosing = true;
        if (this.reconnectTimeout) {
          clearTimeout(this.reconnectTimeout);
          this.reconnectTimeout = null;
        }
        this.clearNodesRefreshInterval();
        this.subscriber.stop();
        if (this.options.shardedSubscribers) {
          this.shardedSubscribers.stop();
        }
        if (status === "wait" || status === "reconnecting") {
          const ret = (0, standard_as_callback_1.default)(Promise.resolve("OK"), callback);
          setImmediate(function() {
            this.setStatus("close");
            this.handleCloseEvent();
          }.bind(this));
          return ret;
        }
        return (0, standard_as_callback_1.default)(Promise.all(this.nodes().map((node) => node.quit().catch((err) => {
          if (err.message === utils_1.CONNECTION_CLOSED_ERROR_MSG) {
            return "OK";
          }
          throw err;
        }))).then(() => "OK"), callback);
      }
      /**
       * Create a new instance with the same startup nodes and options as the current one.
       *
       * @example
       * ```js
       * var cluster = new Redis.Cluster([{ host: "127.0.0.1", port: "30001" }]);
       * var anotherCluster = cluster.duplicate();
       * ```
       */
      duplicate(overrideStartupNodes = [], overrideOptions) {
        const startupNodes = overrideStartupNodes.length > 0 ? overrideStartupNodes : this.startupNodes.slice(0);
        const options = Object.assign({}, this.options, overrideOptions);
        if (this.options.redisOptions && overrideOptions?.redisOptions) {
          options.redisOptions = Object.assign({}, this.options.redisOptions, overrideOptions.redisOptions);
        }
        return new _Cluster(startupNodes, options);
      }
      /**
       * Get nodes with the specified role
       */
      nodes(role = "all") {
        if (role !== "all" && role !== "master" && role !== "slave") {
          throw new Error('Invalid role "' + role + '". Expected "all", "master" or "slave"');
        }
        return this.connectionPool.getNodes(role);
      }
      /**
       * This is needed in order not to install a listener for each auto pipeline
       *
       * @ignore
       */
      delayUntilReady(callback) {
        this._readyDelayedCallbacks.push(callback);
      }
      /**
       * Get the number of commands queued in automatic pipelines.
       *
       * This is not available (and returns 0) until the cluster is connected and slots information have been received.
       */
      get autoPipelineQueueSize() {
        let queued = 0;
        for (const pipeline of this._autoPipelines.values()) {
          queued += pipeline.length;
        }
        return queued;
      }
      /**
       * Refresh the slot cache
       *
       * @ignore
       */
      refreshSlotsCache(callback) {
        if (callback) {
          this._refreshSlotsCacheCallbacks.push(callback);
        }
        if (this.isRefreshing) {
          return;
        }
        this.isRefreshing = true;
        const _this = this;
        const wrapper = (error) => {
          this.isRefreshing = false;
          for (const callback2 of this._refreshSlotsCacheCallbacks) {
            callback2(error);
          }
          this._refreshSlotsCacheCallbacks = [];
        };
        const nodes = (0, utils_1.shuffle)(this.connectionPool.getNodes());
        let lastNodeError = null;
        function tryNode(index) {
          if (index === nodes.length) {
            const error = new ClusterAllFailedError_1.default(ClusterAllFailedError_1.default.defaultMessage, lastNodeError);
            return wrapper(error);
          }
          const node = nodes[index];
          const key = `${node.options.host}:${node.options.port}`;
          debug("getting slot cache from %s", key);
          _this.getInfoFromNode(node, function(err) {
            switch (_this.status) {
              case "close":
              case "end":
                return wrapper(new Error("Cluster is disconnected."));
              case "disconnecting":
                return wrapper(new Error("Cluster is disconnecting."));
            }
            if (err) {
              _this.emit("node error", err, key);
              lastNodeError = err;
              tryNode(index + 1);
            } else {
              _this.emit("refresh");
              wrapper();
            }
          });
        }
        tryNode(0);
      }
      /**
       * @ignore
       */
      sendCommand(command, stream, node) {
        if (this.status === "wait") {
          this.connect().catch(utils_1.noop);
        }
        if (this.status === "end") {
          command.reject(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG));
          return command.promise;
        }
        if (!stream && !node && this.status === "ready" && (0, HimportCoordinator_1.isHimportControlCommand)(command) && (0, HimportCoordinator_1.interceptHimportControlCommand)(this.connectionPool.getNodes("master"), command)) {
          return command.promise;
        }
        let to = this.options.scaleReads;
        if (to !== "master") {
          const isCommandReadOnly = command.isReadOnly || (0, commands_1.exists)(command.name) && (0, commands_1.hasFlag)(command.name, "readonly");
          if (!isCommandReadOnly) {
            to = "master";
          }
        }
        if (node) {
          node.to = node.to || to;
          to = node.to;
        }
        let targetSlot = node ? node.slot : command.getSlot();
        const ttl = {};
        const _this = this;
        let lastRedis = null;
        if (!node && !REJECT_OVERWRITTEN_PROMISES.has(command.promise)) {
          REJECT_OVERWRITTEN_PROMISES.add(command.promise);
          const reject = command.reject;
          command.reject = function(err) {
            const partialTry = tryConnection.bind(null, true);
            _this.handleError(err, ttl, {
              moved: function(slot, key) {
                debug("command %s is moved to %s", command.name, key);
                targetSlot = Number(slot);
                const mapped = _this.natMapper(key);
                const mappedKey = (0, util_1.getNodeKey)(mapped);
                if (_this.slots[slot]) {
                  _this.slots[slot][0] = mappedKey;
                } else {
                  _this.slots[slot] = [mappedKey];
                }
                _this._groupsBySlot[slot] = _this._groupsIds[_this.slots[slot].join(";")];
                if (lastRedis && (0, util_1.getNodeKey)(lastRedis.options) === mappedKey && _this.connectionPool.getInstanceByKey(mappedKey) === lastRedis) {
                  debug("MOVED redirect points back at %s; recreating its connection", mappedKey);
                  _this.connectionPool.recreate(mapped);
                } else {
                  _this.connectionPool.findOrCreate(mapped);
                }
                tryConnection();
                debug("refreshing slot caches... (triggered by MOVED error)");
                _this.refreshSlotsCache();
              },
              ask: function(slot, key) {
                debug("command %s is required to ask %s:%s", command.name, key);
                const mapped = _this.natMapper(key);
                _this.connectionPool.findOrCreate(mapped);
                tryConnection(false, `${mapped.host}:${mapped.port}`);
              },
              tryagain: partialTry,
              clusterDown: partialTry,
              connectionClosed: partialTry,
              maxRedirections: function(redirectionError) {
                reject.call(command, redirectionError);
              },
              defaults: function() {
                reject.call(command, err);
              }
            });
          };
          const redirection = command.redirection;
          if (redirection) {
            command.redirection = void 0;
            lastRedis = redirection.from;
            command.reject(redirection.error);
            return command.promise;
          }
        }
        tryConnection();
        function tryConnection(random, asking) {
          if (_this.status === "end") {
            command.reject(new redis_errors_1.AbortError("Cluster is ended."));
            return;
          }
          let redis2;
          if (_this.status === "ready" || command.name === "cluster") {
            if (node && node.redis) {
              redis2 = node.redis;
            } else if (Command_1.default.checkFlag("ENTER_SUBSCRIBER_MODE", command.name) || Command_1.default.checkFlag("EXIT_SUBSCRIBER_MODE", command.name)) {
              if (_this.options.shardedSubscribers && (command.name == "ssubscribe" || command.name == "sunsubscribe")) {
                if (command.name == "sunsubscribe" && command.getKeys().length === 0) {
                  _this.shardedSubscribers.sunsubscribeAll().then((count) => command.resolve(count)).catch((err) => command.reject(err));
                  return;
                }
                const sub = _this.shardedSubscribers.getResponsibleSubscriber(targetSlot);
                if (!sub) {
                  command.reject(new redis_errors_1.AbortError(`No sharded subscriber for slot: ${targetSlot}`));
                  return;
                }
                let status = -1;
                if (command.name == "ssubscribe") {
                  status = _this.shardedSubscribers.addChannels(command.getKeys());
                }
                if (command.name == "sunsubscribe") {
                  status = _this.shardedSubscribers.removeChannels(command.getKeys());
                }
                if (status !== -1) {
                  redis2 = sub.getInstance();
                } else {
                  command.reject(new redis_errors_1.AbortError("Possible CROSSSLOT error: All channels must hash to the same slot"));
                }
              } else {
                redis2 = _this.subscriber.getInstance();
                if (!redis2 && _this.options.subscriberNodeRole !== "all") {
                  command.reject(new redis_errors_1.AbortError(`No node matching subscriberNodeRole "${_this.options.subscriberNodeRole}" is available for the cluster subscriber`));
                  return;
                }
              }
              if (!redis2) {
                command.reject(new redis_errors_1.AbortError("No subscriber for the cluster"));
                return;
              }
            } else {
              if (!random) {
                if (typeof targetSlot === "number" && _this.slots[targetSlot]) {
                  const nodeKeys = _this.slots[targetSlot];
                  if (typeof to === "function") {
                    const nodes = nodeKeys.map(function(key) {
                      return _this.connectionPool.getInstanceByKey(key);
                    });
                    redis2 = to(nodes, command);
                    if (Array.isArray(redis2)) {
                      redis2 = (0, utils_1.sample)(redis2);
                    }
                    if (!redis2) {
                      redis2 = nodes[0];
                    }
                  } else {
                    let key;
                    if (to === "all") {
                      key = (0, utils_1.sample)(nodeKeys);
                    } else if (to === "slave" && nodeKeys.length > 1) {
                      key = (0, utils_1.sample)(nodeKeys, 1);
                    } else {
                      key = nodeKeys[0];
                    }
                    redis2 = _this.connectionPool.getInstanceByKey(key);
                  }
                }
                if (asking) {
                  redis2 = _this.connectionPool.getInstanceByKey(asking);
                }
              }
              if (!redis2 && typeof to !== "function") {
                redis2 = _this.connectionPool.getSampleInstance(to);
              }
              if (!redis2 && to === "master" && _this.status === "ready") {
                if (!(_this.options.retryDelayOnFailover > 0) || !(_this.options.maxRedirections > 0)) {
                  _this.refreshSlotsCache();
                }
                command.reject(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG));
                return;
              }
              if (!redis2) {
                redis2 = _this.connectionPool.getSampleInstance("all");
              }
              if (redis2 && !stream && !_this.options.enableOfflineQueue && redis2.status !== "ready" && redis2.status !== "wait") {
                command.reject(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG));
                return;
              }
            }
            if (node && !node.redis) {
              node.redis = redis2;
            }
          }
          if (!redis2 && _this.options.enableOfflineQueue) {
            const commandTimeout = _this.options.redisOptions?.commandTimeout;
            if (_this.options.commandTimeoutIncludesOfflineQueue && !stream && typeof commandTimeout === "number" && !Command_1.default.checkFlag("ENTER_SUBSCRIBER_MODE", command.name) && !Command_1.default.checkFlag("EXIT_SUBSCRIBER_MODE", command.name)) {
              command.setTimeout(commandTimeout);
            }
            _this.offlineQueue.push({
              command,
              stream,
              node
            });
            return;
          }
          if (!redis2) {
            command.reject(new Error("Cluster isn't ready and enableOfflineQueue options is false"));
            return;
          }
          lastRedis = redis2;
          if (asking) {
            const himportBinding = (0, HimportCoordinator_1.getHimportBinding)(redis2);
            const managedSet = !stream && himportBinding?.role === "master" ? himportBinding.coordinator.classify(command) : void 0;
            if (managedSet) {
              (0, util_1.waitForRedisReady)(redis2).then(() => {
                if (command.isSettled) {
                  return;
                }
                const preparation = himportBinding.coordinator.prepareCommand(redis2, command);
                return preparation ?? Promise.resolve();
              }).then(() => {
                if (command.isSettled) {
                  return;
                }
                himportBinding.coordinator.allowNextSend(redis2, command);
                redis2.asking();
                redis2.sendCommand(command, stream);
              }, (error) => {
                if (!command.isSettled) {
                  command.reject(error);
                }
              });
              return;
            }
            redis2.asking();
          }
          redis2.sendCommand(command, stream);
        }
        return command.promise;
      }
      sscanStream(key, options) {
        return this.createScanStream("sscan", { key, options });
      }
      sscanBufferStream(key, options) {
        return this.createScanStream("sscanBuffer", { key, options });
      }
      hscanStream(key, options) {
        return this.createScanStream("hscan", { key, options });
      }
      hscanBufferStream(key, options) {
        return this.createScanStream("hscanBuffer", { key, options });
      }
      zscanStream(key, options) {
        return this.createScanStream("zscan", { key, options });
      }
      zscanBufferStream(key, options) {
        return this.createScanStream("zscanBuffer", { key, options });
      }
      /**
       * @ignore
       */
      handleError(error, ttl, handlers) {
        if (typeof ttl.value === "undefined") {
          ttl.value = this.options.maxRedirections;
        } else {
          ttl.value -= 1;
        }
        if (ttl.value <= 0) {
          handlers.maxRedirections(new Error("Too many Cluster redirections. Last error: " + error));
          return;
        }
        const errv = error.message.split(" ");
        if (errv[0] === "MOVED") {
          const slot = Number(errv[1]);
          if (!Number.isInteger(slot) || slot < 0 || slot >= 16384) {
            handlers.defaults();
            return;
          }
          const timeout = this.options.retryDelayOnMoved;
          if (timeout && typeof timeout === "number") {
            this.delayQueue.push("moved", handlers.moved.bind(null, slot, errv[2]), { timeout });
          } else {
            handlers.moved(slot, errv[2]);
          }
        } else if (errv[0] === "ASK") {
          handlers.ask(errv[1], errv[2]);
        } else if (errv[0] === "TRYAGAIN") {
          this.delayQueue.push("tryagain", handlers.tryagain, {
            timeout: this.options.retryDelayOnTryAgain
          });
        } else if (errv[0] === "CLUSTERDOWN" && this.options.retryDelayOnClusterDown > 0) {
          this.delayQueue.push("clusterdown", handlers.connectionClosed, {
            timeout: this.options.retryDelayOnClusterDown,
            callback: this.refreshSlotsCache.bind(this)
          });
        } else if (error.message === utils_1.CONNECTION_CLOSED_ERROR_MSG && this.options.retryDelayOnFailover > 0 && this.status === "ready") {
          this.delayQueue.push("failover", handlers.connectionClosed, {
            timeout: this.options.retryDelayOnFailover,
            callback: this.refreshSlotsCache.bind(this)
          });
        } else {
          handlers.defaults();
        }
      }
      resetOfflineQueue() {
        this.offlineQueue = new Deque();
      }
      clearNodesRefreshInterval() {
        if (this.slotsTimer) {
          clearTimeout(this.slotsTimer);
          this.slotsTimer = null;
        }
      }
      resetNodesRefreshInterval() {
        if (this.slotsTimer || !this.options.slotsRefreshInterval) {
          return;
        }
        const nextRound = () => {
          const timer = setTimeout(() => {
            debug('refreshing slot caches... (triggered by "slotsRefreshInterval" option)');
            this.refreshSlotsCache(() => {
              if (this.slotsTimer === timer) {
                nextRound();
              }
            });
          }, this.options.slotsRefreshInterval);
          this.slotsTimer = timer;
        };
        nextRound();
      }
      /**
       * Change cluster instance's status
       */
      setStatus(status, arg) {
        debug("status: %s -> %s", this.status || "[empty]", status);
        this.status = status;
        process.nextTick(() => {
          this.emit(status, arg);
        });
      }
      /**
       * Called when connect() gives up because the status changed while it was
       * resolving the startup nodes. connect() has not registered its "close"
       * listeners yet, so in two cases nothing else would move the cluster out of
       * its current status:
       * - "close": the late "end" of a node removed by a previous disconnection
       *   made the pool emit "drain";
       * - "disconnecting" with an empty pool: disconnect() or quit() was called,
       *   and no node is left to emit "drain".
       */
      handleAbortedConnect() {
        if (this.status === "disconnecting" && !this.connectionPool.getNodes().length) {
          this.setStatus("close");
        }
        if (this.status === "close") {
          this.invokeReadyDelayedCallbacks(new Error("None of startup nodes is available"));
          this.handleCloseEvent();
        }
      }
      /**
       * Called when closed to check whether a reconnection should be made
       */
      handleCloseEvent(reason) {
        if (reason) {
          debug("closed because %s", reason);
        }
        let retryDelay;
        if (!this.manuallyClosing && typeof this.options.clusterRetryStrategy === "function") {
          retryDelay = this.options.clusterRetryStrategy.call(this, ++this.retryAttempts, reason);
        }
        if (typeof retryDelay === "number") {
          this.setStatus("reconnecting", retryDelay);
          this.reconnectTimeout = setTimeout(() => {
            this.reconnectTimeout = null;
            debug("Cluster is disconnected. Retrying after %dms", retryDelay);
            this.connect().catch(function(err) {
              debug("Got error %s when reconnecting. Ignoring...", err);
            });
          }, retryDelay);
        } else {
          if (this.options.shardedSubscribers) {
            this.subscriberGroupEmitter?.removeAllListeners();
          }
          this.setStatus("end");
          this.flushQueue(new Error("None of startup nodes is available"));
        }
      }
      /**
       * Flush offline queue with error.
       */
      flushQueue(error) {
        let item;
        while (item = this.offlineQueue.shift()) {
          item.command.reject(error);
        }
      }
      executeOfflineCommands() {
        if (this.offlineQueue.length) {
          debug("send %d commands in offline queue", this.offlineQueue.length);
          const offlineQueue = this.offlineQueue;
          this.resetOfflineQueue();
          let item;
          while (item = offlineQueue.shift()) {
            if (this.options.commandTimeoutIncludesOfflineQueue && typeof this.options.redisOptions?.commandTimeout === "number" && !item.stream && item.command.isSettled) {
              continue;
            }
            this.sendCommand(item.command, item.stream, item.node);
          }
        }
      }
      natMapper(nodeKey) {
        const key = typeof nodeKey === "string" ? nodeKey : `${nodeKey.host}:${nodeKey.port}`;
        let mapped = null;
        if (this.options.natMap && typeof this.options.natMap === "function") {
          mapped = this.options.natMap(key);
        } else if (this.options.natMap && typeof this.options.natMap === "object") {
          mapped = this.options.natMap[key];
        }
        if (mapped) {
          debug("NAT mapping %s -> %O", key, mapped);
          return Object.assign({}, mapped);
        }
        return typeof nodeKey === "string" ? (0, util_1.nodeKeyToRedisOptions)(nodeKey) : nodeKey;
      }
      getInfoFromNode(redis2, callback) {
        if (!redis2) {
          return callback(new Error("Node is disconnected"));
        }
        const duplicatedConnection = redis2.duplicate({
          enableOfflineQueue: true,
          enableReadyCheck: false,
          retryStrategy: null,
          maintNotifications: "disabled",
          protocol: 2,
          replyMapping: "legacy",
          stringNumbers: false,
          connectionName: (0, util_1.getConnectionName)("refresher", this.options.redisOptions && this.options.redisOptions.connectionName)
        });
        duplicatedConnection.on("error", utils_1.noop);
        duplicatedConnection.cluster("SLOTS", (0, utils_1.timeout)((err, result) => {
          duplicatedConnection.disconnect();
          if (err) {
            debug("error encountered running CLUSTER.SLOTS: %s", err);
            return callback(err);
          }
          if (this.status === "disconnecting" || this.status === "close" || this.status === "end") {
            debug("ignore CLUSTER.SLOTS results (count: %d) since cluster status is %s", result.length, this.status);
            callback();
            return;
          }
          const nodes = [];
          debug("cluster slots result count: %d", result.length);
          for (let i = 0; i < result.length; ++i) {
            const items = result[i];
            const slotRangeStart = items[0];
            const slotRangeEnd = items[1];
            const keys = [];
            for (let j2 = 2; j2 < items.length; j2++) {
              if (!items[j2][0]) {
                continue;
              }
              const node = this.natMapper({
                host: items[j2][0],
                port: items[j2][1]
              });
              node.readOnly = j2 !== 2;
              nodes.push(node);
              keys.push(node.host + ":" + node.port);
            }
            debug("cluster slots result [%d]: slots %d~%d served by %s", i, slotRangeStart, slotRangeEnd, keys);
            for (let slot = slotRangeStart; slot <= slotRangeEnd; slot++) {
              this.slots[slot] = keys;
            }
          }
          this._groupsIds = /* @__PURE__ */ Object.create(null);
          let j = 0;
          for (let i = 0; i < 16384; i++) {
            const target = (this.slots[i] || []).join(";");
            if (!target.length) {
              this._groupsBySlot[i] = void 0;
              continue;
            }
            if (!this._groupsIds[target]) {
              this._groupsIds[target] = ++j;
            }
            this._groupsBySlot[i] = this._groupsIds[target];
          }
          this.connectionPool.reset(nodes);
          this.subscriber.selectSubscriberIfNeeded();
          if (this.options.shardedSubscribers) {
            this.shardedSubscribers.reset(this.slots, this.connectionPool.getNodes("all")).catch((err2) => {
              debug("Error while starting subscribers: %s", err2);
            });
          }
          callback();
        }, this.options.slotsRefreshTimeout));
      }
      invokeReadyDelayedCallbacks(err) {
        for (const c of this._readyDelayedCallbacks) {
          process.nextTick(c, err);
        }
        this._readyDelayedCallbacks = [];
      }
      /**
       * Check whether Cluster is able to process commands
       */
      readyCheck(callback) {
        this.cluster("INFO", (err, res) => {
          if (err) {
            return callback(err);
          }
          if (typeof res !== "string") {
            return callback();
          }
          let state;
          const lines = res.split("\r\n");
          for (let i = 0; i < lines.length; ++i) {
            const parts = lines[i].split(":");
            if (parts[0] === "cluster_state") {
              state = parts[1];
              break;
            }
          }
          if (state === "fail") {
            debug("cluster state not ok (%s)", state);
            callback(null, state);
          } else {
            callback();
          }
        });
      }
      resolveSrv(hostname) {
        return new Promise((resolve, reject) => {
          this.options.resolveSrv(hostname, (err, records) => {
            if (err) {
              return reject(err);
            }
            const self = this, groupedRecords = (0, util_1.groupSrvRecords)(records), sortedKeys = Object.keys(groupedRecords).sort((a, b) => parseInt(a) - parseInt(b));
            function tryFirstOne(err2) {
              if (!sortedKeys.length) {
                return reject(err2);
              }
              const key = sortedKeys[0], group = groupedRecords[key], record = (0, util_1.weightSrvRecords)(group);
              if (!group.records.length) {
                sortedKeys.shift();
              }
              self.dnsLookup(record.name).then((host) => resolve({
                host,
                port: record.port
              }), tryFirstOne);
            }
            tryFirstOne();
          });
        });
      }
      dnsLookup(hostname) {
        return new Promise((resolve, reject) => {
          this.options.dnsLookup(hostname, (err, address) => {
            if (err) {
              debug("failed to resolve hostname %s to IP: %s", hostname, err.message);
              reject(err);
            } else {
              debug("resolved hostname %s to IP %s", hostname, address);
              resolve(address);
            }
          });
        });
      }
      /**
       * Normalize startup nodes, and resolving hostnames to IPs.
       *
       * This process happens every time when #connect() is called since
       * #startupNodes and DNS records may chanage.
       */
      async resolveStartupNodeHostnames() {
        if (!Array.isArray(this.startupNodes) || this.startupNodes.length === 0) {
          throw new Error("`startupNodes` should contain at least one node.");
        }
        const startupNodes = (0, util_1.normalizeNodeOptions)(this.startupNodes);
        const hostnames = (0, util_1.getUniqueHostnamesFromOptions)(startupNodes);
        if (hostnames.length === 0) {
          return startupNodes;
        }
        const configs = await Promise.all(hostnames.map((this.options.useSRVRecords ? this.resolveSrv : this.dnsLookup).bind(this)));
        const hostnameToConfig = (0, utils_1.zipMap)(hostnames, configs);
        return startupNodes.map((node) => {
          const config = hostnameToConfig.get(node.host);
          if (!config) {
            return node;
          }
          if (this.options.useSRVRecords) {
            return Object.assign({}, node, config);
          }
          return Object.assign({}, node, { host: config });
        });
      }
      createScanStream(command, { key, options = {} }) {
        return new ScanStream_1.default({
          objectMode: true,
          key,
          redis: this,
          command,
          ...options
        });
      }
      createShardedSubscriberGroup() {
        this.subscriberGroupEmitter = new events_1.EventEmitter();
        this.shardedSubscribers = new ClusterSubscriberGroup_1.default(this.subscriberGroupEmitter, this.options);
        this.addSubscriberGroupListeners();
      }
      addSubscriberGroupListeners() {
        const refreshSlotsCacheCallback = (err) => {
          if (err instanceof ClusterAllFailedError_1.default) {
            this.disconnect(true);
          }
        };
        this.subscriberGroupEmitter.on("-node", (redis2, nodeKey) => {
          this.emit("-node", redis2, nodeKey);
        });
        this.subscriberGroupEmitter.on("subscriberLost", () => {
          this.refreshSlotsCache(refreshSlotsCacheCallback);
        });
        let connectFailedRetry = null;
        this.subscriberGroupEmitter.on("subscriberConnectFailed", ({ delay, error }) => {
          Redis_1.default.prototype.silentEmit.call(this, "error", error);
          if (connectFailedRetry) {
            return;
          }
          connectFailedRetry = setTimeout(() => {
            connectFailedRetry = null;
            this.refreshSlotsCache(refreshSlotsCacheCallback);
          }, delay);
        });
        this.subscriberGroupEmitter.on("resubscribeRetry", () => {
          this.refreshSlotsCache(refreshSlotsCacheCallback);
        });
        this.subscriberGroupEmitter.on("resubscribeError", (error) => {
          Redis_1.default.prototype.silentEmit.call(this, "error", error);
        });
        this.subscriberGroupEmitter.on("moved", () => {
          this.refreshSlotsCache(refreshSlotsCacheCallback);
        });
        this.subscriberGroupEmitter.on("-subscriber", () => {
          this.emit("-subscriber");
        });
        this.subscriberGroupEmitter.on("+subscriber", () => {
          this.emit("+subscriber");
        });
        this.subscriberGroupEmitter.on("nodeError", (error, nodeKey) => {
          this.emit("nodeError", error, nodeKey);
        });
        this.subscriberGroupEmitter.on("subscribersReady", () => {
          this.emit("subscribersReady");
        });
        for (const event of ["smessage", "smessageBuffer"]) {
          this.subscriberGroupEmitter.on(event, (arg1, arg2, arg3) => {
            this.emit(event, arg1, arg2, arg3);
          });
        }
      }
    };
    (0, applyMixin_1.default)(Cluster, events_1.EventEmitter);
    (0, transaction_1.addTransactionSupport)(Cluster.prototype);
    exports2.default = Cluster;
  }
});

// node_modules/ioredis/built/SubscriptionSet.js
var require_SubscriptionSet = __commonJS({
  "node_modules/ioredis/built/SubscriptionSet.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    function channelKey(channel) {
      return (Buffer.isBuffer(channel) ? channel : Buffer.from(String(channel))).toString("latin1");
    }
    function channelName(channel) {
      return Buffer.isBuffer(channel) ? channel.toString() : String(channel);
    }
    var SubscriptionSet = class {
      constructor() {
        this.set = {
          subscribe: /* @__PURE__ */ new Map(),
          psubscribe: /* @__PURE__ */ new Map(),
          ssubscribe: /* @__PURE__ */ new Map()
        };
      }
      add(set, channel) {
        this.set[mapSet(set)].set(channelKey(channel), channelName(channel));
      }
      del(set, channel) {
        this.set[mapSet(set)].delete(channelKey(channel));
      }
      channels(set) {
        return Array.from(this.set[mapSet(set)].values());
      }
      size(set) {
        return this.set[mapSet(set)].size;
      }
      // Called once per unsubscribe acknowledgement, and the server sends one per
      // channel, so this stays O(1): counting the keys instead would make
      // unsubscribing N channels Θ(N²) work and stall the event loop.
      isEmpty() {
        return this.set.subscribe.size === 0 && this.set.psubscribe.size === 0 && this.set.ssubscribe.size === 0;
      }
    };
    exports2.default = SubscriptionSet;
    function mapSet(set) {
      if (set === "unsubscribe") {
        return "subscribe";
      }
      if (set === "punsubscribe") {
        return "psubscribe";
      }
      if (set === "sunsubscribe") {
        return "ssubscribe";
      }
      return set;
    }
  }
});

// node_modules/ioredis/built/resp/verbatim-string.js
var require_verbatim_string = __commonJS({
  "node_modules/ioredis/built/resp/verbatim-string.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.VerbatimString = void 0;
    var VerbatimString = class extends String {
      constructor(format, value) {
        super(value);
        this.format = format;
      }
    };
    exports2.VerbatimString = VerbatimString;
    Object.create(String.prototype).ioredisVerbatimString = true;
  }
});

// node_modules/ioredis/built/resp/errors.js
var require_errors = __commonJS({
  "node_modules/ioredis/built/resp/errors.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.BlobError = exports2.SimpleError = void 0;
    var redis_errors_1 = require_redis_errors();
    var SimpleError = class extends redis_errors_1.ReplyError {
      get name() {
        return "ReplyError";
      }
    };
    exports2.SimpleError = SimpleError;
    var BlobError = class extends redis_errors_1.ReplyError {
      get name() {
        return "ReplyError";
      }
    };
    exports2.BlobError = BlobError;
  }
});

// node_modules/ioredis/built/resp/decoder.js
var require_decoder = __commonJS({
  "node_modules/ioredis/built/resp/decoder.js"(exports2) {
    "use strict";
    var _a;
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.Decoder = exports2.PUSH_TYPE_MAPPING = exports2.RESP_TYPES = void 0;
    var verbatim_string_1 = require_verbatim_string();
    var errors_1 = require_errors();
    exports2.RESP_TYPES = {
      NULL: 95,
      // _
      BOOLEAN: 35,
      // #
      NUMBER: 58,
      // :
      BIG_NUMBER: 40,
      // (
      DOUBLE: 44,
      // ,
      SIMPLE_STRING: 43,
      // +
      BLOB_STRING: 36,
      // $
      VERBATIM_STRING: 61,
      // =
      SIMPLE_ERROR: 45,
      // -
      BLOB_ERROR: 33,
      // !
      ARRAY: 42,
      // *
      SET: 126,
      // ~
      MAP: 37,
      // %
      ATTRIBUTE: 124,
      // |
      PUSH: 62
      // >
    };
    var ASCII = {
      "\r": 13,
      "\n": 10,
      t: 116,
      "+": 43,
      "-": 45,
      "0": 48
    };
    exports2.PUSH_TYPE_MAPPING = {
      [exports2.RESP_TYPES.BLOB_STRING]: Buffer
    };
    function discardAttribute() {
    }
    var Decoder = class {
      #cursor = 0;
      #next;
      #pushTypeMapping;
      constructor(config) {
        this.onReply = config.onReply;
        this.onErrorReply = config.onErrorReply;
        this.onPush = config.onPush;
        this.getTypeMapping = config.getTypeMapping;
        this.#pushTypeMapping = {
          ...config.getTypeMapping(),
          ...exports2.PUSH_TYPE_MAPPING
        };
      }
      reset() {
        this.#cursor = 0;
        this.#next = void 0;
      }
      write(chunk) {
        if (this.#cursor >= chunk.length) {
          this.#cursor -= chunk.length;
          return;
        }
        if (this.#next) {
          if (this.#next(chunk) || this.#cursor >= chunk.length) {
            this.#cursor -= chunk.length;
            return;
          }
        }
        do {
          const type = chunk[this.#cursor];
          if (++this.#cursor === chunk.length) {
            this.#next = this.#continueDecodeTypeValue.bind(this, type);
            break;
          }
          if (this.#decodeTypeValue(type, chunk)) {
            break;
          }
        } while (this.#cursor < chunk.length);
        this.#cursor -= chunk.length;
      }
      #continueDecodeTypeValue(type, chunk) {
        this.#next = void 0;
        return this.#decodeTypeValue(type, chunk);
      }
      #decodeTypeValue(type, chunk) {
        switch (type) {
          case exports2.RESP_TYPES.NULL:
            this.onReply(this.#decodeNull());
            return false;
          case exports2.RESP_TYPES.BOOLEAN:
            return this.#handleDecodedValue(this.onReply, this.#decodeBoolean(this.getTypeMapping()[exports2.RESP_TYPES.BOOLEAN], chunk));
          case exports2.RESP_TYPES.NUMBER:
            return this.#handleDecodedValue(this.onReply, this.#decodeNumber(this.getTypeMapping()[exports2.RESP_TYPES.NUMBER], chunk));
          case exports2.RESP_TYPES.BIG_NUMBER:
            return this.#handleDecodedValue(this.onReply, this.#decodeBigNumber(this.getTypeMapping()[exports2.RESP_TYPES.BIG_NUMBER], chunk));
          case exports2.RESP_TYPES.DOUBLE:
            return this.#handleDecodedValue(this.onReply, this.#decodeDouble(this.getTypeMapping()[exports2.RESP_TYPES.DOUBLE], chunk));
          case exports2.RESP_TYPES.SIMPLE_STRING:
            return this.#handleDecodedValue(this.onReply, this.#decodeSimpleString(this.getTypeMapping()[exports2.RESP_TYPES.SIMPLE_STRING], chunk));
          case exports2.RESP_TYPES.BLOB_STRING:
            return this.#handleDecodedValue(this.onReply, this.#decodeBlobString(this.getTypeMapping()[exports2.RESP_TYPES.BLOB_STRING], chunk));
          case exports2.RESP_TYPES.VERBATIM_STRING:
            return this.#handleDecodedValue(this.onReply, this.#decodeVerbatimString(this.getTypeMapping()[exports2.RESP_TYPES.VERBATIM_STRING], chunk));
          case exports2.RESP_TYPES.SIMPLE_ERROR:
            return this.#handleDecodedValue(this.onErrorReply, this.#decodeSimpleError(chunk));
          case exports2.RESP_TYPES.BLOB_ERROR:
            return this.#handleDecodedValue(this.onErrorReply, this.#decodeBlobError(chunk));
          case exports2.RESP_TYPES.ARRAY:
            return this.#handleDecodedValue(this.onReply, this.#decodeArray(this.getTypeMapping(), chunk));
          case exports2.RESP_TYPES.SET:
            return this.#handleDecodedValue(this.onReply, this.#decodeSet(this.getTypeMapping(), chunk));
          case exports2.RESP_TYPES.MAP:
            return this.#handleDecodedValue(this.onReply, this.#decodeMap(this.getTypeMapping(), chunk));
          // RESP3 attribute: consume and discard, then decode the reply it decorates
          case exports2.RESP_TYPES.ATTRIBUTE:
            return this.#handleDecodedValue(discardAttribute, this.#decodeMap(this.getTypeMapping(), chunk));
          case exports2.RESP_TYPES.PUSH:
            return this.#handleDecodedValue(this.onPush, this.#decodeArray(this.#pushTypeMapping, chunk));
          default:
            throw new Error(`Unknown RESP type ${type} "${String.fromCharCode(type)}"`);
        }
      }
      #handleDecodedValue(cb, value) {
        if (typeof value === "function") {
          this.#next = this.#continueDecodeValue.bind(this, cb, value);
          return true;
        }
        cb(value);
        return false;
      }
      #continueDecodeValue(cb, next, chunk) {
        this.#next = void 0;
        return this.#handleDecodedValue(cb, next(chunk));
      }
      #decodeNull() {
        this.#cursor += 2;
        return null;
      }
      #decodeBoolean(type, chunk) {
        const boolean = chunk[this.#cursor] === ASCII.t;
        this.#cursor += 3;
        return type === Number ? boolean ? 1 : 0 : boolean;
      }
      #decodeNumber(type, chunk) {
        if (type === String) {
          return this.#decodeSimpleString(String, chunk);
        }
        switch (chunk[this.#cursor]) {
          case ASCII["+"]:
            return this.#maybeDecodeNumberValue(false, chunk);
          case ASCII["-"]:
            return this.#maybeDecodeNumberValue(true, chunk);
          default:
            return this.#decodeNumberValue(false, this.#decodeUnsingedNumber.bind(this, 0), chunk);
        }
      }
      #maybeDecodeNumberValue(isNegative, chunk) {
        const cb = this.#decodeUnsingedNumber.bind(this, 0);
        return ++this.#cursor === chunk.length ? this.#decodeNumberValue.bind(this, isNegative, cb) : this.#decodeNumberValue(isNegative, cb, chunk);
      }
      #decodeNumberValue(isNegative, numberCb, chunk) {
        const number = numberCb(chunk);
        return typeof number === "function" ? this.#decodeNumberValue.bind(this, isNegative, number) : isNegative ? -number : number;
      }
      #decodeUnsingedNumber(number, chunk) {
        let cursor = this.#cursor;
        do {
          const byte = chunk[cursor];
          if (byte === ASCII["\r"]) {
            this.#cursor = cursor + 2;
            return number;
          }
          number = number * 10 + (byte - ASCII["0"]);
        } while (++cursor < chunk.length);
        this.#cursor = cursor;
        return this.#decodeUnsingedNumber.bind(this, number);
      }
      #decodeBigNumber(type, chunk) {
        if (type === String) {
          return this.#decodeSimpleString(String, chunk);
        }
        switch (chunk[this.#cursor]) {
          case ASCII["+"]:
            return this.#maybeDecodeBigNumberValue(false, chunk);
          case ASCII["-"]:
            return this.#maybeDecodeBigNumberValue(true, chunk);
          default:
            return this.#decodeBigNumberValue(false, this.#decodeUnsingedBigNumber.bind(this, 0n), chunk);
        }
      }
      #maybeDecodeBigNumberValue(isNegative, chunk) {
        const cb = this.#decodeUnsingedBigNumber.bind(this, 0n);
        return ++this.#cursor === chunk.length ? this.#decodeBigNumberValue.bind(this, isNegative, cb) : this.#decodeBigNumberValue(isNegative, cb, chunk);
      }
      #decodeBigNumberValue(isNegative, bigNumberCb, chunk) {
        const bigNumber = bigNumberCb(chunk);
        return typeof bigNumber === "function" ? this.#decodeBigNumberValue.bind(this, isNegative, bigNumber) : isNegative ? -bigNumber : bigNumber;
      }
      #decodeUnsingedBigNumber(bigNumber, chunk) {
        let cursor = this.#cursor;
        do {
          const byte = chunk[cursor];
          if (byte === ASCII["\r"]) {
            this.#cursor = cursor + 2;
            return bigNumber;
          }
          bigNumber = bigNumber * 10n + BigInt(byte - ASCII["0"]);
        } while (++cursor < chunk.length);
        this.#cursor = cursor;
        return this.#decodeUnsingedBigNumber.bind(this, bigNumber);
      }
      #decodeDouble(type, chunk) {
        if (type === String || type === Buffer) {
          return this.#decodeSimpleString(type, chunk);
        }
        const value = this.#decodeSimpleString(String, chunk);
        return typeof value === "function" ? this.#continueDecodeDouble.bind(this, value) : _a.#parseDouble(value);
      }
      #continueDecodeDouble(cb, chunk) {
        const value = cb(chunk);
        return typeof value === "function" ? this.#continueDecodeDouble.bind(this, value) : _a.#parseDouble(value);
      }
      static #parseDouble(value) {
        switch (value) {
          case "inf":
          case "+inf":
            return Infinity;
          case "-inf":
            return -Infinity;
          case "nan":
            return NaN;
          default:
            return Number(value);
        }
      }
      #findCRLF(chunk, cursor) {
        while (chunk[cursor] !== ASCII["\r"]) {
          if (++cursor === chunk.length) {
            this.#cursor = chunk.length;
            return -1;
          }
        }
        this.#cursor = cursor + 2;
        return cursor;
      }
      #decodeSimpleString(type, chunk) {
        const start = this.#cursor, crlfIndex = this.#findCRLF(chunk, start);
        if (crlfIndex === -1) {
          return this.#continueDecodeSimpleString.bind(this, [chunk.subarray(start)], type);
        }
        const slice = chunk.subarray(start, crlfIndex);
        return type === Buffer ? slice : slice.toString();
      }
      #continueDecodeSimpleString(chunks, type, chunk) {
        const start = this.#cursor, crlfIndex = this.#findCRLF(chunk, start);
        if (crlfIndex === -1) {
          chunks.push(chunk.subarray(start));
          return this.#continueDecodeSimpleString.bind(this, chunks, type);
        }
        chunks.push(chunk.subarray(start, crlfIndex));
        const buffer = Buffer.concat(chunks);
        return type === Buffer ? buffer : buffer.toString();
      }
      #decodeBlobString(type, chunk) {
        if (chunk[this.#cursor] === ASCII["-"]) {
          this.#cursor += 4;
          return null;
        }
        const length = this.#decodeUnsingedNumber(0, chunk);
        if (typeof length === "function") {
          return this.#continueDecodeBlobStringLength.bind(this, length, type);
        } else if (this.#cursor >= chunk.length) {
          return this.#decodeBlobStringWithLength.bind(this, length, type);
        }
        return this.#decodeBlobStringWithLength(length, type, chunk);
      }
      #continueDecodeBlobStringLength(lengthCb, type, chunk) {
        const length = lengthCb(chunk);
        if (typeof length === "function") {
          return this.#continueDecodeBlobStringLength.bind(this, length, type);
        } else if (this.#cursor >= chunk.length) {
          return this.#decodeBlobStringWithLength.bind(this, length, type);
        }
        return this.#decodeBlobStringWithLength(length, type, chunk);
      }
      #decodeStringWithLength(length, skip, type, chunk) {
        const end = this.#cursor + length;
        if (end >= chunk.length) {
          const slice2 = chunk.subarray(this.#cursor);
          this.#cursor = chunk.length;
          return this.#continueDecodeStringWithLength.bind(this, length - slice2.length, [slice2], skip, type);
        }
        const slice = chunk.subarray(this.#cursor, end);
        const value = type === Buffer ? slice : slice.toString();
        if (skip === 2 && end + 1 < chunk.length && chunk[end] === ASCII["\r"] && chunk[end + 1] === ASCII["\n"]) {
          this.#cursor = end + 2;
          return value;
        }
        return this.#decodeStringEnd(value, end, skip, chunk);
      }
      #continueDecodeStringWithLength(length, chunks, skip, type, chunk) {
        const end = this.#cursor + length;
        if (end >= chunk.length) {
          const slice = chunk.subarray(this.#cursor);
          chunks.push(slice);
          this.#cursor = chunk.length;
          return this.#continueDecodeStringWithLength.bind(this, length - slice.length, chunks, skip, type);
        }
        chunks.push(chunk.subarray(this.#cursor, end));
        const buffer = Buffer.concat(chunks);
        return this.#decodeStringEnd(type === Buffer ? buffer : buffer.toString(), end, skip, chunk);
      }
      // A length-prefixed string must be followed by \r\n. Skipping those bytes
      // blindly would hand junk to the next pending command when the server sends
      // a malformed or truncated reply, so check them (across chunks if needed).
      #decodeStringEnd(value, end, skip, chunk) {
        if (skip !== 2) {
          this.#cursor = end + skip;
          return value;
        }
        if (end + 1 < chunk.length && chunk[end] === ASCII["\r"] && chunk[end + 1] === ASCII["\n"]) {
          this.#cursor = end + 2;
          return value;
        }
        this.#cursor = end;
        return this.#decodeCRLF(value, 0, chunk);
      }
      #decodeCRLF(value, matched, chunk) {
        for (; matched < 2; matched++) {
          if (this.#cursor >= chunk.length) {
            return this.#decodeCRLF.bind(this, value, matched);
          }
          const byte = chunk[this.#cursor];
          if (byte !== (matched === 0 ? ASCII["\r"] : ASCII["\n"])) {
            throw new Error(`Expected CRLF after length-prefixed string, got byte ${byte} "${String.fromCharCode(byte)}"`);
          }
          this.#cursor++;
        }
        return value;
      }
      #decodeBlobStringWithLength(length, type, chunk) {
        return this.#decodeStringWithLength(length, 2, type, chunk);
      }
      #decodeVerbatimString(type, chunk) {
        return this.#continueDecodeVerbatimStringLength(this.#decodeUnsingedNumber.bind(this, 0), type, chunk);
      }
      #continueDecodeVerbatimStringLength(lengthCb, type, chunk) {
        const length = lengthCb(chunk);
        return typeof length === "function" ? this.#continueDecodeVerbatimStringLength.bind(this, length, type) : this.#decodeVerbatimStringWithLength(length, type, chunk);
      }
      #decodeVerbatimStringWithLength(length, type, chunk) {
        const stringLength = length - 4;
        if (type === verbatim_string_1.VerbatimString) {
          return this.#decodeVerbatimStringFormat(stringLength, chunk);
        }
        this.#cursor += 4;
        return this.#cursor >= chunk.length ? this.#decodeBlobStringWithLength.bind(this, stringLength, type) : this.#decodeBlobStringWithLength(stringLength, type, chunk);
      }
      #decodeVerbatimStringFormat(stringLength, chunk) {
        const formatCb = this.#decodeStringWithLength.bind(this, 3, 1, String);
        return this.#cursor >= chunk.length ? this.#continueDecodeVerbatimStringFormat.bind(this, stringLength, formatCb) : this.#continueDecodeVerbatimStringFormat(stringLength, formatCb, chunk);
      }
      #continueDecodeVerbatimStringFormat(stringLength, formatCb, chunk) {
        const format = formatCb(chunk);
        return typeof format === "function" ? this.#continueDecodeVerbatimStringFormat.bind(this, stringLength, format) : this.#decodeVerbatimStringWithFormat(stringLength, format, chunk);
      }
      #decodeVerbatimStringWithFormat(stringLength, format, chunk) {
        return this.#continueDecodeVerbatimStringWithFormat(format, this.#decodeBlobStringWithLength.bind(this, stringLength, String), chunk);
      }
      #continueDecodeVerbatimStringWithFormat(format, stringCb, chunk) {
        const string = stringCb(chunk);
        return typeof string === "function" ? this.#continueDecodeVerbatimStringWithFormat.bind(this, format, string) : new verbatim_string_1.VerbatimString(format, string);
      }
      #decodeSimpleError(chunk) {
        const string = this.#decodeSimpleString(String, chunk);
        return typeof string === "function" ? this.#continueDecodeSimpleError.bind(this, string) : new errors_1.SimpleError(string);
      }
      #continueDecodeSimpleError(stringCb, chunk) {
        const string = stringCb(chunk);
        return typeof string === "function" ? this.#continueDecodeSimpleError.bind(this, string) : new errors_1.SimpleError(string);
      }
      #decodeBlobError(chunk) {
        const string = this.#decodeBlobString(String, chunk);
        return typeof string === "function" ? this.#continueDecodeBlobError.bind(this, string) : new errors_1.BlobError(string);
      }
      #continueDecodeBlobError(stringCb, chunk) {
        const string = stringCb(chunk);
        return typeof string === "function" ? this.#continueDecodeBlobError.bind(this, string) : new errors_1.BlobError(string);
      }
      #decodeNestedType(typeMapping, chunk) {
        const type = chunk[this.#cursor];
        return ++this.#cursor === chunk.length ? this.#decodeNestedTypeValue.bind(this, type, typeMapping) : this.#decodeNestedTypeValue(type, typeMapping, chunk);
      }
      #decodeNestedTypeValue(type, typeMapping, chunk) {
        switch (type) {
          case exports2.RESP_TYPES.NULL:
            return this.#decodeNull();
          case exports2.RESP_TYPES.BOOLEAN:
            return this.#decodeBoolean(typeMapping[exports2.RESP_TYPES.BOOLEAN], chunk);
          case exports2.RESP_TYPES.NUMBER:
            return this.#decodeNumber(typeMapping[exports2.RESP_TYPES.NUMBER], chunk);
          case exports2.RESP_TYPES.BIG_NUMBER:
            return this.#decodeBigNumber(typeMapping[exports2.RESP_TYPES.BIG_NUMBER], chunk);
          case exports2.RESP_TYPES.DOUBLE:
            return this.#decodeDouble(typeMapping[exports2.RESP_TYPES.DOUBLE], chunk);
          case exports2.RESP_TYPES.SIMPLE_STRING:
            return this.#decodeSimpleString(typeMapping[exports2.RESP_TYPES.SIMPLE_STRING], chunk);
          case exports2.RESP_TYPES.BLOB_STRING:
            return this.#decodeBlobString(typeMapping[exports2.RESP_TYPES.BLOB_STRING], chunk);
          case exports2.RESP_TYPES.VERBATIM_STRING:
            return this.#decodeVerbatimString(typeMapping[exports2.RESP_TYPES.VERBATIM_STRING], chunk);
          case exports2.RESP_TYPES.SIMPLE_ERROR:
            return this.#decodeSimpleError(chunk);
          case exports2.RESP_TYPES.BLOB_ERROR:
            return this.#decodeBlobError(chunk);
          case exports2.RESP_TYPES.ARRAY:
            return this.#decodeArray(typeMapping, chunk);
          case exports2.RESP_TYPES.SET:
            return this.#decodeSet(typeMapping, chunk);
          case exports2.RESP_TYPES.MAP:
            return this.#decodeMap(typeMapping, chunk);
          // RESP3 attribute: the element it decorates takes its place
          case exports2.RESP_TYPES.ATTRIBUTE:
            return this.#decodeAttribute(this.#decodeMap(typeMapping, chunk), this.#decodeNestedType.bind(this, typeMapping), chunk);
          default:
            throw new Error(`Unknown RESP type ${type} "${String.fromCharCode(type)}"`);
        }
      }
      // `decodeNext` has to be the decoder for the position the attribute was found in.
      #decodeAttribute(attribute, decodeNext, chunk) {
        if (typeof attribute === "function") {
          return this.#continueDecodeAttribute.bind(this, attribute, decodeNext);
        }
        return this.#cursor >= chunk.length ? decodeNext : decodeNext(chunk);
      }
      #continueDecodeAttribute(attributeCb, decodeNext, chunk) {
        return this.#decodeAttribute(attributeCb(chunk), decodeNext, chunk);
      }
      #decodeArray(typeMapping, chunk) {
        if (chunk[this.#cursor] === ASCII["-"]) {
          this.#cursor += 4;
          return null;
        }
        return this.#decodeArrayWithLength(this.#decodeUnsingedNumber(0, chunk), typeMapping, chunk);
      }
      #decodeArrayWithLength(length, typeMapping, chunk) {
        return typeof length === "function" ? this.#continueDecodeArrayLength.bind(this, length, typeMapping) : this.#decodeArrayItems(new Array(length), 0, typeMapping, chunk);
      }
      #continueDecodeArrayLength(lengthCb, typeMapping, chunk) {
        return this.#decodeArrayWithLength(lengthCb(chunk), typeMapping, chunk);
      }
      #decodeArrayItems(array, filled, typeMapping, chunk) {
        for (let i = filled; i < array.length; i++) {
          if (this.#cursor >= chunk.length) {
            return this.#decodeArrayItems.bind(this, array, i, typeMapping);
          }
          const item = this.#decodeNestedType(typeMapping, chunk);
          if (typeof item === "function") {
            return this.#continueDecodeArrayItems.bind(this, array, i, item, typeMapping);
          }
          array[i] = item;
        }
        return array;
      }
      #continueDecodeArrayItems(array, filled, itemCb, typeMapping, chunk) {
        const item = itemCb(chunk);
        if (typeof item === "function") {
          return this.#continueDecodeArrayItems.bind(this, array, filled, item, typeMapping);
        }
        array[filled++] = item;
        return this.#decodeArrayItems(array, filled, typeMapping, chunk);
      }
      #decodeSet(typeMapping, chunk) {
        const length = this.#decodeUnsingedNumber(0, chunk);
        if (typeof length === "function") {
          return this.#continueDecodeSetLength.bind(this, length, typeMapping);
        }
        return this.#decodeSetItems(length, typeMapping, chunk);
      }
      #continueDecodeSetLength(lengthCb, typeMapping, chunk) {
        const length = lengthCb(chunk);
        return typeof length === "function" ? this.#continueDecodeSetLength.bind(this, length, typeMapping) : this.#decodeSetItems(length, typeMapping, chunk);
      }
      #decodeSetItems(length, typeMapping, chunk) {
        return typeMapping[exports2.RESP_TYPES.SET] === Set ? this.#decodeSetAsSet(/* @__PURE__ */ new Set(), length, typeMapping, chunk) : this.#decodeArrayItems(new Array(length), 0, typeMapping, chunk);
      }
      #decodeSetAsSet(set, remaining, typeMapping, chunk) {
        while (remaining > 0) {
          if (this.#cursor >= chunk.length) {
            return this.#decodeSetAsSet.bind(this, set, remaining, typeMapping);
          }
          const item = this.#decodeNestedType(typeMapping, chunk);
          if (typeof item === "function") {
            return this.#continueDecodeSetAsSet.bind(this, set, remaining, item, typeMapping);
          }
          set.add(item);
          --remaining;
        }
        return set;
      }
      #continueDecodeSetAsSet(set, remaining, itemCb, typeMapping, chunk) {
        const item = itemCb(chunk);
        if (typeof item === "function") {
          return this.#continueDecodeSetAsSet.bind(this, set, remaining, item, typeMapping);
        }
        set.add(item);
        return this.#decodeSetAsSet(set, remaining - 1, typeMapping, chunk);
      }
      #decodeMap(typeMapping, chunk) {
        const length = this.#decodeUnsingedNumber(0, chunk);
        if (typeof length === "function") {
          return this.#continueDecodeMapLength.bind(this, length, typeMapping);
        }
        return this.#decodeMapItems(length, typeMapping, chunk);
      }
      #continueDecodeMapLength(lengthCb, typeMapping, chunk) {
        const length = lengthCb(chunk);
        return typeof length === "function" ? this.#continueDecodeMapLength.bind(this, length, typeMapping) : this.#decodeMapItems(length, typeMapping, chunk);
      }
      #decodeMapItems(length, typeMapping, chunk) {
        switch (typeMapping[exports2.RESP_TYPES.MAP]) {
          case Map:
            return this.#decodeMapAsMap(/* @__PURE__ */ new Map(), length, typeMapping, chunk);
          case Array:
            return this.#decodeArrayItems(new Array(length * 2), 0, typeMapping, chunk);
          default:
            return this.#decodeMapAsObject({}, length, typeMapping, chunk);
        }
      }
      #decodeMapAsMap(map, remaining, typeMapping, chunk) {
        while (remaining > 0) {
          if (this.#cursor >= chunk.length) {
            return this.#decodeMapAsMap.bind(this, map, remaining, typeMapping);
          }
          const key = this.#decodeMapKey(typeMapping, chunk);
          if (typeof key === "function") {
            return this.#continueDecodeMapKey.bind(this, map, remaining, key, typeMapping);
          }
          if (this.#cursor >= chunk.length) {
            return this.#continueDecodeMapValue.bind(this, map, remaining, key, this.#decodeNestedType.bind(this, typeMapping), typeMapping);
          }
          const value = this.#decodeNestedType(typeMapping, chunk);
          if (typeof value === "function") {
            return this.#continueDecodeMapValue.bind(this, map, remaining, key, value, typeMapping);
          }
          map.set(key, value);
          --remaining;
        }
        return map;
      }
      #decodeMapKey(typeMapping, chunk) {
        const type = chunk[this.#cursor];
        return ++this.#cursor === chunk.length ? this.#decodeMapKeyValue.bind(this, type, typeMapping) : this.#decodeMapKeyValue(type, typeMapping, chunk);
      }
      #decodeMapKeyValue(type, typeMapping, chunk) {
        switch (type) {
          // decode simple string map key as string (and not as buffer)
          case exports2.RESP_TYPES.SIMPLE_STRING:
            return this.#decodeSimpleString(String, chunk);
          // decode blob string map key as string (and not as buffer)
          case exports2.RESP_TYPES.BLOB_STRING:
            return this.#decodeBlobString(String, chunk);
          // RESP3 attribute: resume on the key path so the key is still forced to a string
          case exports2.RESP_TYPES.ATTRIBUTE:
            return this.#decodeAttribute(this.#decodeMap(typeMapping, chunk), this.#decodeMapKey.bind(this, typeMapping), chunk);
          default:
            return this.#decodeNestedTypeValue(type, typeMapping, chunk);
        }
      }
      #continueDecodeMapKey(map, remaining, keyCb, typeMapping, chunk) {
        const key = keyCb(chunk);
        if (typeof key === "function") {
          return this.#continueDecodeMapKey.bind(this, map, remaining, key, typeMapping);
        }
        if (this.#cursor >= chunk.length) {
          return this.#continueDecodeMapValue.bind(this, map, remaining, key, this.#decodeNestedType.bind(this, typeMapping), typeMapping);
        }
        const value = this.#decodeNestedType(typeMapping, chunk);
        if (typeof value === "function") {
          return this.#continueDecodeMapValue.bind(this, map, remaining, key, value, typeMapping);
        }
        map.set(key, value);
        return this.#decodeMapAsMap(map, remaining - 1, typeMapping, chunk);
      }
      #continueDecodeMapValue(map, remaining, key, valueCb, typeMapping, chunk) {
        const value = valueCb(chunk);
        if (typeof value === "function") {
          return this.#continueDecodeMapValue.bind(this, map, remaining, key, value, typeMapping);
        }
        map.set(key, value);
        return this.#decodeMapAsMap(map, remaining - 1, typeMapping, chunk);
      }
      #decodeMapAsObject(object, remaining, typeMapping, chunk) {
        while (remaining > 0) {
          if (this.#cursor >= chunk.length) {
            return this.#decodeMapAsObject.bind(this, object, remaining, typeMapping);
          }
          const key = this.#decodeMapKey(typeMapping, chunk);
          if (typeof key === "function") {
            return this.#continueDecodeMapAsObjectKey.bind(this, object, remaining, key, typeMapping);
          }
          if (this.#cursor >= chunk.length) {
            return this.#continueDecodeMapAsObjectValue.bind(this, object, remaining, key, this.#decodeNestedType.bind(this, typeMapping), typeMapping);
          }
          const value = this.#decodeNestedType(typeMapping, chunk);
          if (typeof value === "function") {
            return this.#continueDecodeMapAsObjectValue.bind(this, object, remaining, key, value, typeMapping);
          }
          if (key === "__proto__" || key === "constructor") {
            Object.defineProperty(object, key, {
              value,
              configurable: true,
              enumerable: true,
              writable: true
            });
          } else {
            object[key] = value;
          }
          --remaining;
        }
        return object;
      }
      #continueDecodeMapAsObjectKey(object, remaining, keyCb, typeMapping, chunk) {
        const key = keyCb(chunk);
        if (typeof key === "function") {
          return this.#continueDecodeMapAsObjectKey.bind(this, object, remaining, key, typeMapping);
        }
        if (this.#cursor >= chunk.length) {
          return this.#continueDecodeMapAsObjectValue.bind(this, object, remaining, key, this.#decodeNestedType.bind(this, typeMapping), typeMapping);
        }
        const value = this.#decodeNestedType(typeMapping, chunk);
        if (typeof value === "function") {
          return this.#continueDecodeMapAsObjectValue.bind(this, object, remaining, key, value, typeMapping);
        }
        if (key === "__proto__" || key === "constructor") {
          Object.defineProperty(object, key, {
            value,
            configurable: true,
            enumerable: true,
            writable: true
          });
        } else {
          object[key] = value;
        }
        return this.#decodeMapAsObject(object, remaining - 1, typeMapping, chunk);
      }
      #continueDecodeMapAsObjectValue(object, remaining, key, valueCb, typeMapping, chunk) {
        const value = valueCb(chunk);
        if (typeof value === "function") {
          return this.#continueDecodeMapAsObjectValue.bind(this, object, remaining, key, value, typeMapping);
        }
        if (key === "__proto__" || key === "constructor") {
          Object.defineProperty(object, key, {
            value,
            configurable: true,
            enumerable: true,
            writable: true
          });
        } else {
          object[key] = value;
        }
        return this.#decodeMapAsObject(object, remaining - 1, typeMapping, chunk);
      }
    };
    exports2.Decoder = Decoder;
    _a = Decoder;
  }
});

// node_modules/ioredis/built/maintNotifications/types.js
var require_types = __commonJS({
  "node_modules/ioredis/built/maintNotifications/types.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.MaintenanceNotificationType = void 0;
    exports2.MaintenanceNotificationType = {
      MOVING: "MOVING",
      MIGRATING: "MIGRATING",
      MIGRATED: "MIGRATED",
      FAILING_OVER: "FAILING_OVER",
      FAILED_OVER: "FAILED_OVER"
    };
  }
});

// node_modules/ioredis/built/maintNotifications/parser.js
var require_parser = __commonJS({
  "node_modules/ioredis/built/maintNotifications/parser.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.parseMaintenanceNotification = void 0;
    var net_1 = require("net");
    var utils_1 = require_utils2();
    var types_1 = require_types();
    var debug = (0, utils_1.Debug)("maintenance");
    var maintenanceNotificationTypes = new Set(Object.values(types_1.MaintenanceNotificationType));
    function parseMaintenanceNotification(push, parsedType) {
      if (!Array.isArray(push) || push.length === 0) {
        return null;
      }
      const type = parsedType ?? parseString(push[0]);
      if (!type || !isMaintenanceNotificationType(type)) {
        return null;
      }
      const notification = parseKnownNotification(type, push);
      if (!notification) {
        debug('ignore malformed maintenance push "%s"', type);
      }
      return notification;
    }
    exports2.parseMaintenanceNotification = parseMaintenanceNotification;
    function parseKnownNotification(type, push) {
      const sequenceNumber = parseInteger(push[1]);
      if (sequenceNumber === null) {
        return null;
      }
      switch (type) {
        case types_1.MaintenanceNotificationType.MOVING: {
          if (push.length !== 3 && push.length !== 4) {
            return null;
          }
          const timeSeconds = parseInteger(push[2]);
          const endpoint = push.length === 3 ? null : parseMaintenanceEndpoint(push[3]);
          if (timeSeconds === null || endpoint === void 0) {
            return null;
          }
          return { type, sequenceNumber, timeSeconds, endpoint };
        }
        case types_1.MaintenanceNotificationType.MIGRATING:
        case types_1.MaintenanceNotificationType.FAILING_OVER: {
          if (push.length !== 3 && push.length !== 4) {
            return null;
          }
          const timeSeconds = parseInteger(push[2]);
          if (timeSeconds === null) {
            return null;
          }
          const shardIds = push.length === 4 ? parseShardIds(push[3]) : void 0;
          return shardIds ? { type, sequenceNumber, timeSeconds, shardIds } : { type, sequenceNumber, timeSeconds };
        }
        case types_1.MaintenanceNotificationType.MIGRATED:
        case types_1.MaintenanceNotificationType.FAILED_OVER: {
          if (push.length !== 2 && push.length !== 3) {
            return null;
          }
          const shardIds = push.length === 3 ? parseShardIds(push[2]) : void 0;
          return shardIds ? { type, sequenceNumber, shardIds } : { type, sequenceNumber };
        }
      }
    }
    function parseShardIds(value) {
      const raw = parseString(value);
      if (!raw) {
        return void 0;
      }
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.every((id) => typeof id === "string" || typeof id === "number")) {
          return parsed.map(String);
        }
      } catch {
      }
      return void 0;
    }
    function isMaintenanceNotificationType(value) {
      return maintenanceNotificationTypes.has(value);
    }
    function parseString(value) {
      if (typeof value === "string") {
        return value;
      }
      if (Buffer.isBuffer(value)) {
        return value.toString();
      }
      return null;
    }
    function parseInteger(value) {
      let parsed;
      if (typeof value === "number") {
        parsed = value;
      } else {
        const stringValue = parseString(value);
        if (!stringValue || !/^-?\d+$/.test(stringValue)) {
          return null;
        }
        parsed = Number(stringValue);
      }
      if (!Number.isSafeInteger(parsed) || parsed < 0) {
        return null;
      }
      return parsed;
    }
    function parseMaintenanceEndpoint(value) {
      if (value === null) {
        return null;
      }
      const endpoint = parseString(value);
      if (!endpoint) {
        return void 0;
      }
      if (endpoint.startsWith("[")) {
        const match = /^\[([^\]]+)\]:(\d+)$/.exec(endpoint);
        if (!match || (0, net_1.isIP)(match[1]) !== 6) {
          return void 0;
        }
        const port2 = parsePort(match[2]);
        return port2 === null ? void 0 : { host: match[1], port: port2 };
      }
      const separator = endpoint.lastIndexOf(":");
      if (separator <= 0 || separator === endpoint.length - 1) {
        return void 0;
      }
      const host = endpoint.slice(0, separator);
      const port = parsePort(endpoint.slice(separator + 1));
      if (port === null || !isValidHost(host)) {
        return void 0;
      }
      return { host, port };
    }
    function parsePort(value) {
      if (!/^\d+$/.test(value)) {
        return null;
      }
      const port = Number(value);
      return Number.isInteger(port) && port >= 1 && port <= 65535 ? port : null;
    }
    function isValidHost(host) {
      if ((0, net_1.isIP)(host) !== 0) {
        return true;
      }
      if (/^[\d.]+$/.test(host)) {
        return false;
      }
      if (host.length > 253 || host.endsWith(".")) {
        return false;
      }
      return host.split(".").every((label) => label.length > 0 && label.length <= 63 && /^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/.test(label));
    }
  }
});

// node_modules/ioredis/built/maintNotifications/index.js
var require_maintNotifications = __commonJS({
  "node_modules/ioredis/built/maintNotifications/index.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.getMaintNotificationsHandshakeCommand = exports2.resolveMaintEndpointType = exports2.isPrivateAddress = exports2.MaintenanceNotificationType = exports2.parseMaintenanceNotification = void 0;
    var net_1 = require("net");
    var utils_1 = require_utils2();
    var parser_1 = require_parser();
    Object.defineProperty(exports2, "parseMaintenanceNotification", { enumerable: true, get: function() {
      return parser_1.parseMaintenanceNotification;
    } });
    var types_1 = require_types();
    Object.defineProperty(exports2, "MaintenanceNotificationType", { enumerable: true, get: function() {
      return types_1.MaintenanceNotificationType;
    } });
    function isPrivateIPv4(address) {
      const octets = address.split(".").map(Number);
      return octets[0] === 10 || octets[0] === 127 || octets[0] === 169 && octets[1] === 254 || octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31 || octets[0] === 192 && octets[1] === 168 || octets[0] === 100 && octets[1] >= 64 && octets[1] <= 127;
    }
    function isPrivateAddress(address) {
      const normalized = address.toLowerCase();
      const mappedIPv4Prefix = "::ffff:";
      if (normalized.startsWith(mappedIPv4Prefix)) {
        const mappedAddress = normalized.slice(mappedIPv4Prefix.length);
        if ((0, net_1.isIP)(mappedAddress) === 4) {
          return isPrivateIPv4(mappedAddress);
        }
      }
      const version = (0, net_1.isIP)(normalized);
      if (version === 4) {
        return isPrivateIPv4(normalized);
      }
      if (version === 6) {
        return normalized === "::1" || normalized.startsWith("fc") || normalized.startsWith("fd") || normalized.startsWith("fe80:");
      }
      return false;
    }
    exports2.isPrivateAddress = isPrivateAddress;
    function resolveMaintEndpointType(endpointType, address, tlsEnabled) {
      if (endpointType !== "auto") {
        return endpointType;
      }
      const internal = address ? isPrivateAddress(address) : false;
      if (tlsEnabled) {
        return internal ? "internal-fqdn" : "external-fqdn";
      }
      return internal ? "internal-ip" : "external-ip";
    }
    exports2.resolveMaintEndpointType = resolveMaintEndpointType;
    function getMaintNotificationsHandshakeCommand(redis2) {
      if (redis2.options.maintNotifications === "disabled") {
        return null;
      }
      if (redis2.condition.protocol !== 3) {
        return null;
      }
      let address = redis2.stream?.remoteAddress;
      if (!address && (0, net_1.isIP)(redis2.options.host)) {
        address = redis2.options.host;
      }
      const endpointType = resolveMaintEndpointType(redis2.options.maintEndpointType, address, Boolean(redis2.options.tls));
      return {
        kind: "maint_notifications",
        send: () => redis2.client("MAINT_NOTIFICATIONS", "ON", "moving-endpoint-type", endpointType),
        errorHandler: redis2.options.maintNotifications === "auto" ? utils_1.noop : void 0
      };
    }
    exports2.getMaintNotificationsHandshakeCommand = getMaintNotificationsHandshakeCommand;
  }
});

// node_modules/ioredis/built/utils/diagnostics.js
var require_diagnostics = __commonJS({
  "node_modules/ioredis/built/utils/diagnostics.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.createDiagnosticChannel = void 0;
    var diagnosticsChannel = (() => {
      try {
        return "getBuiltinModule" in process ? process.getBuiltinModule("node:diagnostics_channel") : require("node:diagnostics_channel");
      } catch {
        return void 0;
      }
    })();
    var noopChannel = {
      hasSubscribers: false,
      publish() {
      }
    };
    function createDiagnosticChannel(name) {
      return diagnosticsChannel?.channel(name) ?? noopChannel;
    }
    exports2.createDiagnosticChannel = createDiagnosticChannel;
  }
});

// node_modules/ioredis/built/DataHandler.js
var require_DataHandler = __commonJS({
  "node_modules/ioredis/built/DataHandler.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.COMMAND_QUEUE_DRAINED = void 0;
    var Command_1 = require_Command();
    var utils_1 = require_utils2();
    var SubscriptionSet_1 = require_SubscriptionSet();
    var decoder_1 = require_decoder();
    var maintNotifications_1 = require_maintNotifications();
    var diagnostics_1 = require_diagnostics();
    var debug = (0, utils_1.Debug)("dataHandler");
    exports2.COMMAND_QUEUE_DRAINED = /* @__PURE__ */ Symbol("ioredis:commandQueueDrained");
    var maintenanceChannel = (0, diagnostics_1.createDiagnosticChannel)("ioredis:maintenance");
    var DataHandler = class {
      constructor(redis2, parserOptions) {
        this.redis = redis2;
        const typeMapping = getParserTypeMapping(parserOptions);
        const decoder = new decoder_1.Decoder({
          getTypeMapping: () => typeMapping,
          onReply: (reply) => {
            this.dispatch(() => this.returnReply(reply));
          },
          onErrorReply: (err) => {
            this.dispatch(() => this.returnError(err));
          },
          onPush: (reply) => {
            this.dispatch(() => this.returnPush(reply));
          }
        });
        this.onData = (data) => {
          try {
            decoder.write(data);
          } catch (err) {
            this.returnFatalError(err);
          }
        };
        this.rebind(redis2, parserOptions.onMaintenanceNotification);
      }
      /**
       * Attaches to a new owner after the previous stream listeners were removed.
       * Keep the decoder and its callbacks intact: an unfinished frame may have
       * captured a callback that must dispatch through this handler's new owner.
       */
      rebind(redis2, onMaintenanceNotification) {
        this.redis = redis2;
        this.onMaintenanceNotification = onMaintenanceNotification;
        redis2.stream.prependListener("data", this.onData);
        redis2.stream.resume();
      }
      // Rethrows user listener/transformer exceptions asynchronously so they
      // surface as uncaught exceptions (as with redis-parser in v5) instead of
      // unwinding the decoder mid-parse and tearing down the connection as a
      // fatal protocol error.
      dispatch(fn) {
        try {
          fn();
        } catch (err) {
          process.nextTick(() => {
            throw err;
          });
        }
      }
      returnFatalError(err) {
        err.message += ". Please report this.";
        this.redis.recoverFromFatalError(err, err, { offlineQueue: false });
      }
      returnError(err) {
        const item = this.shiftCommand(err);
        if (!item) {
          return;
        }
        err.command = {
          name: item.command.name,
          args: Command_1.default.redactSensitiveArgs(item.command.name, item.command.args)
        };
        const isMovedSsubscribe = item.command.name === "ssubscribe" && err.message.startsWith("MOVED ");
        if (isMovedSsubscribe) {
          this.redis.emit("moved");
        }
        this.redis.handleReconnection(err, item);
      }
      returnReply(reply) {
        if (this.handleMonitorReply(reply)) {
          return;
        }
        if (this.redis.condition.protocol !== 3 && this.handleSubscriberReply(reply)) {
          return;
        }
        const item = this.shiftCommand(reply);
        if (!item) {
          return;
        }
        if (Command_1.default.checkFlag("ENTER_SUBSCRIBER_MODE", item.command.name)) {
          this.redis.condition.subscriber = new SubscriptionSet_1.default();
          this.redis.condition.subscriber.add(item.command.name, reply[1]);
          if (!fillSubCommand(item.command, reply[2])) {
            this.redis.commandQueue.unshift(item);
          }
        } else if (Command_1.default.checkFlag("EXIT_SUBSCRIBER_MODE", item.command.name)) {
          if (!fillUnsubCommand(item.command, reply[2])) {
            this.redis.commandQueue.unshift(item);
          }
        } else {
          if (item.command.name === "monitor" && this.redis.mode === "monitor") {
            this.redis.status = "monitoring";
          }
          item.command.resolve(reply);
        }
      }
      returnPush(reply) {
        if (!Array.isArray(reply) || reply.length === 0) {
          return;
        }
        const replyTypeValue = reply[0];
        const replyType = typeof replyTypeValue === "string" || Buffer.isBuffer(replyTypeValue) ? replyTypeValue.toString() : null;
        if (!replyType) {
          return;
        }
        const maintenanceNotification = (0, maintNotifications_1.parseMaintenanceNotification)(reply, replyType);
        if (maintenanceNotification) {
          this.handleMaintenanceNotification(maintenanceNotification);
          return;
        }
        debug('receive push "%s"', replyType);
        switch (replyType) {
          case "message":
          case "pmessage":
          case "smessage":
            this.handleSubscriberReply(reply);
            break;
          case "ssubscribe":
          case "subscribe":
          case "psubscribe": {
            if (!this.redis.condition.subscriber) {
              this.redis.condition.subscriber = new SubscriptionSet_1.default();
            }
            const channel = reply[1];
            this.redis.condition.subscriber.add(replyType, channel);
            const item = this.shiftCommand(reply);
            if (!item) {
              return;
            }
            if (!fillSubCommand(item.command, reply[2])) {
              this.redis.commandQueue.unshift(item);
            }
            break;
          }
          case "sunsubscribe":
          case "unsubscribe":
          case "punsubscribe": {
            const count = reply[2];
            if (this.redis.condition.subscriber) {
              const channel = reply[1] == null ? null : reply[1];
              if (channel !== null) {
                this.redis.condition.subscriber.del(replyType, channel);
              }
              leaveSubscriberModeIfDone(this.redis.condition, count);
            }
            if (this.handleUnsolicitedUnsubscribe(replyType)) {
              return;
            }
            const item = this.shiftCommand(reply);
            if (!item) {
              return;
            }
            if (!fillUnsubCommand(item.command, count, this.redis.condition)) {
              this.redis.commandQueue.unshift(item);
            }
            break;
          }
        }
      }
      handleMaintenanceNotification(notification) {
        maintenanceChannel.publish(notification);
        const handler = this.onMaintenanceNotification;
        if (!handler) {
          return;
        }
        try {
          void Promise.resolve(handler(notification)).catch((err) => {
            this.reportMaintenanceError(err);
          });
        } catch (err) {
          this.reportMaintenanceError(err);
        }
      }
      reportMaintenanceError(err) {
        this.dispatch(() => this.redis.silentEmit("error", (0, utils_1.toError)(err)));
      }
      // Cluster sends unsolicited `sunsubscribe` pushes on slot migration; those
      // answer no queued command, so shifting the queue head would resolve an
      // unrelated in-flight command. Detected via a non-matching queue head, and
      // `sunsubscribe` reuses the ssubscribe-MOVED recovery path.
      handleUnsolicitedUnsubscribe(replyType) {
        const head = this.redis.commandQueue.peekFront();
        if (head && head.command.name.toLowerCase() === replyType) {
          return false;
        }
        if (replyType === "sunsubscribe") {
          this.redis.emit("moved");
        }
        return true;
      }
      handleSubscriberReply(reply) {
        if (!this.redis.condition.subscriber) {
          return false;
        }
        const replyType = Array.isArray(reply) ? reply[0].toString() : null;
        debug('receive reply "%s" in subscriber mode', replyType);
        switch (replyType) {
          case "message":
            if (this.redis.listeners("message").length > 0) {
              this.redis.emit("message", reply[1].toString(), reply[2] ? reply[2].toString() : "");
            }
            this.redis.emit("messageBuffer", reply[1], reply[2]);
            break;
          case "pmessage": {
            const pattern = reply[1].toString();
            if (this.redis.listeners("pmessage").length > 0) {
              this.redis.emit("pmessage", pattern, reply[2].toString(), reply[3].toString());
            }
            this.redis.emit("pmessageBuffer", pattern, reply[2], reply[3]);
            break;
          }
          case "smessage": {
            if (this.redis.listeners("smessage").length > 0) {
              this.redis.emit("smessage", reply[1].toString(), reply[2] ? reply[2].toString() : "");
            }
            this.redis.emit("smessageBuffer", reply[1], reply[2]);
            break;
          }
          case "ssubscribe":
          case "subscribe":
          case "psubscribe": {
            const channel = reply[1];
            this.redis.condition.subscriber.add(replyType, channel);
            const item = this.shiftCommand(reply);
            if (!item) {
              return;
            }
            if (!fillSubCommand(item.command, reply[2])) {
              this.redis.commandQueue.unshift(item);
            }
            break;
          }
          case "sunsubscribe":
          case "unsubscribe":
          case "punsubscribe": {
            const channel = reply[1] == null ? null : reply[1];
            if (channel !== null) {
              this.redis.condition.subscriber.del(replyType, channel);
            }
            const count = reply[2];
            leaveSubscriberModeIfDone(this.redis.condition, count);
            if (this.handleUnsolicitedUnsubscribe(replyType)) {
              break;
            }
            const item = this.shiftCommand(reply);
            if (!item) {
              return;
            }
            if (!fillUnsubCommand(item.command, count, this.redis.condition)) {
              this.redis.commandQueue.unshift(item);
            }
            break;
          }
          default: {
            const item = this.shiftCommand(reply);
            if (!item) {
              return;
            }
            item.command.resolve(reply);
          }
        }
        return true;
      }
      handleMonitorReply(reply) {
        if (this.redis.status !== "monitoring") {
          return false;
        }
        const replyStr = reply.toString();
        if (replyStr === "OK") {
          return false;
        }
        const len = replyStr.indexOf(" ");
        const timestamp = replyStr.slice(0, len);
        const argIndex = replyStr.indexOf('"');
        const args = replyStr.slice(argIndex + 1, -1).split('" "').map((elem) => elem.replace(/\\"/g, '"'));
        const dbAndSource = replyStr.slice(len + 2, argIndex - 2).split(" ");
        this.redis.emit("monitor", timestamp, args, dbAndSource[1], dbAndSource[0]);
        return true;
      }
      shiftCommand(reply) {
        const item = this.redis.commandQueue.shift();
        if (!item) {
          const message = "Command queue state error. If you can reproduce this, please report it.";
          const error = new Error(message + (reply instanceof Error ? ` Last error: ${reply.message}` : ` Last reply: ${reply.toString()}`));
          this.redis.emit("error", error);
          return null;
        }
        if (this.redis.commandQueue.length === 0 && this.redis.listenerCount(exports2.COMMAND_QUEUE_DRAINED) > 0) {
          process.nextTick(() => {
            if (this.redis.commandQueue.length === 0) {
              this.redis.emit(exports2.COMMAND_QUEUE_DRAINED);
            }
          });
        }
        return item;
      }
    };
    exports2.default = DataHandler;
    function leaveSubscriberModeIfDone(condition, count) {
      const remaining = Number(count);
      const subscriber = condition.subscriber;
      if (subscriber.isEmpty() && !(remaining > 0)) {
        condition.subscriber = false;
      }
    }
    var legacyTypeMapping = {
      [decoder_1.RESP_TYPES.SIMPLE_STRING]: Buffer,
      [decoder_1.RESP_TYPES.BLOB_STRING]: Buffer,
      [decoder_1.RESP_TYPES.VERBATIM_STRING]: Buffer,
      [decoder_1.RESP_TYPES.BIG_NUMBER]: String,
      // RESP2 represented doubles as bulk strings and booleans as `1`/`0`
      // integers. Decode doubles to Buffer (like blob strings, so `replyEncoding`
      // still chooses string-vs-buffer per command) and booleans to numbers, so
      // RESP3 replies match the classic RESP2 shape.
      [decoder_1.RESP_TYPES.DOUBLE]: Buffer,
      [decoder_1.RESP_TYPES.BOOLEAN]: Number,
      [decoder_1.RESP_TYPES.MAP]: Array,
      [decoder_1.RESP_TYPES.SET]: Array
    };
    var resp3TypeMapping = {
      [decoder_1.RESP_TYPES.SIMPLE_STRING]: Buffer,
      [decoder_1.RESP_TYPES.BLOB_STRING]: Buffer,
      [decoder_1.RESP_TYPES.VERBATIM_STRING]: Buffer,
      [decoder_1.RESP_TYPES.BIG_NUMBER]: String,
      [decoder_1.RESP_TYPES.SET]: Array
    };
    function getParserTypeMapping(parserOptions) {
      const base = parserOptions.replyMapping === "resp3" ? resp3TypeMapping : legacyTypeMapping;
      return parserOptions.stringNumbers ? { ...base, [decoder_1.RESP_TYPES.NUMBER]: String, [decoder_1.RESP_TYPES.DOUBLE]: String } : base;
    }
    var remainingRepliesMap = /* @__PURE__ */ new WeakMap();
    function fillSubCommand(command, count) {
      let remainingReplies = remainingRepliesMap.has(command) ? remainingRepliesMap.get(command) : command.args.length;
      remainingReplies -= 1;
      if (remainingReplies <= 0) {
        command.resolve(count);
        remainingRepliesMap.delete(command);
        return true;
      }
      remainingRepliesMap.set(command, remainingReplies);
      return false;
    }
    function fillUnsubCommand(command, count, condition) {
      let remainingReplies = remainingRepliesMap.has(command) ? remainingRepliesMap.get(command) : command.args.length;
      if (remainingReplies === 0) {
        const subscriber = condition?.subscriber;
        if (Number(count) === 0 || subscriber && subscriber.size(command.name.toLowerCase()) === 0) {
          remainingRepliesMap.delete(command);
          command.resolve(count);
          return true;
        }
        return false;
      }
      remainingReplies -= 1;
      if (remainingReplies <= 0) {
        command.resolve(count);
        return true;
      }
      remainingRepliesMap.set(command, remainingReplies);
      return false;
    }
  }
});

// node_modules/ioredis/built/connectors/AbstractConnector.js
var require_AbstractConnector = __commonJS({
  "node_modules/ioredis/built/connectors/AbstractConnector.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var utils_1 = require_utils2();
    var debug = (0, utils_1.Debug)("AbstractConnector");
    var AbstractConnector = class {
      constructor(disconnectTimeout) {
        this.connecting = false;
        this.disconnectTimeout = disconnectTimeout;
      }
      check(info) {
        return true;
      }
      disconnect() {
        this.connecting = false;
        if (this.stream) {
          const stream = this.stream;
          const timeout = setTimeout(() => {
            debug("stream %s:%s still open, destroying it", stream.remoteAddress, stream.remotePort);
            stream.destroy();
          }, this.disconnectTimeout);
          stream.on("close", () => clearTimeout(timeout));
          stream.end();
        }
      }
    };
    exports2.default = AbstractConnector;
  }
});

// node_modules/ioredis/built/connectors/StandaloneConnector.js
var require_StandaloneConnector = __commonJS({
  "node_modules/ioredis/built/connectors/StandaloneConnector.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var net_1 = require("net");
    var tls_1 = require("tls");
    var utils_1 = require_utils2();
    var AbstractConnector_1 = require_AbstractConnector();
    var StandaloneConnector = class extends AbstractConnector_1.default {
      constructor(options) {
        super(options.disconnectTimeout);
        this.options = options;
      }
      connect(_) {
        const { options } = this;
        this.connecting = true;
        let connectionOptions;
        if ("path" in options && options.path) {
          connectionOptions = {
            path: options.path
          };
        } else {
          connectionOptions = {};
          if ("port" in options && options.port != null) {
            connectionOptions.port = options.port;
          }
          if ("host" in options && options.host != null) {
            connectionOptions.host = options.host;
          }
          if ("family" in options && options.family != null) {
            connectionOptions.family = options.family;
          }
        }
        if (options.tls) {
          Object.assign(connectionOptions, options.tls);
        }
        return new Promise((resolve, reject) => {
          process.nextTick(() => {
            if (!this.connecting) {
              reject(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG));
              return;
            }
            try {
              if (options.tls) {
                this.stream = (0, tls_1.connect)(connectionOptions);
              } else {
                this.stream = (0, net_1.createConnection)(connectionOptions);
              }
            } catch (err) {
              reject(err);
              return;
            }
            this.stream.once("error", (err) => {
              this.firstError = err;
            });
            resolve(this.stream);
          });
        });
      }
    };
    exports2.default = StandaloneConnector;
  }
});

// node_modules/ioredis/built/connectors/SentinelConnector/SentinelIterator.js
var require_SentinelIterator = __commonJS({
  "node_modules/ioredis/built/connectors/SentinelConnector/SentinelIterator.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    function isSentinelEql(a, b) {
      return (a.host || "127.0.0.1") === (b.host || "127.0.0.1") && (a.port || 26379) === (b.port || 26379);
    }
    var SentinelIterator = class _SentinelIterator {
      constructor(sentinels) {
        this.cursor = 0;
        this.sentinels = sentinels.slice(0);
      }
      next() {
        const done = this.cursor >= this.sentinels.length;
        return { done, value: done ? void 0 : this.sentinels[this.cursor++] };
      }
      clone() {
        const iterator = new _SentinelIterator(this.sentinels);
        iterator.cursor = this.cursor;
        return iterator;
      }
      rotateToCursor() {
        if (this.cursor > 0 && this.cursor < this.sentinels.length) {
          this.sentinels.unshift(...this.sentinels.splice(this.cursor));
        }
        this.cursor = 0;
      }
      reset(moveCurrentEndpointToFirst) {
        if (moveCurrentEndpointToFirst && this.sentinels.length > 1 && this.cursor !== 1) {
          this.sentinels.unshift(...this.sentinels.splice(this.cursor - 1));
        }
        this.cursor = 0;
      }
      add(sentinel) {
        for (let i = 0; i < this.sentinels.length; i++) {
          if (isSentinelEql(sentinel, this.sentinels[i])) {
            return false;
          }
        }
        this.sentinels.push(sentinel);
        return true;
      }
      toString() {
        return `${JSON.stringify(this.sentinels)} @${this.cursor}`;
      }
    };
    exports2.default = SentinelIterator;
  }
});

// node_modules/ioredis/built/connectors/SentinelConnector/FailoverDetector.js
var require_FailoverDetector = __commonJS({
  "node_modules/ioredis/built/connectors/SentinelConnector/FailoverDetector.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.FailoverDetector = void 0;
    var utils_1 = require_utils2();
    var debug = (0, utils_1.Debug)("FailoverDetector");
    var CHANNEL_NAME = "+switch-master";
    var FailoverDetector = class {
      // sentinels can't be used for regular commands after this
      constructor(connector, sentinels, masterName) {
        this.isDisconnected = false;
        this.isCleanedUp = false;
        this.connector = connector;
        this.sentinels = sentinels;
        this.masterName = masterName;
      }
      cleanup() {
        if (this.isCleanedUp) {
          return;
        }
        this.isCleanedUp = true;
        this.isDisconnected = true;
        for (const sentinel of this.sentinels) {
          sentinel.client.disconnect();
        }
      }
      async subscribe() {
        debug("Starting FailoverDetector");
        const promises = [];
        for (const sentinel of this.sentinels) {
          const promise = sentinel.client.subscribe(CHANNEL_NAME).catch((err) => {
            debug("Failed to subscribe to failover messages on sentinel %s:%s (%s)", sentinel.address.host || "127.0.0.1", sentinel.address.port || 26739, err.message);
          });
          promises.push(promise);
          sentinel.client.on("message", (channel, message) => {
            if (!this.isDisconnected && channel === CHANNEL_NAME && // "<master-name> <old-ip> <old-port> <new-ip> <new-port>", and a
            // master name may contain spaces
            message.split(" ").slice(0, -4).join(" ") === this.masterName) {
              this.disconnect();
            }
          });
        }
        await Promise.all(promises);
      }
      disconnect() {
        this.isDisconnected = true;
        debug("Failover detected, disconnecting");
        this.connector.disconnect();
      }
    };
    exports2.FailoverDetector = FailoverDetector;
  }
});

// node_modules/ioredis/built/connectors/SentinelConnector/index.js
var require_SentinelConnector = __commonJS({
  "node_modules/ioredis/built/connectors/SentinelConnector/index.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.SentinelIterator = void 0;
    var net_1 = require("net");
    var utils_1 = require_utils2();
    var tls_1 = require("tls");
    var SentinelIterator_1 = require_SentinelIterator();
    exports2.SentinelIterator = SentinelIterator_1.default;
    var AbstractConnector_1 = require_AbstractConnector();
    var Redis_1 = require_Redis();
    var FailoverDetector_1 = require_FailoverDetector();
    var debug = (0, utils_1.Debug)("SentinelConnector");
    var SentinelConnector = class extends AbstractConnector_1.default {
      constructor(options) {
        super(options.disconnectTimeout);
        this.options = options;
        this.emitter = null;
        this.failoverDetector = null;
        if (!this.options.sentinels.length) {
          throw new Error("Requires at least one sentinel to connect to.");
        }
        if (!this.options.name) {
          throw new Error("Requires the name of master.");
        }
        this.sentinelIterator = new SentinelIterator_1.default(this.options.sentinels);
      }
      check(info) {
        const expectedRole = this.options.role === "slave-master" ? this.resolvedRole : this.options.role;
        const roleMatches = !info.role || expectedRole === info.role;
        if (!roleMatches) {
          debug("role invalid, expected %s, but got %s", expectedRole, info.role);
        }
        return roleMatches;
      }
      disconnect() {
        super.disconnect();
        if (this.failoverDetector) {
          this.failoverDetector.cleanup();
        }
      }
      connect(eventEmitter) {
        this.connecting = true;
        this.retryAttempts = 0;
        this.sentinelIterator.rotateToCursor();
        let lastError;
        let masterFallback = false;
        const noEligibleSlaveSentinels = /* @__PURE__ */ new Set();
        const connectToNext = async () => {
          const endpoint = this.sentinelIterator.next();
          if (endpoint.done) {
            this.sentinelIterator.reset(false);
            if (this.options.role === "slave-master" && !masterFallback && noEligibleSlaveSentinels.size > 0) {
              masterFallback = true;
              return null;
            }
            masterFallback = false;
            noEligibleSlaveSentinels.clear();
            const retryDelay = typeof this.options.sentinelRetryStrategy === "function" ? this.options.sentinelRetryStrategy(++this.retryAttempts) : null;
            let errorMsg = typeof retryDelay !== "number" ? "All sentinels are unreachable and retry is disabled." : `All sentinels are unreachable. Retrying from scratch after ${retryDelay}ms.`;
            if (lastError) {
              errorMsg += ` Last error: ${lastError.message}`;
            }
            debug(errorMsg);
            const error = new Error(errorMsg);
            if (typeof retryDelay === "number") {
              eventEmitter("error", error);
              await new Promise((resolve) => setTimeout(resolve, retryDelay));
              return null;
            } else {
              throw error;
            }
          }
          if (masterFallback && !noEligibleSlaveSentinels.has(endpoint.value)) {
            return null;
          }
          let resolved = null;
          let err = null;
          try {
            resolved = await this.resolve(endpoint.value, masterFallback);
          } catch (error) {
            err = error;
          }
          if (!this.connecting) {
            throw new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG);
          }
          if (!resolved && !err && this.options.role === "slave-master" && !masterFallback) {
            noEligibleSlaveSentinels.add(endpoint.value);
            return null;
          }
          const endpointAddress = endpoint.value.host + ":" + endpoint.value.port;
          if (resolved) {
            const { address, role } = resolved;
            debug("resolved: %s:%s from sentinel %s (role: %s)", address.host, address.port, endpointAddress, role);
            if (this.options.enableTLSForSentinelMode && this.options.tls) {
              Object.assign(address, this.options.tls);
              this.stream = (0, tls_1.connect)(address);
              this.stream.once("secureConnect", this.initFailoverDetector.bind(this));
            } else {
              this.stream = (0, net_1.createConnection)(address);
              this.stream.once("connect", this.initFailoverDetector.bind(this));
            }
            this.resolvedRole = role;
            this.stream.once("error", (err2) => {
              this.firstError = err2;
            });
            return this.stream;
          } else {
            const errorMsg = err ? "failed to connect to sentinel " + endpointAddress + " because " + err.message : "connected to sentinel " + endpointAddress + " successfully, but got an invalid reply: " + resolved;
            debug(errorMsg);
            eventEmitter("sentinelError", new Error(errorMsg));
            if (err) {
              lastError = err;
            }
            return null;
          }
        };
        return (async () => {
          for (; ; ) {
            const stream = await connectToNext();
            if (stream) {
              return stream;
            }
          }
        })();
      }
      async updateSentinels(client) {
        if (!this.options.updateSentinels) {
          return;
        }
        const result = await client.sentinel("sentinels", this.options.name);
        if (!Array.isArray(result)) {
          return;
        }
        result.map(utils_1.packObject).forEach((sentinel) => {
          const flags = sentinel.flags ? sentinel.flags.split(",") : [];
          if (flags.indexOf("disconnected") === -1 && sentinel.ip && sentinel.port) {
            const endpoint = this.sentinelNatResolve(addressResponseToAddress(sentinel));
            if (this.sentinelIterator.add(endpoint)) {
              debug("adding sentinel %s:%s", endpoint.host, endpoint.port);
            }
          }
        });
        debug("Updated internal sentinels: %s", this.sentinelIterator);
      }
      async resolveMaster(client) {
        const result = await client.sentinel("get-master-addr-by-name", this.options.name);
        await this.updateSentinels(client);
        return this.sentinelNatResolve(Array.isArray(result) ? { host: result[0], port: Number(result[1]) } : null);
      }
      async resolveSlave(client) {
        const result = await client.sentinel("slaves", this.options.name);
        if (!Array.isArray(result)) {
          if (this.options.role === "slave-master") {
            throw new Error("Invalid Sentinel reply when resolving slaves");
          }
          return null;
        }
        const availableSlaves = result.map(utils_1.packObject).filter((slave) => slave.flags && !slave.flags.match(/(disconnected|s_down|o_down)/));
        return this.sentinelNatResolve(selectPreferredSentinel(availableSlaves, this.options.preferredSlaves));
      }
      sentinelNatResolve(item) {
        if (!item || !this.options.natMap)
          return item;
        const key = `${item.host}:${item.port}`;
        let result = item;
        if (typeof this.options.natMap === "function") {
          result = this.options.natMap(key) || item;
        } else if (typeof this.options.natMap === "object") {
          result = this.options.natMap[key] || item;
        }
        return result;
      }
      connectToSentinel(endpoint, options) {
        const redis2 = new Redis_1.default({
          port: endpoint.port || 26379,
          host: endpoint.host,
          username: this.options.sentinelUsername || null,
          password: this.options.sentinelPassword || null,
          family: endpoint.family || ("path" in this.options && this.options.path ? void 0 : this.options.family),
          tls: this.options.sentinelTLS,
          retryStrategy: null,
          enableReadyCheck: false,
          protocol: this.options.protocol,
          replyMapping: "legacy",
          connectTimeout: this.options.connectTimeout,
          commandTimeout: this.options.sentinelCommandTimeout,
          ...options
        });
        return redis2;
      }
      async resolve(endpoint, masterFallback) {
        const client = this.connectToSentinel(endpoint);
        client.on("error", noop);
        try {
          if (this.options.role === "slave" || this.options.role === "slave-master" && !masterFallback) {
            const address2 = await this.resolveSlave(client);
            return address2 ? { address: address2, role: "slave" } : null;
          }
          const address = await this.resolveMaster(client);
          return address ? { address, role: "master" } : null;
        } finally {
          client.disconnect();
        }
      }
      async initFailoverDetector() {
        if (!this.options.failoverDetector) {
          return;
        }
        const sentinelIterator = this.sentinelIterator.clone();
        sentinelIterator.reset(true);
        const sentinels = [];
        while (sentinels.length < this.options.sentinelMaxConnections) {
          const { done, value } = sentinelIterator.next();
          if (done) {
            break;
          }
          const client = this.connectToSentinel(value, {
            lazyConnect: true,
            retryStrategy: this.options.sentinelReconnectStrategy,
            protocol: this.options.protocol,
            replyMapping: "legacy"
          });
          client.on("error", (err) => {
            debug("Error from failover sentinel %s:%s (%s)", value.host || "127.0.0.1", value.port || 26379, err.message);
          });
          client.on("reconnecting", () => {
            this.emitter?.emit("sentinelReconnecting");
          });
          sentinels.push({ address: value, client });
        }
        if (this.failoverDetector) {
          this.failoverDetector.cleanup();
        }
        const failoverDetector = new FailoverDetector_1.FailoverDetector(this, sentinels, this.options.name);
        this.failoverDetector = failoverDetector;
        const stream = this.stream;
        const emitter = this.emitter;
        const onReady = () => {
          if (this.stream === stream) {
            this.sentinelIterator.reset(true);
          }
        };
        emitter?.once("ready", onReady);
        stream.once("close", () => {
          emitter?.removeListener("ready", onReady);
          failoverDetector.cleanup();
        });
        await failoverDetector.subscribe();
        this.emitter?.emit("failoverSubscribed");
      }
    };
    exports2.default = SentinelConnector;
    function selectPreferredSentinel(availableSlaves, preferredSlaves) {
      if (availableSlaves.length === 0) {
        return null;
      }
      let selectedSlave;
      if (typeof preferredSlaves === "function") {
        selectedSlave = preferredSlaves(availableSlaves);
      } else if (preferredSlaves !== null && typeof preferredSlaves === "object") {
        const preferredSlavesArray = Array.isArray(preferredSlaves) ? [...preferredSlaves] : [preferredSlaves];
        preferredSlavesArray.sort((a, b) => {
          const aPrio = a.prio ?? 1;
          const bPrio = b.prio ?? 1;
          if (aPrio < bPrio) {
            return -1;
          }
          if (aPrio > bPrio) {
            return 1;
          }
          return 0;
        });
        for (let p = 0; p < preferredSlavesArray.length; p++) {
          for (let a = 0; a < availableSlaves.length; a++) {
            const slave = availableSlaves[a];
            if (slave.ip === preferredSlavesArray[p].ip) {
              if (slave.port === preferredSlavesArray[p].port) {
                selectedSlave = slave;
                break;
              }
            }
          }
          if (selectedSlave) {
            break;
          }
        }
      }
      if (!selectedSlave) {
        selectedSlave = (0, utils_1.sample)(availableSlaves);
      }
      return addressResponseToAddress(selectedSlave);
    }
    function addressResponseToAddress(input) {
      return { host: input.ip, port: Number(input.port) };
    }
    function noop() {
    }
  }
});

// node_modules/ioredis/built/connectors/index.js
var require_connectors = __commonJS({
  "node_modules/ioredis/built/connectors/index.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.SentinelConnector = exports2.StandaloneConnector = void 0;
    var StandaloneConnector_1 = require_StandaloneConnector();
    exports2.StandaloneConnector = StandaloneConnector_1.default;
    var SentinelConnector_1 = require_SentinelConnector();
    exports2.SentinelConnector = SentinelConnector_1.default;
  }
});

// node_modules/ioredis/built/errors/AbortError.js
var require_AbortError = __commonJS({
  "node_modules/ioredis/built/errors/AbortError.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.AbortError = void 0;
    var redis_errors_1 = require_redis_errors();
    exports2.AbortError = redis_errors_1.AbortError;
  }
});

// node_modules/ioredis/built/errors/MaxRetriesPerRequestError.js
var require_MaxRetriesPerRequestError = __commonJS({
  "node_modules/ioredis/built/errors/MaxRetriesPerRequestError.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var AbortError_1 = require_AbortError();
    var MaxRetriesPerRequestError = class extends AbortError_1.AbortError {
      constructor(maxRetriesPerRequest) {
        const message = `Reached the max retries per request limit (which is ${maxRetriesPerRequest}). Refer to "maxRetriesPerRequest" option for details.`;
        super(message);
        Error.captureStackTrace(this, this.constructor);
      }
      get name() {
        return this.constructor.name;
      }
    };
    exports2.default = MaxRetriesPerRequestError;
  }
});

// node_modules/ioredis/built/errors/CommandTimeoutDuringMaintenanceError.js
var require_CommandTimeoutDuringMaintenanceError = __commonJS({
  "node_modules/ioredis/built/errors/CommandTimeoutDuringMaintenanceError.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var CommandTimeoutDuringMaintenanceError = class extends Error {
      constructor(timeoutMs) {
        super(`Command timed out during server maintenance (relaxed timeout: ${timeoutMs}ms)`);
        Error.captureStackTrace(this, this.constructor);
      }
      get name() {
        return this.constructor.name;
      }
    };
    exports2.default = CommandTimeoutDuringMaintenanceError;
  }
});

// node_modules/ioredis/built/errors/SocketTimeoutDuringMaintenanceError.js
var require_SocketTimeoutDuringMaintenanceError = __commonJS({
  "node_modules/ioredis/built/errors/SocketTimeoutDuringMaintenanceError.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var SocketTimeoutDuringMaintenanceError = class extends Error {
      constructor(timeoutMs) {
        super(`Socket timeout during server maintenance. Expecting data, but didn't receive any in ${timeoutMs}ms.`);
        Error.captureStackTrace(this, this.constructor);
      }
      get name() {
        return this.constructor.name;
      }
    };
    exports2.default = SocketTimeoutDuringMaintenanceError;
  }
});

// node_modules/ioredis/built/errors/WatchError.js
var require_WatchError = __commonJS({
  "node_modules/ioredis/built/errors/WatchError.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var AbortError_1 = require_AbortError();
    var WatchError = class extends AbortError_1.AbortError {
      constructor() {
        super("WATCH was invalidated by a connection handoff; the transaction was aborted before execution. Retry it with a fresh WATCH.");
        Error.captureStackTrace(this, this.constructor);
      }
      get name() {
        return this.constructor.name;
      }
    };
    exports2.default = WatchError;
  }
});

// node_modules/ioredis/built/errors/index.js
var require_errors2 = __commonJS({
  "node_modules/ioredis/built/errors/index.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.WatchError = exports2.SocketTimeoutDuringMaintenanceError = exports2.CommandTimeoutDuringMaintenanceError = exports2.MaxRetriesPerRequestError = void 0;
    var MaxRetriesPerRequestError_1 = require_MaxRetriesPerRequestError();
    exports2.MaxRetriesPerRequestError = MaxRetriesPerRequestError_1.default;
    var CommandTimeoutDuringMaintenanceError_1 = require_CommandTimeoutDuringMaintenanceError();
    exports2.CommandTimeoutDuringMaintenanceError = CommandTimeoutDuringMaintenanceError_1.default;
    var SocketTimeoutDuringMaintenanceError_1 = require_SocketTimeoutDuringMaintenanceError();
    exports2.SocketTimeoutDuringMaintenanceError = SocketTimeoutDuringMaintenanceError_1.default;
    var WatchError_1 = require_WatchError();
    exports2.WatchError = WatchError_1.default;
  }
});

// node_modules/ioredis/built/utils/version.js
var require_version = __commonJS({
  "node_modules/ioredis/built/utils/version.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.PACKAGE_VERSION = void 0;
    exports2.PACKAGE_VERSION = "6.2.0";
  }
});

// node_modules/ioredis/built/redis/event_handler.js
var require_event_handler = __commonJS({
  "node_modules/ioredis/built/redis/event_handler.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.readyHandler = exports2.errorHandler = exports2.closeHandler = exports2.connectHandler = void 0;
    var redis_errors_1 = require_redis_errors();
    var Command_1 = require_Command();
    var errors_1 = require_errors2();
    var utils_1 = require_utils2();
    var version_1 = require_version();
    var DataHandler_1 = require_DataHandler();
    var HimportCoordinator_1 = require_HimportCoordinator();
    var maintNotifications_1 = require_maintNotifications();
    var debug = (0, utils_1.Debug)("connection");
    function getHandshakeCommands(self) {
      const commands = [];
      if (self.condition.protocol === 3) {
        const helloCommandArgs = [self.condition.protocol];
        if (self.condition.auth) {
          helloCommandArgs.push("AUTH");
          if (Array.isArray(self.condition.auth)) {
            helloCommandArgs.push(self.condition.auth[0], self.condition.auth[1]);
          } else {
            helloCommandArgs.push("default", self.condition.auth);
          }
        }
        commands.push({
          kind: "hello",
          send: () => self.hello(helloCommandArgs),
          errorHandler: handleAuthError
        });
      } else if (self.condition.auth) {
        commands.push({
          kind: "auth",
          send: () => self.auth(self.condition.auth),
          errorHandler: handleAuthError
        });
      }
      if (self.condition.select) {
        commands.push({
          kind: "select",
          send: () => self.select(self.condition.select),
          errorHandler: (err) => self.silentEmit("error", err)
        });
      }
      if (self.options.connectionName) {
        debug("set the connection name [%s]", self.options.connectionName);
        commands.push({
          kind: "client",
          send: () => self.client("setname", self.options.connectionName),
          errorHandler: utils_1.noop
        });
      }
      if (self.options.readOnly) {
        debug("set the connection to readonly mode");
        commands.push({
          kind: "readonly",
          send: () => self.readonly(),
          errorHandler: utils_1.noop
        });
      }
      if (!self.options.disableClientInfo) {
        debug("set the client info");
        commands.push({
          kind: "client",
          send: () => self.client("SETINFO", "LIB-VER", version_1.PACKAGE_VERSION),
          errorHandler: utils_1.noop
        });
        commands.push({
          kind: "client",
          send: () => self.client("SETINFO", "LIB-NAME", self.options?.clientInfoTag ? `ioredis(${self.options.clientInfoTag})` : "ioredis"),
          errorHandler: utils_1.noop
        });
      }
      const himportBinding = (0, HimportCoordinator_1.getHimportBinding)(self);
      if (himportBinding && himportBinding.role !== "replica") {
        for (const definition of himportBinding.coordinator.getDefinitions()) {
          commands.push({
            kind: "himport",
            send: () => himportBinding.coordinator.ensurePrepared(self, definition) ?? Promise.resolve(),
            errorHandler: (err) => self.silentEmit("error", err)
          });
        }
      }
      const maintCommand = (0, maintNotifications_1.getMaintNotificationsHandshakeCommand)(self);
      if (maintCommand) {
        commands.push(maintCommand);
      }
      return commands;
    }
    async function sendHandshake(commands, protocol) {
      if (protocol !== 3) {
        await Promise.all(commands.map(({ send, errorHandler: errorHandler2 }) => errorHandler2 ? send().catch(errorHandler2) : send()));
        return;
      }
      const results = await Promise.allSettled(commands.map(({ send }) => send()));
      const helloIndex = commands.findIndex(({ kind }) => kind === "hello");
      const helloResult = helloIndex === -1 ? void 0 : results[helloIndex];
      if (helloResult?.status === "rejected" && isProtocolNegotiationError(helloResult.reason)) {
        throw helloResult.reason;
      }
      for (let i = 0; i < results.length; i++) {
        const result = results[i];
        if (result.status === "rejected") {
          const { errorHandler: errorHandler2 } = commands[i];
          if (errorHandler2) {
            errorHandler2(result.reason);
            continue;
          }
          throw result.reason;
        }
      }
    }
    function connectHandler(self, flushOfflineQueue) {
      return async function() {
        try {
          self.resetCommandQueue();
          self.condition.handshake = true;
          self.setStatus("connect");
          self.dataHandler = new DataHandler_1.default(self, {
            stringNumbers: self.options.stringNumbers,
            replyMapping: self.condition.replyMapping,
            onMaintenanceNotification: self.maintenanceManager?.handle
          });
          const { connectionEpoch } = self;
          const himportBinding = (0, HimportCoordinator_1.getHimportBinding)(self);
          himportBinding?.coordinator.beginSession(self);
          const isActiveConnect = () => connectionEpoch === self.connectionEpoch && self.status === "connect";
          const finishHandshake = () => {
            if (!isActiveConnect()) {
              return false;
            }
            self.condition.handshake = false;
            return true;
          };
          try {
            await sendHandshake(getHandshakeCommands(self), self.condition.protocol);
          } catch (err) {
            if (!isActiveConnect()) {
              return;
            }
            if (!isProtocolNegotiationError(err)) {
              return self.recoverFromFatalError(err, err);
            }
            if (self.options.replyMapping === "resp3") {
              console.warn('[WARN] replyMapping "resp3" was requested, but the server does not support RESP3. Replies will use RESP2-compatible shapes until connected to a server that supports RESP3.');
            }
            debug("server rejected RESP3, downgrading connection to RESP2");
            self.condition.protocol = 2;
            self.condition.replyMapping = "legacy";
            try {
              await sendHandshake(getHandshakeCommands(self), self.condition.protocol);
            } catch (downgradeErr) {
              if (!isActiveConnect()) {
                return;
              }
              return self.recoverFromFatalError(downgradeErr, downgradeErr);
            }
          }
          if (!isActiveConnect()) {
            return;
          }
          if (!self.options.enableReadyCheck) {
            if (!finishHandshake()) {
              return;
            }
            return exports2.readyHandler(self, flushOfflineQueue)();
          }
          self._readyCheck(function(err, info) {
            if (!isActiveConnect()) {
              return;
            }
            if (err) {
              self.recoverFromFatalError(err, err);
            } else if (self.connector.check(info)) {
              if (!finishHandshake()) {
                return;
              }
              exports2.readyHandler(self, flushOfflineQueue)();
            } else {
              self.disconnect(true);
            }
          });
        } catch (err) {
          self.recoverFromFatalError(err, err);
        }
      };
    }
    exports2.connectHandler = connectHandler;
    function handleAuthError(err) {
      const msg = err.message || "";
      if (msg.indexOf("no password is set") !== -1) {
        console.warn("[WARN] Redis server does not require a password, but a password was supplied.");
        return;
      }
      if (msg.indexOf("without any password configured for the default user") !== -1) {
        console.warn("[WARN] This Redis server's `default` user does not require a password, but a password was supplied");
        return;
      }
      if (msg.indexOf("wrong number of arguments for 'auth' command") !== -1) {
        console.warn(`[ERROR] The server returned "wrong number of arguments for 'auth' command". You are probably passing both username and password to Redis version 5 or below. You should only pass the 'password' option for Redis version 5 and under.`);
        return;
      }
      throw err;
    }
    function isProtocolNegotiationError(err) {
      const msg = (err.message || "").toUpperCase();
      return msg.includes("NOPROTO") || msg.includes("UNKNOWN COMMAND") && msg.includes("HELLO");
    }
    function abortError(command) {
      const err = new redis_errors_1.AbortError("Command aborted due to connection close");
      err.command = {
        name: command.name,
        args: Command_1.default.redactSensitiveArgs(command.name, command.args)
      };
      return err;
    }
    function abortIncompletePipelines(commandQueue) {
      let expectedIndex = 0;
      for (let i = 0; i < commandQueue.length; ) {
        const command = commandQueue.peekAt(i)?.command;
        const pipelineIndex = command.pipelineIndex;
        if (pipelineIndex === void 0 || pipelineIndex === 0) {
          expectedIndex = 0;
        }
        if (pipelineIndex !== void 0 && pipelineIndex !== expectedIndex++) {
          commandQueue.remove(i, 1);
          command.reject(abortError(command));
          continue;
        }
        i++;
      }
    }
    function abortTransactionFragments(commandQueue) {
      for (let i = 0; i < commandQueue.length; ) {
        const command = commandQueue.peekAt(i)?.command;
        if (command.name === "multi") {
          break;
        }
        if (command.name === "exec") {
          commandQueue.remove(i, 1);
          command.reject(abortError(command));
          break;
        }
        if (command.inTransaction) {
          commandQueue.remove(i, 1);
          command.reject(abortError(command));
        } else {
          i++;
        }
      }
    }
    function closeHandler(self) {
      return function() {
        const prevStatus = self.status;
        self.setStatus("close");
        if (self.socketTimeoutTimer !== void 0) {
          clearTimeout(self.socketTimeoutTimer);
          self.socketTimeoutTimer = void 0;
        }
        if (self.commandQueue.length) {
          abortIncompletePipelines(self.commandQueue);
        }
        if (self.offlineQueue.length) {
          abortTransactionFragments(self.offlineQueue);
        }
        if (prevStatus === "ready") {
          if (!self.prevCondition) {
            self.prevCondition = self.condition;
          }
          if (self.commandQueue.length) {
            self.prevCommandQueue = self.commandQueue;
          }
        }
        if (self.manuallyClosing) {
          self.manuallyClosing = false;
          debug("skip reconnecting since the connection is manually closed.");
          return close();
        }
        if (typeof self.options.retryStrategy !== "function") {
          debug("skip reconnecting because `retryStrategy` is not a function");
          return close();
        }
        const retryDelay = self.options.retryStrategy(++self.retryAttempts);
        if (typeof retryDelay !== "number") {
          debug("skip reconnecting because `retryStrategy` doesn't return a number");
          return close();
        }
        debug("reconnect in %sms", retryDelay);
        self.setStatus("reconnecting", retryDelay);
        self.reconnectTimeout = setTimeout(function() {
          self.reconnectTimeout = null;
          self.connect().catch(utils_1.noop);
        }, retryDelay);
        const { maxRetriesPerRequest } = self.options;
        if (typeof maxRetriesPerRequest === "number") {
          if (maxRetriesPerRequest < 0) {
            debug("maxRetriesPerRequest is negative, ignoring...");
          } else {
            const remainder = self.retryAttempts % (maxRetriesPerRequest + 1);
            if (remainder === 0) {
              debug("reach maxRetriesPerRequest limitation, flushing command queue...");
              self.flushQueue(new errors_1.MaxRetriesPerRequestError(maxRetriesPerRequest));
            }
          }
        }
      };
      function close() {
        self.setStatus("end");
        self.flushQueue(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG));
      }
    }
    exports2.closeHandler = closeHandler;
    function errorHandler(self) {
      return function(error) {
        debug("error: %s", error);
        self.silentEmit("error", error);
      };
    }
    exports2.errorHandler = errorHandler;
    function readyHandler(self, flushOfflineQueue) {
      return function() {
        self.setStatus("ready");
        self.retryAttempts = 0;
        if (self.options.monitor) {
          self.call("monitor").then(() => self.setStatus("monitoring"), (error) => self.silentEmit("error", error));
          const { sendCommand } = self;
          self.sendCommand = function(command) {
            if (Command_1.default.checkFlag("VALID_IN_MONITOR_MODE", command.name)) {
              return sendCommand.call(self, command);
            }
            command.reject(new Error("Connection is in monitoring mode, can't process commands."));
            return command.promise;
          };
          self.once("close", function() {
            delete self.sendCommand;
          });
          return;
        }
        const finalSelect = self.condition.select;
        if (self.prevCondition) {
          const condition = self.prevCondition;
          self.prevCondition = null;
          if (condition.subscriber && self.options.autoResubscribe) {
            if (self.condition.select !== finalSelect) {
              debug("connect to db [%d]", finalSelect);
              self.select(finalSelect).catch((err) => self.silentEmit("error", err));
            }
            const subscribeChannels = condition.subscriber.channels("subscribe");
            if (subscribeChannels.length) {
              debug("subscribe %d channels", subscribeChannels.length);
              self.subscribe(subscribeChannels).catch((err) => self.silentEmit("error", err));
            }
            const psubscribeChannels = condition.subscriber.channels("psubscribe");
            if (psubscribeChannels.length) {
              debug("psubscribe %d channels", psubscribeChannels.length);
              self.psubscribe(psubscribeChannels).catch((err) => self.silentEmit("error", err));
            }
            const ssubscribeChannels = condition.subscriber.channels("ssubscribe");
            if (ssubscribeChannels.length) {
              debug("ssubscribe %s", ssubscribeChannels.length);
              for (const channel of ssubscribeChannels) {
                self.sendCommand(new Command_1.default("ssubscribe", [channel], { replyEncoding: "utf8" })).catch((err) => self.silentEmit("error", err));
              }
            }
          }
        }
        if (self.prevCommandQueue) {
          if (self.options.autoResendUnfulfilledCommands) {
            debug("resend %d unfulfilled commands", self.prevCommandQueue.length);
            while (self.prevCommandQueue.length > 0) {
              const item = self.prevCommandQueue.shift();
              if (item.select !== self.condition.select && item.command.name !== "select") {
                self.select(item.select).catch((err) => self.silentEmit("error", err));
              }
              self.sendCommand(item.command, item.stream);
            }
          } else {
            debug("abort %d unfulfilled commands", self.prevCommandQueue.length);
            while (self.prevCommandQueue.length > 0) {
              const item = self.prevCommandQueue.shift();
              item.command.reject(abortError(item.command));
            }
            self.prevCommandQueue = null;
          }
        }
        flushOfflineQueue();
        if (self.condition.select !== finalSelect) {
          debug("connect to db [%d]", finalSelect);
          self.select(finalSelect).catch((err) => self.silentEmit("error", err));
        }
      };
    }
    exports2.readyHandler = readyHandler;
  }
});

// node_modules/ioredis/built/redis/RedisOptions.js
var require_RedisOptions = __commonJS({
  "node_modules/ioredis/built/redis/RedisOptions.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.DEFAULT_REDIS_OPTIONS = void 0;
    exports2.DEFAULT_REDIS_OPTIONS = {
      // Connection
      port: 6379,
      host: "localhost",
      family: 0,
      connectTimeout: 1e4,
      disconnectTimeout: 2e3,
      retryStrategy: function(times) {
        const jitter = Math.floor(Math.random() * 200);
        const delay = Math.min(Math.pow(2, times - 1) * 50, 5e3);
        return delay + jitter;
      },
      keepAlive: 3e4,
      noDelay: true,
      connectionName: null,
      disableClientInfo: false,
      clientInfoTag: void 0,
      // Sentinel
      sentinels: null,
      name: null,
      role: "master",
      sentinelRetryStrategy: function(times) {
        return Math.min(times * 10, 1e3);
      },
      sentinelReconnectStrategy: function() {
        return 6e4;
      },
      natMap: null,
      enableTLSForSentinelMode: false,
      updateSentinels: true,
      failoverDetector: false,
      // Status
      username: null,
      password: null,
      db: 0,
      // Others
      enableOfflineQueue: true,
      enableReadyCheck: true,
      autoResubscribe: true,
      autoResendUnfulfilledCommands: true,
      lazyConnect: false,
      keyPrefix: "",
      reconnectOnError: null,
      readOnly: false,
      stringNumbers: false,
      protocol: 3,
      replyMapping: "legacy",
      maintNotifications: "auto",
      maintEndpointType: "auto",
      maintRelaxedCommandTimeout: 1e4,
      maintRelaxedSocketTimeout: 1e4,
      maxRetriesPerRequest: 20,
      maxLoadingRetryTime: 1e4,
      enableAutoPipelining: false,
      autoPipeliningIgnoredCommands: [],
      sentinelMaxConnections: 10,
      blockingTimeoutGrace: 100
    };
  }
});

// node_modules/ioredis/built/maintNotifications/MaintenanceManager.js
var require_MaintenanceManager = __commonJS({
  "node_modules/ioredis/built/maintNotifications/MaintenanceManager.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.MOVING_WINDOW_MARGIN_MS = exports2.FAILING_OVER_WINDOW_CAP_MS = exports2.MIGRATING_WINDOW_CAP_MS = void 0;
    var utils_1 = require_utils2();
    var types_1 = require_types();
    var errors_1 = require_errors2();
    var debug = (0, utils_1.Debug)("maintenance");
    exports2.MIGRATING_WINDOW_CAP_MS = 10 * 60 * 1e3;
    exports2.FAILING_OVER_WINDOW_CAP_MS = 60 * 1e3;
    exports2.MOVING_WINDOW_MARGIN_MS = 2e3;
    var MaintenanceManager = class {
      constructor(connection) {
        this.connection = connection;
        this.windows = /* @__PURE__ */ new Map();
        this.writePause = null;
        this.movingReconnectTimer = null;
        this.handle = (notification) => {
          debug("received notification %o", notification);
          switch (notification.type) {
            case types_1.MaintenanceNotificationType.MIGRATING:
              this.openWindow(notification.type, exports2.MIGRATING_WINDOW_CAP_MS);
              break;
            case types_1.MaintenanceNotificationType.MIGRATED:
              this.closeWindow(types_1.MaintenanceNotificationType.MIGRATING);
              break;
            case types_1.MaintenanceNotificationType.FAILING_OVER:
              this.openWindow(notification.type, exports2.FAILING_OVER_WINDOW_CAP_MS);
              break;
            case types_1.MaintenanceNotificationType.FAILED_OVER:
              this.closeWindow(types_1.MaintenanceNotificationType.FAILING_OVER);
              break;
            case types_1.MaintenanceNotificationType.MOVING:
              this.handleMoving(notification);
              break;
          }
        };
      }
      isMaintenanceActive() {
        return this.windows.size > 0;
      }
      /**
       * The relaxed command timeout that applies while maintenance is active, or
       * null when the normal timeout applies.
       */
      commandTimeoutPolicy() {
        if (!this.isMaintenanceActive()) {
          return null;
        }
        const timeout = Math.max(this.connection.options.commandTimeout ?? 0, this.connection.options.maintRelaxedCommandTimeout ?? 0);
        if (timeout <= 0) {
          return null;
        }
        return {
          timeout,
          createTimeoutError: () => new errors_1.CommandTimeoutDuringMaintenanceError(timeout)
        };
      }
      /**
       * The relaxed socket timeout that applies while maintenance is active, or
       * null when the normal timeout applies.
       */
      socketTimeoutPolicy() {
        if (!this.isMaintenanceActive()) {
          return null;
        }
        const timeout = Math.max(this.connection.options.socketTimeout ?? 0, this.connection.options.maintRelaxedSocketTimeout ?? 0);
        if (timeout <= 0) {
          return null;
        }
        return {
          timeout,
          createTimeoutError: () => new errors_1.SocketTimeoutDuringMaintenanceError(timeout)
        };
      }
      /**
       * Pauses writes for a Smart Client Handoff. While paused, submitted
       * commands are retained in the offline queue instead of being written to
       * the connection. Returns a token that must be presented to resume writes;
       * only one handoff may be active at a time.
       */
      pauseWrites() {
        if (this.writePause) {
          throw new Error("A connection handoff is already in progress");
        }
        debug("pause writes for connection handoff");
        return this.writePause = /* @__PURE__ */ Symbol("sch-handoff");
      }
      /**
       * Resumes writes after a handoff settles and replays the offline queue.
       * A stale token (from a handoff that was already superseded or cleaned up
       * by a disconnect) is ignored, so late asynchronous cleanup cannot unpause
       * a newer handoff.
       */
      resumeWrites(token) {
        if (this.writePause !== token) {
          debug("ignore resume with a stale handoff token");
          return;
        }
        debug("resume writes after connection handoff");
        this.writePause = null;
        this.connection.flushOfflineQueue();
      }
      isWritePaused() {
        return this.writePause !== null;
      }
      /**
       * Clears every window and any write pause. Invoked when the connection
       * closes: if maintenance is still ongoing, the server re-sends the pending
       * notification on the next connection, and the ordinary reconnect path
       * replays the offline queue.
       */
      reset() {
        this.windows.forEach((timer) => clearTimeout(timer));
        this.windows.clear();
        this.clearMovingReconnectTimer();
        this.writePause = null;
      }
      /**
       * Ends maintenance after a connection loss and reports whether its WATCH
       * was lost during maintenance. Redis records that result on the client so
       * a later transaction cannot silently proceed without its optimistic lock.
       */
      handleConnectionClose(watching) {
        const watchInvalidated = watching && this.isMaintenanceActive();
        this.reset();
        return watchInvalidated;
      }
      /**
       * A repeated start notification refreshes the window instead of stacking:
       * the server replaces its pending notification, so the latest deadline wins.
       */
      openWindow(type, maxDurationMs) {
        debug("open %s window for up to %dms", type, maxDurationMs);
        const wasActive = this.isMaintenanceActive();
        this.clearTimer(type);
        const timer = setTimeout(() => {
          debug("%s window expired", type);
          this.windows.delete(type);
          if (!this.isMaintenanceActive()) {
            this.restoreSocketTimeout();
          }
        }, maxDurationMs);
        timer.unref?.();
        this.windows.set(type, timer);
        if (!wasActive) {
          this.relaxTimeouts();
        }
      }
      closeWindow(type) {
        if (!this.windows.has(type)) {
          return;
        }
        debug("close %s window", type);
        this.clearTimer(type);
        this.windows.delete(type);
        if (!this.isMaintenanceActive()) {
          this.restoreSocketTimeout();
        }
      }
      clearTimer(type) {
        const timer = this.windows.get(type);
        if (timer) {
          clearTimeout(timer);
        }
      }
      /**
       * MOVING opens a relaxation window like the other notifications and, when
       * the connection shape allows it, starts a Smart Client Handoff to the
       * announced endpoint.
       */
      handleMoving(notification) {
        this.openWindow(types_1.MaintenanceNotificationType.MOVING, notification.timeSeconds * 1e3 + exports2.MOVING_WINDOW_MARGIN_MS);
        this.clearMovingReconnectTimer();
        const graceMs = notification.timeSeconds * 1e3;
        if (!notification.endpoint) {
          this.scheduleEndpointlessHandoff(graceMs);
          return;
        }
        if (this.isWritePaused()) {
          debug("a handoff is already in progress; ignoring MOVING");
          return;
        }
        if (!this.connection.canHandoff()) {
          debug("connection does not support a handoff; relying on ordinary reconnect");
          return;
        }
        void this.performHandoff(notification.endpoint, graceMs);
      }
      /**
       * An endpointless MOVING asks the client to move back to its configured
       * endpoint, whose DNS record is being repointed. Wait half the grace
       * period (giving DNS time to flip) and then hand off proactively while
       * the old endpoint is still serving, rather than waiting for the abrupt
       * server-side close at the deadline. If the handoff cannot run or fails,
       * that hard-close remains the backstop through the ordinary reconnect
       * path.
       */
      scheduleEndpointlessHandoff(graceMs) {
        const delayMs = Math.floor(graceMs / 2);
        debug("MOVING carries no endpoint; scheduling a handoff to the configured endpoint in %dms", delayMs);
        const timer = setTimeout(() => {
          this.movingReconnectTimer = null;
          if (this.isWritePaused()) {
            debug("a handoff is already in progress; skipping the scheduled one");
            return;
          }
          if (!this.connection.canHandoff()) {
            debug("connection does not support a handoff; relying on the server-side disconnect");
            return;
          }
          const endpoint = this.connection.getConfiguredEndpoint();
          if (!endpoint) {
            debug("no configured endpoint to hand off to; relying on the server-side disconnect");
            return;
          }
          void this.performHandoff(endpoint, graceMs - delayMs);
        }, delayMs);
        timer.unref?.();
        this.movingReconnectTimer = timer;
      }
      clearMovingReconnectTimer() {
        if (this.movingReconnectTimer) {
          clearTimeout(this.movingReconnectTimer);
          this.movingReconnectTimer = null;
        }
      }
      /**
       * The sequential handoff: pause writes, connect the replacement and drain
       * the old connection in parallel, then atomically adopt the replacement
       * and replay the paused commands. On any failure the old connection keeps
       * (or regains) ownership: writes resume if it is still healthy, and if it
       * is gone, the close path has already cleared the pause so the ordinary
       * reconnect replays the offline queue.
       */
      async performHandoff(endpoint, graceMs) {
        let token;
        try {
          token = this.pauseWrites();
        } catch {
          return;
        }
        debug("start connection handoff to %s:%d (grace %dms)", endpoint.host, endpoint.port, graceMs);
        const candidatePromise = this.connection.createCandidate(endpoint);
        try {
          const [candidate] = await this.withGraceDeadline(Promise.all([candidatePromise, this.connection.waitForDrain()]), graceMs);
          if (this.writePause !== token) {
            throw new Error("Connection handoff was superseded by a reconnect");
          }
          this.connection.commitHandoff(candidate, endpoint);
          this.closeWindow(types_1.MaintenanceNotificationType.MOVING);
          this.resumeWrites(token);
          debug("connection handoff to %s:%d complete", endpoint.host, endpoint.port);
        } catch (err) {
          debug("connection handoff failed: %s", err);
          candidatePromise.then((candidate) => candidate.dispose(), () => {
          });
          this.resumeWrites(token);
        }
      }
      withGraceDeadline(promise, graceMs) {
        return new Promise((resolve, reject) => {
          const timer = setTimeout(() => {
            reject(new Error(`Connection handoff was not completed within ${graceMs}ms`));
          }, graceMs);
          timer.unref?.();
          promise.then((value) => {
            clearTimeout(timer);
            resolve(value);
          }, (err) => {
            clearTimeout(timer);
            reject(err);
          });
        });
      }
      /**
       * Invoked when the first window opens. In-flight commands get their
       * deadlines extended to the relaxed timeout (never shortened) and a
       * pending socket timeout is re-armed with the relaxed value. New commands
       * and future socket arms consult the timeout policies themselves.
       */
      relaxTimeouts() {
        try {
          const policy = this.commandTimeoutPolicy();
          if (policy && typeof this.connection.options.commandTimeout === "number") {
            this.connection.extendPendingCommandTimeouts(policy);
          }
          this.connection.rearmSocketTimeout();
        } catch (err) {
          debug("failed to relax timeouts: %s", err);
        }
      }
      /**
       * Invoked when the last window closes. Existing commands keep the timeout
       * assigned to them during maintenance, while a pending socket timeout is
       * re-armed with the normal value.
       */
      restoreSocketTimeout() {
        debug("all windows closed; restoring normal socket timeout");
        try {
          this.connection.rearmSocketTimeout();
        } catch (err) {
          debug("failed to restore socket timeout: %s", err);
        }
      }
    };
    exports2.default = MaintenanceManager;
  }
});

// node_modules/ioredis/built/Redis.js
var require_Redis = __commonJS({
  "node_modules/ioredis/built/Redis.js"(exports2) {
    "use strict";
    var _a;
    Object.defineProperty(exports2, "__esModule", { value: true });
    var commands_1 = require_built();
    var events_1 = require("events");
    var redis_errors_1 = require_redis_errors();
    var standard_as_callback_1 = require_built2();
    var cluster_1 = require_cluster();
    var Command_1 = require_Command();
    var DataHandler_1 = require_DataHandler();
    var connectors_1 = require_connectors();
    var SentinelConnector_1 = require_SentinelConnector();
    var eventHandler = require_event_handler();
    var RedisOptions_1 = require_RedisOptions();
    var ScanStream_1 = require_ScanStream();
    var transaction_1 = require_transaction();
    var utils_1 = require_utils2();
    var errors_1 = require_errors2();
    var tracing_1 = require_tracing();
    var applyMixin_1 = require_applyMixin();
    var Commander_1 = require_Commander();
    var lodash_1 = require_lodash();
    var HimportCoordinator_1 = require_HimportCoordinator();
    var MaintenanceManager_1 = require_MaintenanceManager();
    var HimportCoordinator_2 = require_HimportCoordinator();
    var Deque = require_denque();
    var debug = (0, utils_1.Debug)("redis");
    var Redis2 = class _Redis extends Commander_1.default {
      static {
        _a = HimportCoordinator_1.hasHimportCoordinator;
      }
      static {
        this.Cluster = cluster_1.default;
      }
      static {
        this.Command = Command_1.default;
      }
      static {
        this.defaultOptions = RedisOptions_1.DEFAULT_REDIS_OPTIONS;
      }
      /**
       * Create a Redis instance.
       * This is the same as `new Redis()` but is included for compatibility with node-redis.
       */
      static createClient(...args) {
        return new _Redis(...args);
      }
      constructor(arg1, arg2, arg3) {
        super();
        this.status = "wait";
        this.isCluster = false;
        this.maintenanceManager = null;
        this.isMaintHandoffCandidate = false;
        this.staleWatch = false;
        this.reconnectTimeout = null;
        this.connectionEpoch = 0;
        this.retryAttempts = 0;
        this.manuallyClosing = false;
        this[_a] = false;
        this._autoPipelines = /* @__PURE__ */ new Map();
        this._runningAutoPipelines = /* @__PURE__ */ new Set();
        this.parseOptions(arg1, arg2, arg3);
        this.maintConfiguredEndpoint = this.resolveMaintConfiguredEndpoint();
        events_1.EventEmitter.call(this);
        this.options.himportFieldsets = (0, HimportCoordinator_2.cloneHimportFieldsets)(this.options.himportFieldsets);
        if (this.options.himportFieldsets?.length) {
          (0, HimportCoordinator_1.bindHimportCoordinator)(this, new HimportCoordinator_1.default(this.options.himportFieldsets), "standalone");
        }
        if (this.options.maintNotifications !== "disabled") {
          const redis2 = this;
          this.maintenanceManager = new MaintenanceManager_1.default({
            get options() {
              return redis2.options;
            },
            extendPendingCommandTimeouts: (policy) => this.extendPendingCommandTimeouts(policy),
            rearmSocketTimeout: () => this.rearmSocketTimeout(),
            flushOfflineQueue: () => this.flushOfflineQueue(),
            canHandoff: () => this.canHandoffConnection(),
            getConfiguredEndpoint: () => this.getConfiguredEndpoint(),
            createCandidate: (endpoint) => this.createCandidateConnection(endpoint),
            waitForDrain: () => this.waitForCommandQueueToDrain(),
            commitHandoff: (candidate, endpoint) => this.commitHandoff(candidate, endpoint)
          });
          this.on("close", () => {
            if (this.maintenanceManager.handleConnectionClose(Boolean(this.condition?.watching))) {
              this.staleWatch = true;
            }
          });
        }
        this.resetCommandQueue();
        this.resetOfflineQueue();
        if (this.options.Connector) {
          this.connector = new this.options.Connector(this.options);
        } else if (this.options.sentinels) {
          this.connector = new SentinelConnector_1.default(this.options);
        } else {
          this.connector = new connectors_1.StandaloneConnector(this.options);
        }
        if (this.connector instanceof SentinelConnector_1.default) {
          this.connector.emitter = this;
        }
        if (this.options.scripts) {
          Object.entries(this.options.scripts).forEach(([name, definition]) => {
            this.defineCommand(name, definition);
          });
        }
        if (this.options.lazyConnect) {
          this.setStatus("wait");
        } else {
          this.connect().catch(lodash_1.noop);
        }
      }
      get autoPipelineQueueSize() {
        let queued = 0;
        for (const pipeline of this._autoPipelines.values()) {
          queued += pipeline.length;
        }
        return queued;
      }
      /**
       * Create a connection to Redis.
       * This method will be invoked automatically when creating a new Redis instance
       * unless `lazyConnect: true` is passed.
       *
       * When calling this method manually, a Promise is returned, which will
       * be resolved when the connection status is ready. The promise can reject
       * if the connection fails, times out, or if Redis is already connecting/connected.
       */
      connect(callback) {
        const promise = (0, tracing_1.traceConnect)(() => this._connect(), () => {
          const { address, port } = this._getServerAddress();
          return {
            serverAddress: address,
            serverPort: port,
            connectionEpoch: this.connectionEpoch
          };
        });
        return (0, standard_as_callback_1.default)(promise, callback);
      }
      _connect() {
        return new Promise((resolve, reject) => {
          if (this.status === "connecting" || this.status === "connect" || this.status === "ready") {
            reject(new Error("Redis is already connecting/connected"));
            return;
          }
          if (this.status === "end") {
            this.retryAttempts = 0;
            this.manuallyClosing = false;
          }
          this.connectionEpoch += 1;
          this.setStatus("connecting");
          const { options } = this;
          this.condition = {
            select: this.condition?.select ?? options.db,
            auth: options.username ? [options.username, options.password] : options.password,
            subscriber: false,
            protocol: options.protocol,
            replyMapping: options.protocol === 3 && options.replyMapping === "resp3" ? "resp3" : "legacy",
            handshake: false,
            watching: false
          };
          const _this = this;
          (0, standard_as_callback_1.default)(this.connector.connect(function(type, err) {
            _this.silentEmit(type, err);
          }), function(err, stream) {
            if (err) {
              _this.flushQueue(err);
              _this.silentEmit("error", err);
              reject(err);
              _this.setStatus("end");
              return;
            }
            let CONNECT_EVENT = options.tls ? "secureConnect" : "connect";
            if ("sentinels" in options && options.sentinels && !options.enableTLSForSentinelMode) {
              CONNECT_EVENT = "connect";
            }
            _this.stream = stream;
            if (options.noDelay) {
              stream.setNoDelay(true);
            }
            if (typeof options.keepAlive === "number") {
              if (stream.connecting) {
                stream.once(CONNECT_EVENT, () => {
                  stream.setKeepAlive(true, options.keepAlive);
                });
              } else {
                stream.setKeepAlive(true, options.keepAlive);
              }
            }
            if (stream.connecting) {
              stream.once(CONNECT_EVENT, eventHandler.connectHandler(_this, () => _this.flushOfflineQueue()));
              if (options.connectTimeout) {
                let connectTimeoutCleared = false;
                stream.setTimeout(options.connectTimeout, function() {
                  if (connectTimeoutCleared) {
                    return;
                  }
                  stream.setTimeout(0);
                  stream.destroy();
                  const err2 = new Error("connect ETIMEDOUT");
                  err2.errorno = "ETIMEDOUT";
                  err2.code = "ETIMEDOUT";
                  err2.syscall = "connect";
                  eventHandler.errorHandler(_this)(err2);
                });
                stream.once(CONNECT_EVENT, function() {
                  connectTimeoutCleared = true;
                  stream.setTimeout(0);
                });
              }
            } else if (stream.destroyed) {
              const firstError = _this.connector.firstError;
              if (firstError) {
                process.nextTick(() => {
                  eventHandler.errorHandler(_this)(firstError);
                });
              }
              process.nextTick(eventHandler.closeHandler(_this));
            } else {
              process.nextTick(eventHandler.connectHandler(_this, () => _this.flushOfflineQueue()));
            }
            if (!stream.destroyed) {
              stream.once("error", eventHandler.errorHandler(_this));
              stream.once("close", eventHandler.closeHandler(_this));
            }
            const connectionReadyHandler = function() {
              _this.removeListener("close", connectionCloseHandler);
              resolve();
            };
            var connectionCloseHandler = function() {
              _this.removeListener("ready", connectionReadyHandler);
              reject(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG));
            };
            _this.once("ready", connectionReadyHandler);
            _this.once("close", connectionCloseHandler);
          });
        });
      }
      /**
       * Disconnect from Redis.
       *
       * This method closes the connection immediately,
       * and may lose some pending replies that haven't written to client.
       * If you want to wait for the pending replies, use Redis#quit instead.
       */
      disconnect(reconnect = false) {
        if (!reconnect) {
          this.manuallyClosing = true;
        }
        if (this.reconnectTimeout && !reconnect) {
          clearTimeout(this.reconnectTimeout);
          this.reconnectTimeout = null;
        }
        if (this.status === "reconnecting" && !reconnect) {
          this.manuallyClosing = false;
          this.setStatus("end");
          this.flushQueue(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG));
        } else if (this.status === "wait") {
          eventHandler.closeHandler(this)();
        } else {
          this.connector.disconnect();
        }
      }
      /**
       * Disconnect from Redis.
       *
       * @deprecated
       */
      end() {
        this.disconnect();
      }
      /**
       * Create a new instance with the same options as the current one.
       *
       * @example
       * ```js
       * var redis = new Redis(6380);
       * var anotherRedis = redis.duplicate();
       * ```
       */
      duplicate(override) {
        return new _Redis({
          ...this.options,
          ...override ?? {}
        });
      }
      /**
       * Mode of the connection.
       *
       * One of `"normal"`, `"subscriber"`, or `"monitor"`. When the connection is
       * not in `"normal"` mode, certain commands are not allowed.
       */
      get mode() {
        return this.options.monitor ? "monitor" : (0, utils_1.isResp2SubscriberMode)(this.condition) ? "subscriber" : "normal";
      }
      /**
       * Listen for all requests received by the server in real time.
       *
       * This command will create a new connection to Redis and send a
       * MONITOR command via the new connection in order to avoid disturbing
       * the current connection.
       *
       * @param callback The callback function. If omit, a promise will be returned.
       * @example
       * ```js
       * var redis = new Redis();
       * redis.monitor(function (err, monitor) {
       *   // Entering monitoring mode.
       *   monitor.on('monitor', function (time, args, source, database) {
       *     console.log(time + ": " + util.inspect(args));
       *   });
       * });
       *
       * // supports promise as well as other commands
       * redis.monitor().then(function (monitor) {
       *   monitor.on('monitor', function (time, args, source, database) {
       *     console.log(time + ": " + util.inspect(args));
       *   });
       * });
       * ```
       */
      monitor(callback) {
        const monitorInstance = this.duplicate({
          monitor: true,
          lazyConnect: false,
          himportFieldsets: void 0
        });
        return (0, standard_as_callback_1.default)(new Promise(function(resolve, reject) {
          let monitoring = false;
          monitorInstance.once("error", (err) => {
            if (!monitoring) {
              monitorInstance.disconnect();
            }
            reject(err);
          });
          monitorInstance.once("monitoring", function() {
            monitoring = true;
            resolve(monitorInstance);
          });
        }), callback);
      }
      /**
       * Send a command to Redis
       *
       * This method is used internally and in most cases you should not
       * use it directly. If you need to send a command that is not supported
       * by the library, you can use the `call` method:
       *
       * ```js
       * const redis = new Redis();
       *
       * redis.call('set', 'foo', 'bar');
       * // or
       * redis.call(['set', 'foo', 'bar']);
       * ```
       *
       * @ignore
       */
      sendCommand(command, stream) {
        command.setReplyContext(this.condition ?? this.options);
        if (this.status === "wait") {
          this.connect().catch(lodash_1.noop);
        }
        if (this.status === "end") {
          command.reject(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG));
          return command.promise;
        }
        if ((0, utils_1.isResp2SubscriberMode)(this.condition) && !Command_1.default.checkFlag("VALID_IN_SUBSCRIBER_MODE", command.name)) {
          command.reject(new Error("Connection in subscriber mode, only subscriber commands may be used"));
          return command.promise;
        }
        if (this.staleWatch && this.isStaleWatchTransaction(command, stream)) {
          if (!stream || command.name.toLowerCase() === "exec") {
            this.scrubStaleWatch();
          }
          command.reject(new errors_1.WatchError());
          return command.promise;
        }
        if (typeof this.options.commandTimeout === "number") {
          const policy = this.maintenanceManager?.commandTimeoutPolicy();
          if (policy) {
            command.setTimeout(policy.timeout, policy.createTimeoutError);
            command.extendTimeout(policy.timeout, policy.createTimeoutError);
          } else {
            command.setTimeout(this.options.commandTimeout);
          }
        }
        if (!stream && this[HimportCoordinator_1.hasHimportCoordinator] && (0, HimportCoordinator_1.interceptHimportCommand)(this, command, this.status === "ready", () => {
          this.sendCommand(command);
        })) {
          return command.promise;
        }
        const blockingTimeout = this.getBlockingTimeoutInMs(command);
        let writable = (
          // While writes are paused for a connection handoff, every command is
          // retained in the offline queue and replayed after the handoff settles.
          !this.maintenanceManager?.isWritePaused() && (this.status === "ready" || // During handshake, only internal handshake commands may bypass the queue.
          !stream && this.status === "connect" && this.condition?.handshake && (Command_1.default.checkFlag("HANDSHAKE_COMMANDS", command.name) || (0, HimportCoordinator_1.isInternalHimportCommand)(command)) || // Before ready, loading-safe commands remain writable after handshake.
          !stream && this.status === "connect" && !this.condition?.handshake && (0, commands_1.exists)(command.name, { caseInsensitive: true }) && (0, commands_1.hasFlag)(command.name, "loading", { nameCaseInsensitive: true }))
        );
        if (!this.stream) {
          writable = false;
        } else if (!this.stream.writable) {
          writable = false;
        } else if (this.stream._writableState && this.stream._writableState.ended) {
          writable = false;
        }
        if (!writable) {
          if (!this.options.enableOfflineQueue) {
            command.reject(new Error(this.maintenanceManager?.isWritePaused() ? "Command cannot be queued during a connection handoff because enableOfflineQueue is false" : "Stream isn't writeable and enableOfflineQueue options is false"));
            return command.promise;
          }
          if (command.name === "quit" && this.offlineQueue.length === 0) {
            this.disconnect();
            command.resolve(Buffer.from("OK"));
            return command.promise;
          }
          if (debug.enabled) {
            debug("queue command[%s]: %d -> %s(%o)", this._getDescription(), this.condition.select, command.name, command.args);
          }
          this.offlineQueue.push({
            command,
            stream,
            select: this.condition.select
          });
          if (Command_1.default.checkFlag("BLOCKING_COMMANDS", command.name)) {
            const offlineTimeout = this.getConfiguredBlockingTimeout();
            if (offlineTimeout !== void 0) {
              command.setBlockingTimeout(offlineTimeout);
            }
          }
        } else {
          if (debug.enabled) {
            debug("write command[%s]: %d -> %s(%o)", this._getDescription(), this.condition?.select, command.name, command.args);
          }
          if (stream) {
            if ("isPipeline" in stream && stream.isPipeline) {
              stream.write(command.toWritable(stream.destination.redis.stream));
            } else {
              stream.write(command.toWritable(stream));
            }
          } else {
            this.stream.write(command.toWritable(this.stream));
          }
          this.commandQueue.push({
            command,
            stream,
            select: this.condition.select
          });
          this.trackWatchState(command);
          if (blockingTimeout !== void 0) {
            command.setBlockingTimeout(blockingTimeout);
          }
          if (Command_1.default.checkFlag("WILL_DISCONNECT", command.name)) {
            this.manuallyClosing = true;
          }
          if (this.options.socketTimeout !== void 0 && this.socketTimeoutTimer === void 0) {
            this.setSocketTimeout();
          }
        }
        if (command.name.toLowerCase() === "select" && (0, utils_1.isInt)(command.args[0])) {
          const db = parseInt(command.args[0], 10);
          if (this.condition.select !== db) {
            const previousDb = this.condition.select;
            this.condition.select = db;
            this.emit("select", db);
            debug("switch to db [%d]", this.condition.select);
            const reject = command.reject;
            command.reject = (err) => {
              if (err instanceof redis_errors_1.ReplyError && this.condition.select === db) {
                this.condition.select = previousDb;
                debug("select %d rejected, back to db [%d]", db, previousDb);
              }
              reject(err);
            };
          }
        }
        if (!writable || command.isTraced) {
          return command.promise;
        }
        command.isTraced = true;
        return (0, tracing_1.traceCommand)(() => command.promise, () => this._buildCommandContext(command));
      }
      /**
       * Whether this command belongs to a MULTI/EXEC transaction that must abort
       * because its WATCH was invalidated by a connection handoff. A pipelined
       * batch that wraps MULTI is matched command-by-command so the whole batch
       * is rejected uniformly and nothing reaches the wire; standalone MULTI and
       * EXEC cover the `multi({ pipeline: false })` flow.
       */
      isStaleWatchTransaction(command, stream) {
        if (stream) {
          return "isPipeline" in stream && Boolean(stream.containsMulti);
        }
        const name = command.name.toLowerCase();
        return name === "multi" || name === "exec";
      }
      /**
       * Clears an invalidated watch and sends UNWATCH so any watches established
       * after the handoff are dropped too — a retried transaction starts from a
       * pristine watch state.
       */
      scrubStaleWatch() {
        this.staleWatch = false;
        this.unwatch().catch(lodash_1.noop);
      }
      /**
       * Mirrors the server-side watch state of the connection a written command
       * leaves behind, so a handoff can tell whether it invalidates a WATCH.
       */
      trackWatchState(command) {
        if (!this.condition) {
          return;
        }
        switch (command.name.toLowerCase()) {
          case "watch":
            if (!command.inTransaction) {
              this.condition.watching = true;
            }
            break;
          case "unwatch":
          case "exec":
          case "discard":
          case "reset":
            this.condition.watching = false;
            this.staleWatch = false;
            break;
        }
      }
      getBlockingTimeoutInMs(command) {
        if (!Command_1.default.checkFlag("BLOCKING_COMMANDS", command.name)) {
          return void 0;
        }
        const configuredTimeout = this.getConfiguredBlockingTimeout();
        if (configuredTimeout === void 0) {
          return void 0;
        }
        const timeout = command.extractBlockingTimeout();
        if (typeof timeout === "number") {
          if (timeout > 0) {
            return timeout + (this.options.blockingTimeoutGrace ?? RedisOptions_1.DEFAULT_REDIS_OPTIONS.blockingTimeoutGrace);
          }
          return configuredTimeout;
        }
        if (timeout === null) {
          return configuredTimeout;
        }
        return void 0;
      }
      getConfiguredBlockingTimeout() {
        if (typeof this.options.blockingTimeout === "number" && this.options.blockingTimeout > 0) {
          return this.options.blockingTimeout;
        }
        return void 0;
      }
      setSocketTimeout() {
        const stream = this.stream;
        this.armSocketTimeout();
        stream.once("data", () => {
          clearTimeout(this.socketTimeoutTimer);
          this.socketTimeoutTimer = void 0;
          if (this.commandQueue.length === 0)
            return;
          this.setSocketTimeout();
        });
      }
      /**
       * Arms only the timer, deliberately without registering another "data"
       * listener, so a pending timeout can be rescheduled (e.g. relaxed for
       * maintenance) without stacking listeners in setSocketTimeout().
       */
      armSocketTimeout() {
        const stream = this.stream;
        const policy = this.maintenanceManager?.socketTimeoutPolicy() ?? null;
        const timeout = policy ? policy.timeout : this.options.socketTimeout;
        this.socketTimeoutTimer = setTimeout(() => {
          stream.destroy(policy ? policy.createTimeoutError() : new Error(`Socket timeout. Expecting data, but didn't receive any in ${timeout}ms.`));
          this.socketTimeoutTimer = void 0;
        }, timeout);
      }
      /**
       * Extends the deadline of every pending command (written or still queued)
       * so none expires earlier than `timeout` from now. Driven by the
       * maintenance manager when a maintenance window opens.
       */
      extendPendingCommandTimeouts({ timeout, createTimeoutError }) {
        for (const item of this.commandQueue.toArray()) {
          item.command.extendTimeout?.(timeout, createTimeoutError);
        }
        for (const item of this.offlineQueue.toArray()) {
          item.command.extendTimeout?.(timeout, createTimeoutError);
        }
      }
      /**
       * Reschedules a pending socket timeout so the next arm picks up the
       * current timeout policy. Driven by the maintenance manager when a
       * maintenance window opens or the last one closes.
       */
      rearmSocketTimeout() {
        if (this.socketTimeoutTimer === void 0) {
          return;
        }
        clearTimeout(this.socketTimeoutTimer);
        this.socketTimeoutTimer = void 0;
        this.armSocketTimeout();
      }
      /**
       * Replays the offline queue through sendCommand. Shared by the ready
       * handler after a (re)connect and by the maintenance manager after a
       * handoff write pause is resumed.
       */
      flushOfflineQueue() {
        if (this.maintenanceManager?.isWritePaused() || this.offlineQueue.length === 0) {
          return;
        }
        debug("send %d commands in offline queue", this.offlineQueue.length);
        const offlineQueue = this.offlineQueue;
        this.resetOfflineQueue();
        while (offlineQueue.length > 0) {
          const item = offlineQueue.shift();
          if (item.select !== this.condition.select && item.command.name !== "select") {
            this.select(item.select).catch((err) => this.silentEmit("error", err));
          }
          this.sendCommand(item.command, item.stream);
        }
      }
      /**
       * Whether this connection's shape supports a Smart Client Handoff.
       * Subscriber and monitor connections carry state a fresh candidate would
       * lose, so they fall back to the ordinary reconnect path.
       */
      canHandoffConnection() {
        return !this.isMaintHandoffCandidate && this.mode === "normal" && !this.condition?.subscriber;
      }
      /**
       * The endpoint this client is configured against, used as the handoff
       * target when an endpointless MOVING asks for a reconnect against the
       * (re-resolved) configured address. Null for connections a handoff cannot
       * be established for: socket paths, Sentinel, and custom connectors.
       */
      getConfiguredEndpoint() {
        return this.maintConfiguredEndpoint;
      }
      /**
       * Captures the standalone TCP endpoint supplied at construction time before
       * a handoff can replace options.host and options.port with its destination.
       */
      resolveMaintConfiguredEndpoint() {
        if (this.options.sentinels || this.options.Connector || "path" in this.options && this.options.path) {
          return null;
        }
        const { host, port } = this.options;
        if (typeof host !== "string" || typeof port !== "number") {
          return null;
        }
        return { host, port };
      }
      /**
       * Establishes a fully handshaken connection to the given endpoint through
       * a temporary duplicate client. The temporary client keeps owning (and
       * monitoring) the socket until `detachTransport()` is called at the
       * adoption moment, so a failing candidate can never raise an unhandled
       * error event. The temporary client never reconnects on its own.
       */
      async createCandidateConnection(endpoint) {
        if (this.options.sentinels || this.options.Connector || "path" in this.options && this.options.path) {
          throw new Error("Connection handoff is only supported for standalone TCP connections");
        }
        const candidate = this.duplicate({
          host: endpoint.host,
          port: endpoint.port,
          // The candidate must land on the database the connection actually
          // uses, which a runtime SELECT may have changed from options.db.
          db: this.condition?.select ?? this.options.db,
          lazyConnect: true,
          retryStrategy: null,
          reconnectOnError: null,
          himportFieldsets: void 0
        });
        candidate.isMaintHandoffCandidate = true;
        candidate.on("error", lodash_1.noop);
        try {
          await candidate.connect();
        } catch (err) {
          candidate.disconnect();
          throw err;
        }
        return {
          detachTransport: () => candidate.detachReadyTransport(),
          dispose: () => {
            if (candidate.status !== "end") {
              candidate.disconnect();
            }
          }
        };
      }
      /**
       * Detaches this client's transport so another client can adopt it. Only a
       * ready, idle connection in normal mode can be detached; afterwards this
       * client is permanently ended and every listener it registered on the
       * stream is removed.
       */
      detachReadyTransport() {
        if (this.status !== "ready" || this.mode !== "normal" || this.commandQueue.length > 0 || this.offlineQueue.length > 0 || !this.condition || !this.dataHandler) {
          throw new Error("Only a ready and idle candidate connection can be detached");
        }
        const transport = {
          stream: this.stream,
          connector: this.connector,
          condition: this.condition,
          dataHandler: this.dataHandler
        };
        this.maintenanceManager?.reset();
        transport.stream.removeAllListeners("data");
        transport.stream.removeAllListeners("error");
        transport.stream.removeAllListeners("close");
        if (this.socketTimeoutTimer !== void 0) {
          clearTimeout(this.socketTimeoutTimer);
          this.socketTimeoutTimer = void 0;
        }
        this.stream = void 0;
        this.connector = void 0;
        this.dataHandler = void 0;
        this.manuallyClosing = true;
        this.setStatus("end");
        return transport;
      }
      /**
       * Commits a handoff after validating the owner and the ready candidate.
       * Validation precedes detachment so a rejected handoff leaves the candidate
       * owned and disposable. Disposal and installation are synchronous; the
       * offline queue is retained for replay once the caller resumes writes.
       */
      commitHandoff(candidate, endpoint) {
        if (this.status !== "ready") {
          throw new Error(`Cannot adopt a transport while the connection is "${this.status}"`);
        }
        if (this.commandQueue.length > 0) {
          throw new Error("Cannot adopt a transport while commands are awaiting replies");
        }
        if (!this.canHandoffConnection()) {
          throw new Error("Connection no longer supports a handoff");
        }
        const transport = candidate.detachTransport();
        if (this.socketTimeoutTimer !== void 0) {
          clearTimeout(this.socketTimeoutTimer);
          this.socketTimeoutTimer = void 0;
        }
        this.stream.removeAllListeners("data");
        this.stream.removeAllListeners("error");
        this.stream.removeAllListeners("close");
        this.stream.destroy();
        debug("adopt transport %s:%s (epoch %d)", endpoint.host, endpoint.port, this.connectionEpoch + 1);
        if (this.condition?.watching) {
          debug("adopting a transport invalidates an active WATCH");
          this.staleWatch = true;
        }
        this.stream = transport.stream;
        this.connector = transport.connector;
        this.condition = transport.condition;
        if ("host" in this.options) {
          this.options.host = endpoint.host;
          this.options.port = endpoint.port;
        }
        this.connectionEpoch += 1;
        (0, HimportCoordinator_1.getHimportBinding)(this)?.coordinator.beginSession(this);
        this.dataHandler = transport.dataHandler;
        transport.stream.once("error", eventHandler.errorHandler(this));
        transport.stream.once("close", eventHandler.closeHandler(this));
        this.dataHandler.rebind(this, this.maintenanceManager?.handle);
      }
      /**
       * Resolves when every command written to the current connection has
       * received its reply, or rejects when the connection closes first.
       */
      waitForCommandQueueToDrain() {
        if (this.commandQueue.length === 0) {
          return Promise.resolve();
        }
        return new Promise((resolve, reject) => {
          const onDrained = () => {
            cleanup();
            resolve();
          };
          const onClose = () => {
            cleanup();
            reject(new Error("Connection closed while waiting for the command queue"));
          };
          const cleanup = () => {
            this.removeListener(DataHandler_1.COMMAND_QUEUE_DRAINED, onDrained);
            this.removeListener("close", onClose);
          };
          this.once(DataHandler_1.COMMAND_QUEUE_DRAINED, onDrained);
          this.once("close", onClose);
        });
      }
      scanStream(options) {
        return this.createScanStream("scan", { options });
      }
      scanBufferStream(options) {
        return this.createScanStream("scanBuffer", { options });
      }
      sscanStream(key, options) {
        return this.createScanStream("sscan", { key, options });
      }
      sscanBufferStream(key, options) {
        return this.createScanStream("sscanBuffer", { key, options });
      }
      hscanStream(key, options) {
        return this.createScanStream("hscan", { key, options });
      }
      hscanBufferStream(key, options) {
        return this.createScanStream("hscanBuffer", { key, options });
      }
      zscanStream(key, options) {
        return this.createScanStream("zscan", { key, options });
      }
      zscanBufferStream(key, options) {
        return this.createScanStream("zscanBuffer", { key, options });
      }
      /**
       * Emit only when there's at least one listener.
       *
       * @ignore
       */
      silentEmit(eventName, arg) {
        let error;
        if (eventName === "error") {
          error = arg;
          if (this.status === "end") {
            return;
          }
          if (this.manuallyClosing) {
            if (error instanceof Error && (error.message === utils_1.CONNECTION_CLOSED_ERROR_MSG || // @ts-expect-error
            error.syscall === "connect" || // @ts-expect-error
            error.syscall === "read")) {
              return;
            }
          }
        }
        if (this.listeners(eventName).length > 0) {
          return this.emit.apply(this, arguments);
        }
        if (error && error instanceof Error) {
          console.error("[ioredis] Unhandled error event:", error.stack);
        }
        return false;
      }
      /**
       * @ignore
       */
      recoverFromFatalError(_commandError, err, options) {
        this.flushQueue(err, options);
        this.silentEmit("error", err);
        this.disconnect(true);
      }
      /**
       * @ignore
       */
      handleReconnection(err, item) {
        let needReconnect = false;
        const ignoreReconnectOnError = Command_1.default.checkFlag("IGNORE_RECONNECT_ON_ERROR", item.command.name) || this.condition?.handshake && Command_1.default.checkFlag("HANDSHAKE_COMMANDS", item.command.name);
        if (this.options.reconnectOnError && !ignoreReconnectOnError) {
          needReconnect = this.options.reconnectOnError(err);
        }
        switch (needReconnect) {
          case 1:
          case true:
            if (this.status !== "reconnecting") {
              this.disconnect(true);
            }
            item.command.reject(err);
            break;
          case 2:
            if (this.status !== "reconnecting") {
              this.disconnect(true);
            }
            if (this.condition?.select !== item.select && item.command.name !== "select") {
              this.select(item.select).catch((err2) => this.silentEmit("error", err2));
            }
            this.sendCommand(item.command);
            break;
          default:
            item.command.reject(err);
        }
      }
      /**
       * @ignore
       */
      _getServerAddress() {
        if ("path" in this.options && this.options.path) {
          return { address: this.options.path, port: void 0 };
        }
        return {
          address: "host" in this.options && this.options.host || "localhost",
          port: "port" in this.options && this.options.port || 6379
        };
      }
      _buildCommandContext(command) {
        const { address, port } = this._getServerAddress();
        return {
          command: command.name,
          args: (0, tracing_1.sanitizeArgs)(command.name, command.args),
          database: this.condition?.select ?? this.options.db ?? 0,
          serverAddress: address,
          serverPort: port
        };
      }
      _buildBatchContext(batchSize) {
        const { address, port } = this._getServerAddress();
        return {
          batchMode: "MULTI",
          batchSize,
          database: this.condition?.select ?? this.options.db ?? 0,
          serverAddress: address,
          serverPort: port
        };
      }
      /**
       * Get description of the connection. Used for debugging.
       */
      _getDescription() {
        let description;
        if ("path" in this.options && this.options.path) {
          description = this.options.path;
        } else if (this.stream && this.stream.remoteAddress && this.stream.remotePort) {
          description = this.stream.remoteAddress + ":" + this.stream.remotePort;
        } else if ("host" in this.options && this.options.host) {
          description = this.options.host + ":" + this.options.port;
        } else {
          description = "";
        }
        if (this.options.connectionName) {
          description += ` (${this.options.connectionName})`;
        }
        return description;
      }
      resetCommandQueue() {
        this.commandQueue = new Deque();
      }
      resetOfflineQueue() {
        this.offlineQueue = new Deque();
      }
      parseOptions(...args) {
        const options = {};
        let isTls = false;
        for (let i = 0; i < args.length; ++i) {
          const arg = args[i];
          if (arg === null || typeof arg === "undefined") {
            continue;
          }
          if (typeof arg === "object") {
            (0, lodash_1.defaults)(options, arg);
          } else if (typeof arg === "string") {
            (0, lodash_1.defaults)(options, (0, utils_1.parseURL)(arg));
            if (arg.startsWith("rediss://")) {
              isTls = true;
            }
          } else if (typeof arg === "number") {
            options.port = arg;
          } else {
            throw new Error("Invalid argument " + arg);
          }
        }
        if (isTls) {
          (0, lodash_1.defaults)(options, { tls: true });
        }
        (0, lodash_1.defaults)(options, _Redis.defaultOptions);
        if (typeof options.port === "string") {
          options.port = parseInt(options.port, 10);
        }
        if (typeof options.db === "string") {
          options.db = parseInt(options.db, 10);
        }
        if (options.replyMapping === "resp3" && options.protocol !== 3) {
          throw new Error('The "resp3" replyMapping is only supported with protocol 3');
        }
        this.options = (0, utils_1.resolveTLSProfile)(options);
      }
      /**
       * Change instance's status
       */
      setStatus(status, arg) {
        if (debug.enabled) {
          debug("status[%s]: %s -> %s", this._getDescription(), this.status || "[empty]", status);
        }
        this.status = status;
        process.nextTick(this.emit.bind(this, status, arg));
      }
      createScanStream(command, { key, options = {} }) {
        return new ScanStream_1.default({
          objectMode: true,
          key,
          redis: this,
          command,
          ...options
        });
      }
      /**
       * Flush offline queue and command queue with error.
       *
       * @param error The error object to send to the commands
       * @param options options
       */
      flushQueue(error, options) {
        options = (0, lodash_1.defaults)({}, options, {
          offlineQueue: true,
          commandQueue: true
        });
        let item;
        if (options.offlineQueue) {
          while (item = this.offlineQueue.shift()) {
            item.command.reject(error);
          }
        }
        if (options.commandQueue) {
          if (this.commandQueue.length > 0) {
            if (this.stream) {
              this.stream.removeAllListeners("data");
            }
            while (item = this.commandQueue.shift()) {
              item.command.reject(error);
            }
          }
        }
      }
      /**
       * Check whether Redis has finished loading the persistent data and is able to
       * process commands.
       */
      _readyCheck(callback) {
        const _this = this;
        this.info(function(err, res) {
          if (err) {
            if (err.message && err.message.includes("NOPERM")) {
              console.warn(`Skipping the ready check because INFO command fails: "${err.message}". You can disable ready check with "enableReadyCheck". More: https://github.com/luin/ioredis/wiki/Disable-ready-check.`);
              return callback(null, {});
            }
            return callback(err);
          }
          if (typeof res !== "string") {
            return callback(null, res);
          }
          const info = {};
          const lines = res.split("\r\n");
          for (let i = 0; i < lines.length; ++i) {
            const [fieldName, ...fieldValueParts] = lines[i].split(":");
            const fieldValue = fieldValueParts.join(":");
            if (fieldValue) {
              info[fieldName] = fieldValue;
            }
          }
          if (!info.loading || info.loading === "0") {
            callback(null, info);
          } else {
            const loadingEtaMs = (info.loading_eta_seconds || 1) * 1e3;
            const retryTime = _this.options.maxLoadingRetryTime && _this.options.maxLoadingRetryTime < loadingEtaMs ? _this.options.maxLoadingRetryTime : loadingEtaMs;
            debug("Redis server still loading, trying again in " + retryTime + "ms");
            setTimeout(function() {
              _this._readyCheck(callback);
            }, retryTime);
          }
        }).catch(lodash_1.noop);
      }
    };
    (0, applyMixin_1.default)(Redis2, events_1.EventEmitter);
    (0, transaction_1.addTransactionSupport)(Redis2.prototype);
    exports2.default = Redis2;
  }
});

// node_modules/ioredis/built/index.js
var require_built3 = __commonJS({
  "node_modules/ioredis/built/index.js"(exports2, module2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.print = exports2.ReplyError = exports2.SocketTimeoutDuringMaintenanceError = exports2.MaxRetriesPerRequestError = exports2.CommandTimeoutDuringMaintenanceError = exports2.WatchError = exports2.SentinelIterator = exports2.SentinelConnector = exports2.AbstractConnector = exports2.Pipeline = exports2.ScanStream = exports2.Command = exports2.Cluster = exports2.Redis = exports2.default = void 0;
    exports2 = module2.exports = require_Redis().default;
    var Redis_1 = require_Redis();
    Object.defineProperty(exports2, "default", { enumerable: true, get: function() {
      return Redis_1.default;
    } });
    var Redis_2 = require_Redis();
    Object.defineProperty(exports2, "Redis", { enumerable: true, get: function() {
      return Redis_2.default;
    } });
    var cluster_1 = require_cluster();
    Object.defineProperty(exports2, "Cluster", { enumerable: true, get: function() {
      return cluster_1.default;
    } });
    var Command_1 = require_Command();
    Object.defineProperty(exports2, "Command", { enumerable: true, get: function() {
      return Command_1.default;
    } });
    var ScanStream_1 = require_ScanStream();
    Object.defineProperty(exports2, "ScanStream", { enumerable: true, get: function() {
      return ScanStream_1.default;
    } });
    var Pipeline_1 = require_Pipeline();
    Object.defineProperty(exports2, "Pipeline", { enumerable: true, get: function() {
      return Pipeline_1.default;
    } });
    var AbstractConnector_1 = require_AbstractConnector();
    Object.defineProperty(exports2, "AbstractConnector", { enumerable: true, get: function() {
      return AbstractConnector_1.default;
    } });
    var SentinelConnector_1 = require_SentinelConnector();
    Object.defineProperty(exports2, "SentinelConnector", { enumerable: true, get: function() {
      return SentinelConnector_1.default;
    } });
    Object.defineProperty(exports2, "SentinelIterator", { enumerable: true, get: function() {
      return SentinelConnector_1.SentinelIterator;
    } });
    var errors_1 = require_errors2();
    Object.defineProperty(exports2, "WatchError", { enumerable: true, get: function() {
      return errors_1.WatchError;
    } });
    Object.defineProperty(exports2, "CommandTimeoutDuringMaintenanceError", { enumerable: true, get: function() {
      return errors_1.CommandTimeoutDuringMaintenanceError;
    } });
    Object.defineProperty(exports2, "MaxRetriesPerRequestError", { enumerable: true, get: function() {
      return errors_1.MaxRetriesPerRequestError;
    } });
    Object.defineProperty(exports2, "SocketTimeoutDuringMaintenanceError", { enumerable: true, get: function() {
      return errors_1.SocketTimeoutDuringMaintenanceError;
    } });
    exports2.ReplyError = require_redis_errors().ReplyError;
    Object.defineProperty(exports2, "Promise", {
      get() {
        console.warn("ioredis v5 does not support plugging third-party Promise library anymore. Native Promise will be used.");
        return Promise;
      },
      set(_lib) {
        console.warn("ioredis v5 does not support plugging third-party Promise library anymore. Native Promise will be used.");
      }
    });
    function print(err, reply) {
      if (err) {
        console.log("Error: " + err);
      } else {
        console.log("Reply: " + reply);
      }
    }
    exports2.print = print;
  }
});

// node_modules/chess.js/dist/cjs/chess.js
var require_chess = __commonJS({
  "node_modules/chess.js/dist/cjs/chess.js"(exports2) {
    "use strict";
    function rootNode(comment) {
      return comment !== null ? { comment, variations: [] } : { variations: [] };
    }
    function node(move, suffix, nag, comment, variations) {
      const node2 = { move, variations };
      if (suffix) {
        node2.suffix = suffix;
      }
      if (nag) {
        node2.nag = nag;
      }
      if (comment !== null) {
        node2.comment = comment;
      }
      return node2;
    }
    function lineToTree(...nodes) {
      const [root, ...rest] = nodes;
      let parent = root;
      for (const child of rest) {
        if (child !== null) {
          parent.variations = [child, ...child.variations];
          child.variations = [];
          parent = child;
        }
      }
      return root;
    }
    function pgn(headers, game) {
      if (game.marker && game.marker.comment) {
        let node2 = game.root;
        while (true) {
          const next = node2.variations[0];
          if (!next) {
            node2.comment = game.marker.comment;
            break;
          }
          node2 = next;
        }
      }
      return {
        headers,
        root: game.root,
        result: (game.marker && game.marker.result) ?? void 0
      };
    }
    function peg$subclass(child, parent) {
      function C() {
        this.constructor = child;
      }
      C.prototype = parent.prototype;
      child.prototype = new C();
    }
    function peg$SyntaxError(message, expected, found, location) {
      var self = Error.call(this, message);
      if (Object.setPrototypeOf) {
        Object.setPrototypeOf(self, peg$SyntaxError.prototype);
      }
      self.expected = expected;
      self.found = found;
      self.location = location;
      self.name = "SyntaxError";
      return self;
    }
    peg$subclass(peg$SyntaxError, Error);
    function peg$padEnd(str, targetLength, padString) {
      padString = padString || " ";
      if (str.length > targetLength) {
        return str;
      }
      targetLength -= str.length;
      padString += padString.repeat(targetLength);
      return str + padString.slice(0, targetLength);
    }
    peg$SyntaxError.prototype.format = function(sources) {
      var str = "Error: " + this.message;
      if (this.location) {
        var src = null;
        var k;
        for (k = 0; k < sources.length; k++) {
          if (sources[k].source === this.location.source) {
            src = sources[k].text.split(/\r\n|\n|\r/g);
            break;
          }
        }
        var s = this.location.start;
        var offset_s = this.location.source && typeof this.location.source.offset === "function" ? this.location.source.offset(s) : s;
        var loc = this.location.source + ":" + offset_s.line + ":" + offset_s.column;
        if (src) {
          var e = this.location.end;
          var filler = peg$padEnd("", offset_s.line.toString().length, " ");
          var line = src[s.line - 1];
          var last = s.line === e.line ? e.column : line.length + 1;
          var hatLen = last - s.column || 1;
          str += "\n --> " + loc + "\n" + filler + " |\n" + offset_s.line + " | " + line + "\n" + filler + " | " + peg$padEnd("", s.column - 1, " ") + peg$padEnd("", hatLen, "^");
        } else {
          str += "\n at " + loc;
        }
      }
      return str;
    };
    peg$SyntaxError.buildMessage = function(expected, found) {
      var DESCRIBE_EXPECTATION_FNS = {
        literal: function(expectation) {
          return '"' + literalEscape(expectation.text) + '"';
        },
        class: function(expectation) {
          var escapedParts = expectation.parts.map(function(part) {
            return Array.isArray(part) ? classEscape(part[0]) + "-" + classEscape(part[1]) : classEscape(part);
          });
          return "[" + (expectation.inverted ? "^" : "") + escapedParts.join("") + "]";
        },
        any: function() {
          return "any character";
        },
        end: function() {
          return "end of input";
        },
        other: function(expectation) {
          return expectation.description;
        }
      };
      function hex(ch) {
        return ch.charCodeAt(0).toString(16).toUpperCase();
      }
      function literalEscape(s) {
        return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, function(ch) {
          return "\\x0" + hex(ch);
        }).replace(/[\x10-\x1F\x7F-\x9F]/g, function(ch) {
          return "\\x" + hex(ch);
        });
      }
      function classEscape(s) {
        return s.replace(/\\/g, "\\\\").replace(/\]/g, "\\]").replace(/\^/g, "\\^").replace(/-/g, "\\-").replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, function(ch) {
          return "\\x0" + hex(ch);
        }).replace(/[\x10-\x1F\x7F-\x9F]/g, function(ch) {
          return "\\x" + hex(ch);
        });
      }
      function describeExpectation(expectation) {
        return DESCRIBE_EXPECTATION_FNS[expectation.type](expectation);
      }
      function describeExpected(expected2) {
        var descriptions = expected2.map(describeExpectation);
        var i, j;
        descriptions.sort();
        if (descriptions.length > 0) {
          for (i = 1, j = 1; i < descriptions.length; i++) {
            if (descriptions[i - 1] !== descriptions[i]) {
              descriptions[j] = descriptions[i];
              j++;
            }
          }
          descriptions.length = j;
        }
        switch (descriptions.length) {
          case 1:
            return descriptions[0];
          case 2:
            return descriptions[0] + " or " + descriptions[1];
          default:
            return descriptions.slice(0, -1).join(", ") + ", or " + descriptions[descriptions.length - 1];
        }
      }
      function describeFound(found2) {
        return found2 ? '"' + literalEscape(found2) + '"' : "end of input";
      }
      return "Expected " + describeExpected(expected) + " but " + describeFound(found) + " found.";
    };
    function peg$parse(input, options) {
      options = options !== void 0 ? options : {};
      var peg$FAILED = {};
      var peg$source = options.grammarSource;
      var peg$startRuleFunctions = { pgn: peg$parsepgn };
      var peg$startRuleFunction = peg$parsepgn;
      var peg$c0 = "[";
      var peg$c1 = '"';
      var peg$c2 = "]";
      var peg$c3 = ".";
      var peg$c4 = "O-O-O";
      var peg$c5 = "O-O";
      var peg$c6 = "0-0-0";
      var peg$c7 = "0-0";
      var peg$c8 = "$";
      var peg$c9 = "{";
      var peg$c10 = "}";
      var peg$c11 = ";";
      var peg$c12 = "(";
      var peg$c13 = ")";
      var peg$c14 = "1-0";
      var peg$c15 = "0-1";
      var peg$c16 = "1/2-1/2";
      var peg$c17 = "*";
      var peg$r0 = /^[a-zA-Z]/;
      var peg$r1 = /^[^"]/;
      var peg$r2 = /^[0-9]/;
      var peg$r3 = /^[.]/;
      var peg$r4 = /^[a-zA-Z1-8\-=]/;
      var peg$r5 = /^[+#]/;
      var peg$r6 = /^[!?]/;
      var peg$r7 = /^[^}]/;
      var peg$r8 = /^[^\r\n]/;
      var peg$r9 = /^[ \t\r\n]/;
      var peg$e0 = peg$otherExpectation("tag pair");
      var peg$e1 = peg$literalExpectation("[", false);
      var peg$e2 = peg$literalExpectation('"', false);
      var peg$e3 = peg$literalExpectation("]", false);
      var peg$e4 = peg$otherExpectation("tag name");
      var peg$e5 = peg$classExpectation([["a", "z"], ["A", "Z"]], false, false);
      var peg$e6 = peg$otherExpectation("tag value");
      var peg$e7 = peg$classExpectation(['"'], true, false);
      var peg$e8 = peg$otherExpectation("move number");
      var peg$e9 = peg$classExpectation([["0", "9"]], false, false);
      var peg$e10 = peg$literalExpectation(".", false);
      var peg$e11 = peg$classExpectation(["."], false, false);
      var peg$e12 = peg$otherExpectation("standard algebraic notation");
      var peg$e13 = peg$literalExpectation("O-O-O", false);
      var peg$e14 = peg$literalExpectation("O-O", false);
      var peg$e15 = peg$literalExpectation("0-0-0", false);
      var peg$e16 = peg$literalExpectation("0-0", false);
      var peg$e17 = peg$classExpectation([["a", "z"], ["A", "Z"], ["1", "8"], "-", "="], false, false);
      var peg$e18 = peg$classExpectation(["+", "#"], false, false);
      var peg$e19 = peg$otherExpectation("suffix annotation");
      var peg$e20 = peg$classExpectation(["!", "?"], false, false);
      var peg$e21 = peg$otherExpectation("NAG");
      var peg$e22 = peg$literalExpectation("$", false);
      var peg$e23 = peg$otherExpectation("brace comment");
      var peg$e24 = peg$literalExpectation("{", false);
      var peg$e25 = peg$classExpectation(["}"], true, false);
      var peg$e26 = peg$literalExpectation("}", false);
      var peg$e27 = peg$otherExpectation("rest of line comment");
      var peg$e28 = peg$literalExpectation(";", false);
      var peg$e29 = peg$classExpectation(["\r", "\n"], true, false);
      var peg$e30 = peg$otherExpectation("variation");
      var peg$e31 = peg$literalExpectation("(", false);
      var peg$e32 = peg$literalExpectation(")", false);
      var peg$e33 = peg$otherExpectation("game termination marker");
      var peg$e34 = peg$literalExpectation("1-0", false);
      var peg$e35 = peg$literalExpectation("0-1", false);
      var peg$e36 = peg$literalExpectation("1/2-1/2", false);
      var peg$e37 = peg$literalExpectation("*", false);
      var peg$e38 = peg$otherExpectation("whitespace");
      var peg$e39 = peg$classExpectation([" ", "	", "\r", "\n"], false, false);
      var peg$f0 = function(headers, game) {
        return pgn(headers, game);
      };
      var peg$f1 = function(tagPairs) {
        return Object.fromEntries(tagPairs);
      };
      var peg$f2 = function(tagName, tagValue) {
        return [tagName, tagValue];
      };
      var peg$f3 = function(root, marker) {
        return { root, marker };
      };
      var peg$f4 = function(comment, moves) {
        return lineToTree(rootNode(comment), ...moves.flat());
      };
      var peg$f5 = function(san, suffix, nag, comment, variations) {
        return node(san, suffix, nag, comment, variations);
      };
      var peg$f6 = function(nag) {
        return nag;
      };
      var peg$f7 = function(comment) {
        return comment.replace(/[\r\n]+/g, " ");
      };
      var peg$f8 = function(comment) {
        return comment.trim();
      };
      var peg$f9 = function(line) {
        return line;
      };
      var peg$f10 = function(result, comment) {
        return { result, comment };
      };
      var peg$currPos = options.peg$currPos | 0;
      var peg$posDetailsCache = [{ line: 1, column: 1 }];
      var peg$maxFailPos = peg$currPos;
      var peg$maxFailExpected = options.peg$maxFailExpected || [];
      var peg$silentFails = options.peg$silentFails | 0;
      var peg$result;
      if (options.startRule) {
        if (!(options.startRule in peg$startRuleFunctions)) {
          throw new Error(`Can't start parsing from rule "` + options.startRule + '".');
        }
        peg$startRuleFunction = peg$startRuleFunctions[options.startRule];
      }
      function peg$literalExpectation(text, ignoreCase) {
        return { type: "literal", text, ignoreCase };
      }
      function peg$classExpectation(parts, inverted, ignoreCase) {
        return { type: "class", parts, inverted, ignoreCase };
      }
      function peg$endExpectation() {
        return { type: "end" };
      }
      function peg$otherExpectation(description) {
        return { type: "other", description };
      }
      function peg$computePosDetails(pos) {
        var details = peg$posDetailsCache[pos];
        var p;
        if (details) {
          return details;
        } else {
          if (pos >= peg$posDetailsCache.length) {
            p = peg$posDetailsCache.length - 1;
          } else {
            p = pos;
            while (!peg$posDetailsCache[--p]) {
            }
          }
          details = peg$posDetailsCache[p];
          details = {
            line: details.line,
            column: details.column
          };
          while (p < pos) {
            if (input.charCodeAt(p) === 10) {
              details.line++;
              details.column = 1;
            } else {
              details.column++;
            }
            p++;
          }
          peg$posDetailsCache[pos] = details;
          return details;
        }
      }
      function peg$computeLocation(startPos, endPos, offset) {
        var startPosDetails = peg$computePosDetails(startPos);
        var endPosDetails = peg$computePosDetails(endPos);
        var res = {
          source: peg$source,
          start: {
            offset: startPos,
            line: startPosDetails.line,
            column: startPosDetails.column
          },
          end: {
            offset: endPos,
            line: endPosDetails.line,
            column: endPosDetails.column
          }
        };
        return res;
      }
      function peg$fail(expected) {
        if (peg$currPos < peg$maxFailPos) {
          return;
        }
        if (peg$currPos > peg$maxFailPos) {
          peg$maxFailPos = peg$currPos;
          peg$maxFailExpected = [];
        }
        peg$maxFailExpected.push(expected);
      }
      function peg$buildStructuredError(expected, found, location) {
        return new peg$SyntaxError(
          peg$SyntaxError.buildMessage(expected, found),
          expected,
          found,
          location
        );
      }
      function peg$parsepgn() {
        var s0, s1, s2;
        s0 = peg$currPos;
        s1 = peg$parsetagPairSection();
        s2 = peg$parsemoveTextSection();
        s0 = peg$f0(s1, s2);
        return s0;
      }
      function peg$parsetagPairSection() {
        var s0, s1, s2;
        s0 = peg$currPos;
        s1 = [];
        s2 = peg$parsetagPair();
        while (s2 !== peg$FAILED) {
          s1.push(s2);
          s2 = peg$parsetagPair();
        }
        s2 = peg$parse_();
        s0 = peg$f1(s1);
        return s0;
      }
      function peg$parsetagPair() {
        var s0, s2, s4, s6, s7, s8, s10;
        peg$silentFails++;
        s0 = peg$currPos;
        peg$parse_();
        if (input.charCodeAt(peg$currPos) === 91) {
          s2 = peg$c0;
          peg$currPos++;
        } else {
          s2 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e1);
          }
        }
        if (s2 !== peg$FAILED) {
          peg$parse_();
          s4 = peg$parsetagName();
          if (s4 !== peg$FAILED) {
            peg$parse_();
            if (input.charCodeAt(peg$currPos) === 34) {
              s6 = peg$c1;
              peg$currPos++;
            } else {
              s6 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e2);
              }
            }
            if (s6 !== peg$FAILED) {
              s7 = peg$parsetagValue();
              if (input.charCodeAt(peg$currPos) === 34) {
                s8 = peg$c1;
                peg$currPos++;
              } else {
                s8 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e2);
                }
              }
              if (s8 !== peg$FAILED) {
                peg$parse_();
                if (input.charCodeAt(peg$currPos) === 93) {
                  s10 = peg$c2;
                  peg$currPos++;
                } else {
                  s10 = peg$FAILED;
                  if (peg$silentFails === 0) {
                    peg$fail(peg$e3);
                  }
                }
                if (s10 !== peg$FAILED) {
                  s0 = peg$f2(s4, s7);
                } else {
                  peg$currPos = s0;
                  s0 = peg$FAILED;
                }
              } else {
                peg$currPos = s0;
                s0 = peg$FAILED;
              }
            } else {
              peg$currPos = s0;
              s0 = peg$FAILED;
            }
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
        peg$silentFails--;
        if (s0 === peg$FAILED) {
          if (peg$silentFails === 0) {
            peg$fail(peg$e0);
          }
        }
        return s0;
      }
      function peg$parsetagName() {
        var s0, s1, s2;
        peg$silentFails++;
        s0 = peg$currPos;
        s1 = [];
        s2 = input.charAt(peg$currPos);
        if (peg$r0.test(s2)) {
          peg$currPos++;
        } else {
          s2 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e5);
          }
        }
        if (s2 !== peg$FAILED) {
          while (s2 !== peg$FAILED) {
            s1.push(s2);
            s2 = input.charAt(peg$currPos);
            if (peg$r0.test(s2)) {
              peg$currPos++;
            } else {
              s2 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e5);
              }
            }
          }
        } else {
          s1 = peg$FAILED;
        }
        if (s1 !== peg$FAILED) {
          s0 = input.substring(s0, peg$currPos);
        } else {
          s0 = s1;
        }
        peg$silentFails--;
        if (s0 === peg$FAILED) {
          s1 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e4);
          }
        }
        return s0;
      }
      function peg$parsetagValue() {
        var s0, s1, s2;
        peg$silentFails++;
        s0 = peg$currPos;
        s1 = [];
        s2 = input.charAt(peg$currPos);
        if (peg$r1.test(s2)) {
          peg$currPos++;
        } else {
          s2 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e7);
          }
        }
        while (s2 !== peg$FAILED) {
          s1.push(s2);
          s2 = input.charAt(peg$currPos);
          if (peg$r1.test(s2)) {
            peg$currPos++;
          } else {
            s2 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e7);
            }
          }
        }
        s0 = input.substring(s0, peg$currPos);
        peg$silentFails--;
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e6);
        }
        return s0;
      }
      function peg$parsemoveTextSection() {
        var s0, s1, s3;
        s0 = peg$currPos;
        s1 = peg$parseline();
        peg$parse_();
        s3 = peg$parsegameTerminationMarker();
        if (s3 === peg$FAILED) {
          s3 = null;
        }
        peg$parse_();
        s0 = peg$f3(s1, s3);
        return s0;
      }
      function peg$parseline() {
        var s0, s1, s2, s3;
        s0 = peg$currPos;
        s1 = peg$parsecomment();
        if (s1 === peg$FAILED) {
          s1 = null;
        }
        s2 = [];
        s3 = peg$parsemove();
        while (s3 !== peg$FAILED) {
          s2.push(s3);
          s3 = peg$parsemove();
        }
        s0 = peg$f4(s1, s2);
        return s0;
      }
      function peg$parsemove() {
        var s0, s4, s5, s6, s7, s8, s9, s10;
        s0 = peg$currPos;
        peg$parse_();
        peg$parsemoveNumber();
        peg$parse_();
        s4 = peg$parsesan();
        if (s4 !== peg$FAILED) {
          s5 = peg$parsesuffixAnnotation();
          if (s5 === peg$FAILED) {
            s5 = null;
          }
          s6 = [];
          s7 = peg$parsenag();
          while (s7 !== peg$FAILED) {
            s6.push(s7);
            s7 = peg$parsenag();
          }
          s7 = peg$parse_();
          s8 = peg$parsecomment();
          if (s8 === peg$FAILED) {
            s8 = null;
          }
          s9 = [];
          s10 = peg$parsevariation();
          while (s10 !== peg$FAILED) {
            s9.push(s10);
            s10 = peg$parsevariation();
          }
          s0 = peg$f5(s4, s5, s6, s8, s9);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
        return s0;
      }
      function peg$parsemoveNumber() {
        var s0, s1, s2, s3, s4, s5;
        peg$silentFails++;
        s0 = peg$currPos;
        s1 = [];
        s2 = input.charAt(peg$currPos);
        if (peg$r2.test(s2)) {
          peg$currPos++;
        } else {
          s2 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e9);
          }
        }
        while (s2 !== peg$FAILED) {
          s1.push(s2);
          s2 = input.charAt(peg$currPos);
          if (peg$r2.test(s2)) {
            peg$currPos++;
          } else {
            s2 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e9);
            }
          }
        }
        if (input.charCodeAt(peg$currPos) === 46) {
          s2 = peg$c3;
          peg$currPos++;
        } else {
          s2 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e10);
          }
        }
        if (s2 !== peg$FAILED) {
          s3 = peg$parse_();
          s4 = [];
          s5 = input.charAt(peg$currPos);
          if (peg$r3.test(s5)) {
            peg$currPos++;
          } else {
            s5 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e11);
            }
          }
          while (s5 !== peg$FAILED) {
            s4.push(s5);
            s5 = input.charAt(peg$currPos);
            if (peg$r3.test(s5)) {
              peg$currPos++;
            } else {
              s5 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e11);
              }
            }
          }
          s1 = [s1, s2, s3, s4];
          s0 = s1;
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
        peg$silentFails--;
        if (s0 === peg$FAILED) {
          s1 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e8);
          }
        }
        return s0;
      }
      function peg$parsesan() {
        var s0, s1, s2, s3, s4, s5;
        peg$silentFails++;
        s0 = peg$currPos;
        s1 = peg$currPos;
        if (input.substr(peg$currPos, 5) === peg$c4) {
          s2 = peg$c4;
          peg$currPos += 5;
        } else {
          s2 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e13);
          }
        }
        if (s2 === peg$FAILED) {
          if (input.substr(peg$currPos, 3) === peg$c5) {
            s2 = peg$c5;
            peg$currPos += 3;
          } else {
            s2 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e14);
            }
          }
          if (s2 === peg$FAILED) {
            if (input.substr(peg$currPos, 5) === peg$c6) {
              s2 = peg$c6;
              peg$currPos += 5;
            } else {
              s2 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e15);
              }
            }
            if (s2 === peg$FAILED) {
              if (input.substr(peg$currPos, 3) === peg$c7) {
                s2 = peg$c7;
                peg$currPos += 3;
              } else {
                s2 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e16);
                }
              }
              if (s2 === peg$FAILED) {
                s2 = peg$currPos;
                s3 = input.charAt(peg$currPos);
                if (peg$r0.test(s3)) {
                  peg$currPos++;
                } else {
                  s3 = peg$FAILED;
                  if (peg$silentFails === 0) {
                    peg$fail(peg$e5);
                  }
                }
                if (s3 !== peg$FAILED) {
                  s4 = [];
                  s5 = input.charAt(peg$currPos);
                  if (peg$r4.test(s5)) {
                    peg$currPos++;
                  } else {
                    s5 = peg$FAILED;
                    if (peg$silentFails === 0) {
                      peg$fail(peg$e17);
                    }
                  }
                  if (s5 !== peg$FAILED) {
                    while (s5 !== peg$FAILED) {
                      s4.push(s5);
                      s5 = input.charAt(peg$currPos);
                      if (peg$r4.test(s5)) {
                        peg$currPos++;
                      } else {
                        s5 = peg$FAILED;
                        if (peg$silentFails === 0) {
                          peg$fail(peg$e17);
                        }
                      }
                    }
                  } else {
                    s4 = peg$FAILED;
                  }
                  if (s4 !== peg$FAILED) {
                    s3 = [s3, s4];
                    s2 = s3;
                  } else {
                    peg$currPos = s2;
                    s2 = peg$FAILED;
                  }
                } else {
                  peg$currPos = s2;
                  s2 = peg$FAILED;
                }
              }
            }
          }
        }
        if (s2 !== peg$FAILED) {
          s3 = input.charAt(peg$currPos);
          if (peg$r5.test(s3)) {
            peg$currPos++;
          } else {
            s3 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e18);
            }
          }
          if (s3 === peg$FAILED) {
            s3 = null;
          }
          s2 = [s2, s3];
          s1 = s2;
        } else {
          peg$currPos = s1;
          s1 = peg$FAILED;
        }
        if (s1 !== peg$FAILED) {
          s0 = input.substring(s0, peg$currPos);
        } else {
          s0 = s1;
        }
        peg$silentFails--;
        if (s0 === peg$FAILED) {
          s1 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e12);
          }
        }
        return s0;
      }
      function peg$parsesuffixAnnotation() {
        var s0, s1, s2;
        peg$silentFails++;
        s0 = peg$currPos;
        s1 = [];
        s2 = input.charAt(peg$currPos);
        if (peg$r6.test(s2)) {
          peg$currPos++;
        } else {
          s2 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e20);
          }
        }
        while (s2 !== peg$FAILED) {
          s1.push(s2);
          if (s1.length >= 2) {
            s2 = peg$FAILED;
          } else {
            s2 = input.charAt(peg$currPos);
            if (peg$r6.test(s2)) {
              peg$currPos++;
            } else {
              s2 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e20);
              }
            }
          }
        }
        if (s1.length < 1) {
          peg$currPos = s0;
          s0 = peg$FAILED;
        } else {
          s0 = s1;
        }
        peg$silentFails--;
        if (s0 === peg$FAILED) {
          s1 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e19);
          }
        }
        return s0;
      }
      function peg$parsenag() {
        var s0, s2, s3, s4, s5;
        peg$silentFails++;
        s0 = peg$currPos;
        peg$parse_();
        if (input.charCodeAt(peg$currPos) === 36) {
          s2 = peg$c8;
          peg$currPos++;
        } else {
          s2 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e22);
          }
        }
        if (s2 !== peg$FAILED) {
          s3 = peg$currPos;
          s4 = [];
          s5 = input.charAt(peg$currPos);
          if (peg$r2.test(s5)) {
            peg$currPos++;
          } else {
            s5 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e9);
            }
          }
          if (s5 !== peg$FAILED) {
            while (s5 !== peg$FAILED) {
              s4.push(s5);
              s5 = input.charAt(peg$currPos);
              if (peg$r2.test(s5)) {
                peg$currPos++;
              } else {
                s5 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e9);
                }
              }
            }
          } else {
            s4 = peg$FAILED;
          }
          if (s4 !== peg$FAILED) {
            s3 = input.substring(s3, peg$currPos);
          } else {
            s3 = s4;
          }
          if (s3 !== peg$FAILED) {
            s0 = peg$f6(s3);
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
        peg$silentFails--;
        if (s0 === peg$FAILED) {
          if (peg$silentFails === 0) {
            peg$fail(peg$e21);
          }
        }
        return s0;
      }
      function peg$parsecomment() {
        var s0;
        s0 = peg$parsebraceComment();
        if (s0 === peg$FAILED) {
          s0 = peg$parserestOfLineComment();
        }
        return s0;
      }
      function peg$parsebraceComment() {
        var s0, s1, s2, s3, s4;
        peg$silentFails++;
        s0 = peg$currPos;
        if (input.charCodeAt(peg$currPos) === 123) {
          s1 = peg$c9;
          peg$currPos++;
        } else {
          s1 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e24);
          }
        }
        if (s1 !== peg$FAILED) {
          s2 = peg$currPos;
          s3 = [];
          s4 = input.charAt(peg$currPos);
          if (peg$r7.test(s4)) {
            peg$currPos++;
          } else {
            s4 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e25);
            }
          }
          while (s4 !== peg$FAILED) {
            s3.push(s4);
            s4 = input.charAt(peg$currPos);
            if (peg$r7.test(s4)) {
              peg$currPos++;
            } else {
              s4 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e25);
              }
            }
          }
          s2 = input.substring(s2, peg$currPos);
          if (input.charCodeAt(peg$currPos) === 125) {
            s3 = peg$c10;
            peg$currPos++;
          } else {
            s3 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e26);
            }
          }
          if (s3 !== peg$FAILED) {
            s0 = peg$f7(s2);
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
        peg$silentFails--;
        if (s0 === peg$FAILED) {
          s1 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e23);
          }
        }
        return s0;
      }
      function peg$parserestOfLineComment() {
        var s0, s1, s2, s3, s4;
        peg$silentFails++;
        s0 = peg$currPos;
        if (input.charCodeAt(peg$currPos) === 59) {
          s1 = peg$c11;
          peg$currPos++;
        } else {
          s1 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e28);
          }
        }
        if (s1 !== peg$FAILED) {
          s2 = peg$currPos;
          s3 = [];
          s4 = input.charAt(peg$currPos);
          if (peg$r8.test(s4)) {
            peg$currPos++;
          } else {
            s4 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e29);
            }
          }
          while (s4 !== peg$FAILED) {
            s3.push(s4);
            s4 = input.charAt(peg$currPos);
            if (peg$r8.test(s4)) {
              peg$currPos++;
            } else {
              s4 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e29);
              }
            }
          }
          s2 = input.substring(s2, peg$currPos);
          s0 = peg$f8(s2);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
        peg$silentFails--;
        if (s0 === peg$FAILED) {
          s1 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e27);
          }
        }
        return s0;
      }
      function peg$parsevariation() {
        var s0, s2, s3, s5;
        peg$silentFails++;
        s0 = peg$currPos;
        peg$parse_();
        if (input.charCodeAt(peg$currPos) === 40) {
          s2 = peg$c12;
          peg$currPos++;
        } else {
          s2 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e31);
          }
        }
        if (s2 !== peg$FAILED) {
          s3 = peg$parseline();
          if (s3 !== peg$FAILED) {
            peg$parse_();
            if (input.charCodeAt(peg$currPos) === 41) {
              s5 = peg$c13;
              peg$currPos++;
            } else {
              s5 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e32);
              }
            }
            if (s5 !== peg$FAILED) {
              s0 = peg$f9(s3);
            } else {
              peg$currPos = s0;
              s0 = peg$FAILED;
            }
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
        peg$silentFails--;
        if (s0 === peg$FAILED) {
          if (peg$silentFails === 0) {
            peg$fail(peg$e30);
          }
        }
        return s0;
      }
      function peg$parsegameTerminationMarker() {
        var s0, s1, s3;
        peg$silentFails++;
        s0 = peg$currPos;
        if (input.substr(peg$currPos, 3) === peg$c14) {
          s1 = peg$c14;
          peg$currPos += 3;
        } else {
          s1 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e34);
          }
        }
        if (s1 === peg$FAILED) {
          if (input.substr(peg$currPos, 3) === peg$c15) {
            s1 = peg$c15;
            peg$currPos += 3;
          } else {
            s1 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e35);
            }
          }
          if (s1 === peg$FAILED) {
            if (input.substr(peg$currPos, 7) === peg$c16) {
              s1 = peg$c16;
              peg$currPos += 7;
            } else {
              s1 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e36);
              }
            }
            if (s1 === peg$FAILED) {
              if (input.charCodeAt(peg$currPos) === 42) {
                s1 = peg$c17;
                peg$currPos++;
              } else {
                s1 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e37);
                }
              }
            }
          }
        }
        if (s1 !== peg$FAILED) {
          peg$parse_();
          s3 = peg$parsecomment();
          if (s3 === peg$FAILED) {
            s3 = null;
          }
          s0 = peg$f10(s1, s3);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
        peg$silentFails--;
        if (s0 === peg$FAILED) {
          s1 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e33);
          }
        }
        return s0;
      }
      function peg$parse_() {
        var s0, s1;
        peg$silentFails++;
        s0 = [];
        s1 = input.charAt(peg$currPos);
        if (peg$r9.test(s1)) {
          peg$currPos++;
        } else {
          s1 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e39);
          }
        }
        while (s1 !== peg$FAILED) {
          s0.push(s1);
          s1 = input.charAt(peg$currPos);
          if (peg$r9.test(s1)) {
            peg$currPos++;
          } else {
            s1 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e39);
            }
          }
        }
        peg$silentFails--;
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e38);
        }
        return s0;
      }
      peg$result = peg$startRuleFunction();
      if (options.peg$library) {
        return (
          /** @type {any} */
          {
            peg$result,
            peg$currPos,
            peg$FAILED,
            peg$maxFailExpected,
            peg$maxFailPos
          }
        );
      }
      if (peg$result !== peg$FAILED && peg$currPos === input.length) {
        return peg$result;
      } else {
        if (peg$result !== peg$FAILED && peg$currPos < input.length) {
          peg$fail(peg$endExpectation());
        }
        throw peg$buildStructuredError(
          peg$maxFailExpected,
          peg$maxFailPos < input.length ? input.charAt(peg$maxFailPos) : null,
          peg$maxFailPos < input.length ? peg$computeLocation(peg$maxFailPos, peg$maxFailPos + 1) : peg$computeLocation(peg$maxFailPos, peg$maxFailPos)
        );
      }
    }
    var MASK64 = 0xffffffffffffffffn;
    function rotl(x, k) {
      return (x << k | x >> 64n - k) & 0xffffffffffffffffn;
    }
    function wrappingMul(x, y) {
      return x * y & MASK64;
    }
    function xoroshiro128(state) {
      return function() {
        let s0 = BigInt(state & MASK64);
        let s1 = BigInt(state >> 64n & MASK64);
        const result = wrappingMul(rotl(wrappingMul(s0, 5n), 7n), 9n);
        s1 ^= s0;
        s0 = (rotl(s0, 24n) ^ s1 ^ s1 << 16n) & MASK64;
        s1 = rotl(s1, 37n);
        state = s1 << 64n | s0;
        return result;
      };
    }
    var rand = xoroshiro128(0xa187eb39cdcaed8f31c4b365b102e01en);
    var PIECE_KEYS = Array.from({ length: 2 }, () => Array.from({ length: 6 }, () => Array.from({ length: 128 }, () => rand())));
    var EP_KEYS = Array.from({ length: 8 }, () => rand());
    var CASTLING_KEYS = Array.from({ length: 16 }, () => rand());
    var SIDE_KEY = rand();
    var WHITE = "w";
    var BLACK = "b";
    var PAWN = "p";
    var KNIGHT = "n";
    var BISHOP = "b";
    var ROOK = "r";
    var QUEEN = "q";
    var KING = "k";
    var DEFAULT_POSITION = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    var Move = class {
      color;
      from;
      to;
      piece;
      captured;
      promotion;
      /**
       * @deprecated This field is deprecated and will be removed in version 2.0.0.
       * Please use move descriptor functions instead: `isCapture`, `isPromotion`,
       * `isEnPassant`, `isKingsideCastle`, `isQueensideCastle`, `isCastle`, and
       * `isBigPawn`
       */
      flags;
      san;
      lan;
      before;
      after;
      constructor(chess, internal) {
        const { color, piece, from, to, flags, captured, promotion } = internal;
        const fromAlgebraic = algebraic(from);
        const toAlgebraic = algebraic(to);
        this.color = color;
        this.piece = piece;
        this.from = fromAlgebraic;
        this.to = toAlgebraic;
        this.san = chess["_moveToSan"](internal, chess["_moves"]({ legal: true }));
        this.lan = fromAlgebraic + toAlgebraic;
        this.before = chess.fen();
        chess["_makeMove"](internal);
        this.after = chess.fen();
        chess["_undoMove"]();
        this.flags = "";
        for (const flag in BITS) {
          if (BITS[flag] & flags) {
            this.flags += FLAGS[flag];
          }
        }
        if (captured) {
          this.captured = captured;
        }
        if (promotion) {
          this.promotion = promotion;
          this.lan += promotion;
        }
      }
      isCapture() {
        return this.flags.indexOf(FLAGS["CAPTURE"]) > -1;
      }
      isPromotion() {
        return this.flags.indexOf(FLAGS["PROMOTION"]) > -1;
      }
      isEnPassant() {
        return this.flags.indexOf(FLAGS["EP_CAPTURE"]) > -1;
      }
      isKingsideCastle() {
        return this.flags.indexOf(FLAGS["KSIDE_CASTLE"]) > -1;
      }
      isQueensideCastle() {
        return this.flags.indexOf(FLAGS["QSIDE_CASTLE"]) > -1;
      }
      isBigPawn() {
        return this.flags.indexOf(FLAGS["BIG_PAWN"]) > -1;
      }
    };
    var EMPTY = -1;
    var FLAGS = {
      NORMAL: "n",
      CAPTURE: "c",
      BIG_PAWN: "b",
      EP_CAPTURE: "e",
      PROMOTION: "p",
      KSIDE_CASTLE: "k",
      QSIDE_CASTLE: "q",
      NULL_MOVE: "-"
    };
    var SQUARES = [
      "a8",
      "b8",
      "c8",
      "d8",
      "e8",
      "f8",
      "g8",
      "h8",
      "a7",
      "b7",
      "c7",
      "d7",
      "e7",
      "f7",
      "g7",
      "h7",
      "a6",
      "b6",
      "c6",
      "d6",
      "e6",
      "f6",
      "g6",
      "h6",
      "a5",
      "b5",
      "c5",
      "d5",
      "e5",
      "f5",
      "g5",
      "h5",
      "a4",
      "b4",
      "c4",
      "d4",
      "e4",
      "f4",
      "g4",
      "h4",
      "a3",
      "b3",
      "c3",
      "d3",
      "e3",
      "f3",
      "g3",
      "h3",
      "a2",
      "b2",
      "c2",
      "d2",
      "e2",
      "f2",
      "g2",
      "h2",
      "a1",
      "b1",
      "c1",
      "d1",
      "e1",
      "f1",
      "g1",
      "h1"
    ];
    var BITS = {
      NORMAL: 1,
      CAPTURE: 2,
      BIG_PAWN: 4,
      EP_CAPTURE: 8,
      PROMOTION: 16,
      KSIDE_CASTLE: 32,
      QSIDE_CASTLE: 64,
      NULL_MOVE: 128
    };
    var SEVEN_TAG_ROSTER = {
      Event: "?",
      Site: "?",
      Date: "????.??.??",
      Round: "?",
      White: "?",
      Black: "?",
      Result: "*"
    };
    var SUPLEMENTAL_TAGS = {
      WhiteTitle: null,
      BlackTitle: null,
      WhiteElo: null,
      BlackElo: null,
      WhiteUSCF: null,
      BlackUSCF: null,
      WhiteNA: null,
      BlackNA: null,
      WhiteType: null,
      BlackType: null,
      EventDate: null,
      EventSponsor: null,
      Section: null,
      Stage: null,
      Board: null,
      Opening: null,
      Variation: null,
      SubVariation: null,
      ECO: null,
      NIC: null,
      Time: null,
      UTCTime: null,
      UTCDate: null,
      TimeControl: null,
      SetUp: null,
      FEN: null,
      Termination: null,
      Annotator: null,
      Mode: null,
      PlyCount: null
    };
    var HEADER_TEMPLATE = {
      ...SEVEN_TAG_ROSTER,
      ...SUPLEMENTAL_TAGS
    };
    var Ox88 = {
      a8: 0,
      b8: 1,
      c8: 2,
      d8: 3,
      e8: 4,
      f8: 5,
      g8: 6,
      h8: 7,
      a7: 16,
      b7: 17,
      c7: 18,
      d7: 19,
      e7: 20,
      f7: 21,
      g7: 22,
      h7: 23,
      a6: 32,
      b6: 33,
      c6: 34,
      d6: 35,
      e6: 36,
      f6: 37,
      g6: 38,
      h6: 39,
      a5: 48,
      b5: 49,
      c5: 50,
      d5: 51,
      e5: 52,
      f5: 53,
      g5: 54,
      h5: 55,
      a4: 64,
      b4: 65,
      c4: 66,
      d4: 67,
      e4: 68,
      f4: 69,
      g4: 70,
      h4: 71,
      a3: 80,
      b3: 81,
      c3: 82,
      d3: 83,
      e3: 84,
      f3: 85,
      g3: 86,
      h3: 87,
      a2: 96,
      b2: 97,
      c2: 98,
      d2: 99,
      e2: 100,
      f2: 101,
      g2: 102,
      h2: 103,
      a1: 112,
      b1: 113,
      c1: 114,
      d1: 115,
      e1: 116,
      f1: 117,
      g1: 118,
      h1: 119
    };
    var PAWN_OFFSETS = {
      b: [16, 32, 17, 15],
      w: [-16, -32, -17, -15]
    };
    var PIECE_OFFSETS = {
      n: [-18, -33, -31, -14, 18, 33, 31, 14],
      b: [-17, -15, 17, 15],
      r: [-16, 1, 16, -1],
      q: [-17, -16, -15, 1, 17, 16, 15, -1],
      k: [-17, -16, -15, 1, 17, 16, 15, -1]
    };
    var ATTACKS = [
      20,
      0,
      0,
      0,
      0,
      0,
      0,
      24,
      0,
      0,
      0,
      0,
      0,
      0,
      20,
      0,
      0,
      20,
      0,
      0,
      0,
      0,
      0,
      24,
      0,
      0,
      0,
      0,
      0,
      20,
      0,
      0,
      0,
      0,
      20,
      0,
      0,
      0,
      0,
      24,
      0,
      0,
      0,
      0,
      20,
      0,
      0,
      0,
      0,
      0,
      0,
      20,
      0,
      0,
      0,
      24,
      0,
      0,
      0,
      20,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      20,
      0,
      0,
      24,
      0,
      0,
      20,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      20,
      2,
      24,
      2,
      20,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      2,
      53,
      56,
      53,
      2,
      0,
      0,
      0,
      0,
      0,
      0,
      24,
      24,
      24,
      24,
      24,
      24,
      56,
      0,
      56,
      24,
      24,
      24,
      24,
      24,
      24,
      0,
      0,
      0,
      0,
      0,
      0,
      2,
      53,
      56,
      53,
      2,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      20,
      2,
      24,
      2,
      20,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      20,
      0,
      0,
      24,
      0,
      0,
      20,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      20,
      0,
      0,
      0,
      24,
      0,
      0,
      0,
      20,
      0,
      0,
      0,
      0,
      0,
      0,
      20,
      0,
      0,
      0,
      0,
      24,
      0,
      0,
      0,
      0,
      20,
      0,
      0,
      0,
      0,
      20,
      0,
      0,
      0,
      0,
      0,
      24,
      0,
      0,
      0,
      0,
      0,
      20,
      0,
      0,
      20,
      0,
      0,
      0,
      0,
      0,
      0,
      24,
      0,
      0,
      0,
      0,
      0,
      0,
      20
    ];
    var RAYS = [
      17,
      0,
      0,
      0,
      0,
      0,
      0,
      16,
      0,
      0,
      0,
      0,
      0,
      0,
      15,
      0,
      0,
      17,
      0,
      0,
      0,
      0,
      0,
      16,
      0,
      0,
      0,
      0,
      0,
      15,
      0,
      0,
      0,
      0,
      17,
      0,
      0,
      0,
      0,
      16,
      0,
      0,
      0,
      0,
      15,
      0,
      0,
      0,
      0,
      0,
      0,
      17,
      0,
      0,
      0,
      16,
      0,
      0,
      0,
      15,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      17,
      0,
      0,
      16,
      0,
      0,
      15,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      17,
      0,
      16,
      0,
      15,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      17,
      16,
      15,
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
      1,
      1,
      1,
      0,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      -1,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      -15,
      -16,
      -17,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      -15,
      0,
      -16,
      0,
      -17,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      -15,
      0,
      0,
      -16,
      0,
      0,
      -17,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      -15,
      0,
      0,
      0,
      -16,
      0,
      0,
      0,
      -17,
      0,
      0,
      0,
      0,
      0,
      0,
      -15,
      0,
      0,
      0,
      0,
      -16,
      0,
      0,
      0,
      0,
      -17,
      0,
      0,
      0,
      0,
      -15,
      0,
      0,
      0,
      0,
      0,
      -16,
      0,
      0,
      0,
      0,
      0,
      -17,
      0,
      0,
      -15,
      0,
      0,
      0,
      0,
      0,
      0,
      -16,
      0,
      0,
      0,
      0,
      0,
      0,
      -17
    ];
    var PIECE_MASKS = { p: 1, n: 2, b: 4, r: 8, q: 16, k: 32 };
    var SYMBOLS = "pnbrqkPNBRQK";
    var PROMOTIONS = [KNIGHT, BISHOP, ROOK, QUEEN];
    var RANK_1 = 7;
    var RANK_2 = 6;
    var RANK_7 = 1;
    var RANK_8 = 0;
    var SIDES = {
      [KING]: BITS.KSIDE_CASTLE,
      [QUEEN]: BITS.QSIDE_CASTLE
    };
    var ROOKS = {
      w: [
        { square: Ox88.a1, flag: BITS.QSIDE_CASTLE },
        { square: Ox88.h1, flag: BITS.KSIDE_CASTLE }
      ],
      b: [
        { square: Ox88.a8, flag: BITS.QSIDE_CASTLE },
        { square: Ox88.h8, flag: BITS.KSIDE_CASTLE }
      ]
    };
    var SECOND_RANK = { b: RANK_7, w: RANK_2 };
    var SAN_NULLMOVE = "--";
    function rank(square) {
      return square >> 4;
    }
    function file(square) {
      return square & 15;
    }
    function isDigit(c) {
      return "0123456789".indexOf(c) !== -1;
    }
    function algebraic(square) {
      const f = file(square);
      const r = rank(square);
      return "abcdefgh".substring(f, f + 1) + "87654321".substring(r, r + 1);
    }
    function swapColor(color) {
      return color === WHITE ? BLACK : WHITE;
    }
    function validateFen(fen) {
      const tokens = fen.split(/\s+/);
      if (tokens.length !== 6) {
        return {
          ok: false,
          error: "Invalid FEN: must contain six space-delimited fields"
        };
      }
      const moveNumber = parseInt(tokens[5], 10);
      if (isNaN(moveNumber) || moveNumber <= 0) {
        return {
          ok: false,
          error: "Invalid FEN: move number must be a positive integer"
        };
      }
      const halfMoves = parseInt(tokens[4], 10);
      if (isNaN(halfMoves) || halfMoves < 0) {
        return {
          ok: false,
          error: "Invalid FEN: half move counter number must be a non-negative integer"
        };
      }
      if (!/^(-|[abcdefgh][36])$/.test(tokens[3])) {
        return { ok: false, error: "Invalid FEN: en-passant square is invalid" };
      }
      if (/[^kKqQ-]/.test(tokens[2])) {
        return { ok: false, error: "Invalid FEN: castling availability is invalid" };
      }
      if (!/^(w|b)$/.test(tokens[1])) {
        return { ok: false, error: "Invalid FEN: side-to-move is invalid" };
      }
      const rows = tokens[0].split("/");
      if (rows.length !== 8) {
        return {
          ok: false,
          error: "Invalid FEN: piece data does not contain 8 '/'-delimited rows"
        };
      }
      for (let i = 0; i < rows.length; i++) {
        let sumFields = 0;
        let previousWasNumber = false;
        for (let k = 0; k < rows[i].length; k++) {
          if (isDigit(rows[i][k])) {
            if (previousWasNumber) {
              return {
                ok: false,
                error: "Invalid FEN: piece data is invalid (consecutive number)"
              };
            }
            sumFields += parseInt(rows[i][k], 10);
            previousWasNumber = true;
          } else {
            if (!/^[prnbqkPRNBQK]$/.test(rows[i][k])) {
              return {
                ok: false,
                error: "Invalid FEN: piece data is invalid (invalid piece)"
              };
            }
            sumFields += 1;
            previousWasNumber = false;
          }
        }
        if (sumFields !== 8) {
          return {
            ok: false,
            error: "Invalid FEN: piece data is invalid (too many squares in rank)"
          };
        }
      }
      if (tokens[3][1] == "3" && tokens[1] == "w" || tokens[3][1] == "6" && tokens[1] == "b") {
        return { ok: false, error: "Invalid FEN: illegal en-passant square" };
      }
      const kings = [
        { color: "white", regex: /K/g },
        { color: "black", regex: /k/g }
      ];
      for (const { color, regex } of kings) {
        if (!regex.test(tokens[0])) {
          return { ok: false, error: `Invalid FEN: missing ${color} king` };
        }
        if ((tokens[0].match(regex) || []).length > 1) {
          return { ok: false, error: `Invalid FEN: too many ${color} kings` };
        }
      }
      if (Array.from(rows[0] + rows[7]).some((char) => char.toUpperCase() === "P")) {
        return {
          ok: false,
          error: "Invalid FEN: some pawns are on the edge rows"
        };
      }
      return { ok: true };
    }
    function getDisambiguator(move, moves) {
      const from = move.from;
      const to = move.to;
      const piece = move.piece;
      let ambiguities = 0;
      let sameRank = 0;
      let sameFile = 0;
      for (let i = 0, len = moves.length; i < len; i++) {
        const ambigFrom = moves[i].from;
        const ambigTo = moves[i].to;
        const ambigPiece = moves[i].piece;
        if (piece === ambigPiece && from !== ambigFrom && to === ambigTo) {
          ambiguities++;
          if (rank(from) === rank(ambigFrom)) {
            sameRank++;
          }
          if (file(from) === file(ambigFrom)) {
            sameFile++;
          }
        }
      }
      if (ambiguities > 0) {
        if (sameRank > 0 && sameFile > 0) {
          return algebraic(from);
        } else if (sameFile > 0) {
          return algebraic(from).charAt(1);
        } else {
          return algebraic(from).charAt(0);
        }
      }
      return "";
    }
    function addMove(moves, color, from, to, piece, captured = void 0, flags = BITS.NORMAL) {
      const r = rank(to);
      if (piece === PAWN && (r === RANK_1 || r === RANK_8)) {
        for (let i = 0; i < PROMOTIONS.length; i++) {
          const promotion = PROMOTIONS[i];
          moves.push({
            color,
            from,
            to,
            piece,
            captured,
            promotion,
            flags: flags | BITS.PROMOTION
          });
        }
      } else {
        moves.push({
          color,
          from,
          to,
          piece,
          captured,
          flags
        });
      }
    }
    function inferPieceType(san) {
      let pieceType = san.charAt(0);
      if (pieceType >= "a" && pieceType <= "h") {
        const matches = san.match(/[a-h]\d.*[a-h]\d/);
        if (matches) {
          return void 0;
        }
        return PAWN;
      }
      pieceType = pieceType.toLowerCase();
      if (pieceType === "o") {
        return KING;
      }
      return pieceType;
    }
    function strippedSan(move) {
      return move.replace(/=/, "").replace(/[+#]?[?!]*$/, "");
    }
    var Chess2 = class {
      _board = new Array(128);
      _turn = WHITE;
      _header = {};
      _kings = { w: EMPTY, b: EMPTY };
      _epSquare = -1;
      _halfMoves = 0;
      _moveNumber = 0;
      _history = [];
      _comments = {};
      _castling = { w: 0, b: 0 };
      _hash = 0n;
      // tracks number of times a position has been seen for repetition checking
      _positionCount = /* @__PURE__ */ new Map();
      constructor(fen = DEFAULT_POSITION, { skipValidation = false } = {}) {
        this.load(fen, { skipValidation });
      }
      clear({ preserveHeaders = false } = {}) {
        this._board = new Array(128);
        this._kings = { w: EMPTY, b: EMPTY };
        this._turn = WHITE;
        this._castling = { w: 0, b: 0 };
        this._epSquare = EMPTY;
        this._halfMoves = 0;
        this._moveNumber = 1;
        this._history = [];
        this._comments = {};
        this._header = preserveHeaders ? this._header : { ...HEADER_TEMPLATE };
        this._hash = this._computeHash();
        this._positionCount = /* @__PURE__ */ new Map();
        this._header["SetUp"] = null;
        this._header["FEN"] = null;
      }
      load(fen, { skipValidation = false, preserveHeaders = false } = {}) {
        let tokens = fen.split(/\s+/);
        if (tokens.length >= 2 && tokens.length < 6) {
          const adjustments = ["-", "-", "0", "1"];
          fen = tokens.concat(adjustments.slice(-(6 - tokens.length))).join(" ");
        }
        tokens = fen.split(/\s+/);
        if (!skipValidation) {
          const { ok, error } = validateFen(fen);
          if (!ok) {
            throw new Error(error);
          }
        }
        const position = tokens[0];
        let square = 0;
        this.clear({ preserveHeaders });
        for (let i = 0; i < position.length; i++) {
          const piece = position.charAt(i);
          if (piece === "/") {
            square += 8;
          } else if (isDigit(piece)) {
            square += parseInt(piece, 10);
          } else {
            const color = piece < "a" ? WHITE : BLACK;
            this._put({ type: piece.toLowerCase(), color }, algebraic(square));
            square++;
          }
        }
        this._turn = tokens[1];
        if (tokens[2].indexOf("K") > -1) {
          this._castling.w |= BITS.KSIDE_CASTLE;
        }
        if (tokens[2].indexOf("Q") > -1) {
          this._castling.w |= BITS.QSIDE_CASTLE;
        }
        if (tokens[2].indexOf("k") > -1) {
          this._castling.b |= BITS.KSIDE_CASTLE;
        }
        if (tokens[2].indexOf("q") > -1) {
          this._castling.b |= BITS.QSIDE_CASTLE;
        }
        this._epSquare = tokens[3] === "-" ? EMPTY : Ox88[tokens[3]];
        this._halfMoves = parseInt(tokens[4], 10);
        this._moveNumber = parseInt(tokens[5], 10);
        this._hash = this._computeHash();
        this._updateSetup(fen);
        this._incPositionCount();
      }
      fen({ forceEnpassantSquare = false } = {}) {
        let empty = 0;
        let fen = "";
        for (let i = Ox88.a8; i <= Ox88.h1; i++) {
          if (this._board[i]) {
            if (empty > 0) {
              fen += empty;
              empty = 0;
            }
            const { color, type: piece } = this._board[i];
            fen += color === WHITE ? piece.toUpperCase() : piece.toLowerCase();
          } else {
            empty++;
          }
          if (i + 1 & 136) {
            if (empty > 0) {
              fen += empty;
            }
            if (i !== Ox88.h1) {
              fen += "/";
            }
            empty = 0;
            i += 8;
          }
        }
        let castling = "";
        if (this._castling[WHITE] & BITS.KSIDE_CASTLE) {
          castling += "K";
        }
        if (this._castling[WHITE] & BITS.QSIDE_CASTLE) {
          castling += "Q";
        }
        if (this._castling[BLACK] & BITS.KSIDE_CASTLE) {
          castling += "k";
        }
        if (this._castling[BLACK] & BITS.QSIDE_CASTLE) {
          castling += "q";
        }
        castling = castling || "-";
        let epSquare = "-";
        if (this._epSquare !== EMPTY) {
          if (forceEnpassantSquare) {
            epSquare = algebraic(this._epSquare);
          } else {
            const bigPawnSquare = this._epSquare + (this._turn === WHITE ? 16 : -16);
            const squares = [bigPawnSquare + 1, bigPawnSquare - 1];
            for (const square of squares) {
              if (square & 136) {
                continue;
              }
              const color = this._turn;
              if (this._board[square]?.color === color && this._board[square]?.type === PAWN) {
                this._makeMove({
                  color,
                  from: square,
                  to: this._epSquare,
                  piece: PAWN,
                  captured: PAWN,
                  flags: BITS.EP_CAPTURE
                });
                const isLegal = !this._isKingAttacked(color);
                this._undoMove();
                if (isLegal) {
                  epSquare = algebraic(this._epSquare);
                  break;
                }
              }
            }
          }
        }
        return [
          fen,
          this._turn,
          castling,
          epSquare,
          this._halfMoves,
          this._moveNumber
        ].join(" ");
      }
      _pieceKey(i) {
        if (!this._board[i]) {
          return 0n;
        }
        const { color, type } = this._board[i];
        const colorIndex = {
          w: 0,
          b: 1
        }[color];
        const typeIndex = {
          p: 0,
          n: 1,
          b: 2,
          r: 3,
          q: 4,
          k: 5
        }[type];
        return PIECE_KEYS[colorIndex][typeIndex][i];
      }
      _epKey() {
        return this._epSquare === EMPTY ? 0n : EP_KEYS[this._epSquare & 7];
      }
      _castlingKey() {
        const index = this._castling.w >> 5 | this._castling.b >> 3;
        return CASTLING_KEYS[index];
      }
      _computeHash() {
        let hash2 = 0n;
        for (let i = Ox88.a8; i <= Ox88.h1; i++) {
          if (i & 136) {
            i += 7;
            continue;
          }
          if (this._board[i]) {
            hash2 ^= this._pieceKey(i);
          }
        }
        hash2 ^= this._epKey();
        hash2 ^= this._castlingKey();
        if (this._turn === "b") {
          hash2 ^= SIDE_KEY;
        }
        return hash2;
      }
      /*
       * Called when the initial board setup is changed with put() or remove().
       * modifies the SetUp and FEN properties of the header object. If the FEN
       * is equal to the default position, the SetUp and FEN are deleted the setup
       * is only updated if history.length is zero, ie moves haven't been made.
       */
      _updateSetup(fen) {
        if (this._history.length > 0)
          return;
        if (fen !== DEFAULT_POSITION) {
          this._header["SetUp"] = "1";
          this._header["FEN"] = fen;
        } else {
          this._header["SetUp"] = null;
          this._header["FEN"] = null;
        }
      }
      reset() {
        this.load(DEFAULT_POSITION);
      }
      get(square) {
        return this._board[Ox88[square]];
      }
      findPiece(piece) {
        const squares = [];
        for (let i = Ox88.a8; i <= Ox88.h1; i++) {
          if (i & 136) {
            i += 7;
            continue;
          }
          if (!this._board[i] || this._board[i]?.color !== piece.color) {
            continue;
          }
          if (this._board[i].color === piece.color && this._board[i].type === piece.type) {
            squares.push(algebraic(i));
          }
        }
        return squares;
      }
      put({ type, color }, square) {
        if (this._put({ type, color }, square)) {
          this._updateCastlingRights();
          this._updateEnPassantSquare();
          this._updateSetup(this.fen());
          return true;
        }
        return false;
      }
      _set(sq, piece) {
        this._hash ^= this._pieceKey(sq);
        this._board[sq] = piece;
        this._hash ^= this._pieceKey(sq);
      }
      _put({ type, color }, square) {
        if (SYMBOLS.indexOf(type.toLowerCase()) === -1) {
          return false;
        }
        if (!(square in Ox88)) {
          return false;
        }
        const sq = Ox88[square];
        if (type == KING && !(this._kings[color] == EMPTY || this._kings[color] == sq)) {
          return false;
        }
        const currentPieceOnSquare = this._board[sq];
        if (currentPieceOnSquare && currentPieceOnSquare.type === KING) {
          this._kings[currentPieceOnSquare.color] = EMPTY;
        }
        this._set(sq, { type, color });
        if (type === KING) {
          this._kings[color] = sq;
        }
        return true;
      }
      _clear(sq) {
        this._hash ^= this._pieceKey(sq);
        delete this._board[sq];
      }
      remove(square) {
        const piece = this.get(square);
        this._clear(Ox88[square]);
        if (piece && piece.type === KING) {
          this._kings[piece.color] = EMPTY;
        }
        this._updateCastlingRights();
        this._updateEnPassantSquare();
        this._updateSetup(this.fen());
        return piece;
      }
      _updateCastlingRights() {
        this._hash ^= this._castlingKey();
        const whiteKingInPlace = this._board[Ox88.e1]?.type === KING && this._board[Ox88.e1]?.color === WHITE;
        const blackKingInPlace = this._board[Ox88.e8]?.type === KING && this._board[Ox88.e8]?.color === BLACK;
        if (!whiteKingInPlace || this._board[Ox88.a1]?.type !== ROOK || this._board[Ox88.a1]?.color !== WHITE) {
          this._castling.w &= -65;
        }
        if (!whiteKingInPlace || this._board[Ox88.h1]?.type !== ROOK || this._board[Ox88.h1]?.color !== WHITE) {
          this._castling.w &= -33;
        }
        if (!blackKingInPlace || this._board[Ox88.a8]?.type !== ROOK || this._board[Ox88.a8]?.color !== BLACK) {
          this._castling.b &= -65;
        }
        if (!blackKingInPlace || this._board[Ox88.h8]?.type !== ROOK || this._board[Ox88.h8]?.color !== BLACK) {
          this._castling.b &= -33;
        }
        this._hash ^= this._castlingKey();
      }
      _updateEnPassantSquare() {
        if (this._epSquare === EMPTY) {
          return;
        }
        const startSquare = this._epSquare + (this._turn === WHITE ? -16 : 16);
        const currentSquare = this._epSquare + (this._turn === WHITE ? 16 : -16);
        const attackers = [currentSquare + 1, currentSquare - 1];
        if (this._board[startSquare] !== null || this._board[this._epSquare] !== null || this._board[currentSquare]?.color !== swapColor(this._turn) || this._board[currentSquare]?.type !== PAWN) {
          this._hash ^= this._epKey();
          this._epSquare = EMPTY;
          return;
        }
        const canCapture = (square) => !(square & 136) && this._board[square]?.color === this._turn && this._board[square]?.type === PAWN;
        if (!attackers.some(canCapture)) {
          this._hash ^= this._epKey();
          this._epSquare = EMPTY;
        }
      }
      _attacked(color, square, verbose) {
        const attackers = [];
        for (let i = Ox88.a8; i <= Ox88.h1; i++) {
          if (i & 136) {
            i += 7;
            continue;
          }
          if (this._board[i] === void 0 || this._board[i].color !== color) {
            continue;
          }
          const piece = this._board[i];
          const difference = i - square;
          if (difference === 0) {
            continue;
          }
          const index = difference + 119;
          if (ATTACKS[index] & PIECE_MASKS[piece.type]) {
            if (piece.type === PAWN) {
              if (difference > 0 && piece.color === WHITE || difference <= 0 && piece.color === BLACK) {
                if (!verbose) {
                  return true;
                } else {
                  attackers.push(algebraic(i));
                }
              }
              continue;
            }
            if (piece.type === "n" || piece.type === "k") {
              if (!verbose) {
                return true;
              } else {
                attackers.push(algebraic(i));
                continue;
              }
            }
            const offset = RAYS[index];
            let j = i + offset;
            let blocked = false;
            while (j !== square) {
              if (this._board[j] != null) {
                blocked = true;
                break;
              }
              j += offset;
            }
            if (!blocked) {
              if (!verbose) {
                return true;
              } else {
                attackers.push(algebraic(i));
                continue;
              }
            }
          }
        }
        if (verbose) {
          return attackers;
        } else {
          return false;
        }
      }
      attackers(square, attackedBy) {
        if (!attackedBy) {
          return this._attacked(this._turn, Ox88[square], true);
        } else {
          return this._attacked(attackedBy, Ox88[square], true);
        }
      }
      _isKingAttacked(color) {
        const square = this._kings[color];
        return square === -1 ? false : this._attacked(swapColor(color), square);
      }
      hash() {
        return this._hash.toString(16);
      }
      isAttacked(square, attackedBy) {
        return this._attacked(attackedBy, Ox88[square]);
      }
      isCheck() {
        return this._isKingAttacked(this._turn);
      }
      inCheck() {
        return this.isCheck();
      }
      isCheckmate() {
        return this.isCheck() && this._moves().length === 0;
      }
      isStalemate() {
        return !this.isCheck() && this._moves().length === 0;
      }
      isInsufficientMaterial() {
        const pieces = {
          b: 0,
          n: 0,
          r: 0,
          q: 0,
          k: 0,
          p: 0
        };
        const bishops = [];
        let numPieces = 0;
        let squareColor = 0;
        for (let i = Ox88.a8; i <= Ox88.h1; i++) {
          squareColor = (squareColor + 1) % 2;
          if (i & 136) {
            i += 7;
            continue;
          }
          const piece = this._board[i];
          if (piece) {
            pieces[piece.type] = piece.type in pieces ? pieces[piece.type] + 1 : 1;
            if (piece.type === BISHOP) {
              bishops.push(squareColor);
            }
            numPieces++;
          }
        }
        if (numPieces === 2) {
          return true;
        } else if (
          // k vs. kn .... or .... k vs. kb
          numPieces === 3 && (pieces[BISHOP] === 1 || pieces[KNIGHT] === 1)
        ) {
          return true;
        } else if (numPieces === pieces[BISHOP] + 2) {
          let sum = 0;
          const len = bishops.length;
          for (let i = 0; i < len; i++) {
            sum += bishops[i];
          }
          if (sum === 0 || sum === len) {
            return true;
          }
        }
        return false;
      }
      isThreefoldRepetition() {
        return this._getPositionCount(this._hash) >= 3;
      }
      isDrawByFiftyMoves() {
        return this._halfMoves >= 100;
      }
      isDraw() {
        return this.isDrawByFiftyMoves() || this.isStalemate() || this.isInsufficientMaterial() || this.isThreefoldRepetition();
      }
      isGameOver() {
        return this.isCheckmate() || this.isDraw();
      }
      moves({ verbose = false, square = void 0, piece = void 0 } = {}) {
        const moves = this._moves({ square, piece });
        if (verbose) {
          return moves.map((move) => new Move(this, move));
        } else {
          return moves.map((move) => this._moveToSan(move, moves));
        }
      }
      _moves({ legal = true, piece = void 0, square = void 0 } = {}) {
        const forSquare = square ? square.toLowerCase() : void 0;
        const forPiece = piece?.toLowerCase();
        const moves = [];
        const us = this._turn;
        const them = swapColor(us);
        let firstSquare = Ox88.a8;
        let lastSquare = Ox88.h1;
        let singleSquare = false;
        if (forSquare) {
          if (!(forSquare in Ox88)) {
            return [];
          } else {
            firstSquare = lastSquare = Ox88[forSquare];
            singleSquare = true;
          }
        }
        for (let from = firstSquare; from <= lastSquare; from++) {
          if (from & 136) {
            from += 7;
            continue;
          }
          if (!this._board[from] || this._board[from].color === them) {
            continue;
          }
          const { type } = this._board[from];
          let to;
          if (type === PAWN) {
            if (forPiece && forPiece !== type)
              continue;
            to = from + PAWN_OFFSETS[us][0];
            if (!this._board[to]) {
              addMove(moves, us, from, to, PAWN);
              to = from + PAWN_OFFSETS[us][1];
              if (SECOND_RANK[us] === rank(from) && !this._board[to]) {
                addMove(moves, us, from, to, PAWN, void 0, BITS.BIG_PAWN);
              }
            }
            for (let j = 2; j < 4; j++) {
              to = from + PAWN_OFFSETS[us][j];
              if (to & 136)
                continue;
              if (this._board[to]?.color === them) {
                addMove(moves, us, from, to, PAWN, this._board[to].type, BITS.CAPTURE);
              } else if (to === this._epSquare) {
                addMove(moves, us, from, to, PAWN, PAWN, BITS.EP_CAPTURE);
              }
            }
          } else {
            if (forPiece && forPiece !== type)
              continue;
            for (let j = 0, len = PIECE_OFFSETS[type].length; j < len; j++) {
              const offset = PIECE_OFFSETS[type][j];
              to = from;
              while (true) {
                to += offset;
                if (to & 136)
                  break;
                if (!this._board[to]) {
                  addMove(moves, us, from, to, type);
                } else {
                  if (this._board[to].color === us)
                    break;
                  addMove(moves, us, from, to, type, this._board[to].type, BITS.CAPTURE);
                  break;
                }
                if (type === KNIGHT || type === KING)
                  break;
              }
            }
          }
        }
        if (forPiece === void 0 || forPiece === KING) {
          if (!singleSquare || lastSquare === this._kings[us]) {
            if (this._castling[us] & BITS.KSIDE_CASTLE) {
              const castlingFrom = this._kings[us];
              const castlingTo = castlingFrom + 2;
              if (!this._board[castlingFrom + 1] && !this._board[castlingTo] && !this._attacked(them, this._kings[us]) && !this._attacked(them, castlingFrom + 1) && !this._attacked(them, castlingTo)) {
                addMove(moves, us, this._kings[us], castlingTo, KING, void 0, BITS.KSIDE_CASTLE);
              }
            }
            if (this._castling[us] & BITS.QSIDE_CASTLE) {
              const castlingFrom = this._kings[us];
              const castlingTo = castlingFrom - 2;
              if (!this._board[castlingFrom - 1] && !this._board[castlingFrom - 2] && !this._board[castlingFrom - 3] && !this._attacked(them, this._kings[us]) && !this._attacked(them, castlingFrom - 1) && !this._attacked(them, castlingTo)) {
                addMove(moves, us, this._kings[us], castlingTo, KING, void 0, BITS.QSIDE_CASTLE);
              }
            }
          }
        }
        if (!legal || this._kings[us] === -1) {
          return moves;
        }
        const legalMoves = [];
        for (let i = 0, len = moves.length; i < len; i++) {
          this._makeMove(moves[i]);
          if (!this._isKingAttacked(us)) {
            legalMoves.push(moves[i]);
          }
          this._undoMove();
        }
        return legalMoves;
      }
      move(move, { strict = false } = {}) {
        let moveObj = null;
        if (typeof move === "string") {
          moveObj = this._moveFromSan(move, strict);
        } else if (move === null) {
          moveObj = this._moveFromSan(SAN_NULLMOVE, strict);
        } else if (typeof move === "object") {
          const moves = this._moves();
          for (let i = 0, len = moves.length; i < len; i++) {
            if (move.from === algebraic(moves[i].from) && move.to === algebraic(moves[i].to) && (!("promotion" in moves[i]) || move.promotion === moves[i].promotion)) {
              moveObj = moves[i];
              break;
            }
          }
        }
        if (!moveObj) {
          if (typeof move === "string") {
            throw new Error(`Invalid move: ${move}`);
          } else {
            throw new Error(`Invalid move: ${JSON.stringify(move)}`);
          }
        }
        if (this.isCheck() && moveObj.flags & BITS.NULL_MOVE) {
          throw new Error("Null move not allowed when in check");
        }
        const prettyMove = new Move(this, moveObj);
        this._makeMove(moveObj);
        this._incPositionCount();
        return prettyMove;
      }
      _push(move) {
        this._history.push({
          move,
          kings: { b: this._kings.b, w: this._kings.w },
          turn: this._turn,
          castling: { b: this._castling.b, w: this._castling.w },
          epSquare: this._epSquare,
          halfMoves: this._halfMoves,
          moveNumber: this._moveNumber
        });
      }
      _movePiece(from, to) {
        this._hash ^= this._pieceKey(from);
        this._board[to] = this._board[from];
        delete this._board[from];
        this._hash ^= this._pieceKey(to);
      }
      _makeMove(move) {
        const us = this._turn;
        const them = swapColor(us);
        this._push(move);
        if (move.flags & BITS.NULL_MOVE) {
          if (us === BLACK) {
            this._moveNumber++;
          }
          this._halfMoves++;
          this._turn = them;
          this._epSquare = EMPTY;
          return;
        }
        this._hash ^= this._epKey();
        this._hash ^= this._castlingKey();
        if (move.captured) {
          this._hash ^= this._pieceKey(move.to);
        }
        this._movePiece(move.from, move.to);
        if (move.flags & BITS.EP_CAPTURE) {
          if (this._turn === BLACK) {
            this._clear(move.to - 16);
          } else {
            this._clear(move.to + 16);
          }
        }
        if (move.promotion) {
          this._clear(move.to);
          this._set(move.to, { type: move.promotion, color: us });
        }
        if (this._board[move.to].type === KING) {
          this._kings[us] = move.to;
          if (move.flags & BITS.KSIDE_CASTLE) {
            const castlingTo = move.to - 1;
            const castlingFrom = move.to + 1;
            this._movePiece(castlingFrom, castlingTo);
          } else if (move.flags & BITS.QSIDE_CASTLE) {
            const castlingTo = move.to + 1;
            const castlingFrom = move.to - 2;
            this._movePiece(castlingFrom, castlingTo);
          }
          this._castling[us] = 0;
        }
        if (this._castling[us]) {
          for (let i = 0, len = ROOKS[us].length; i < len; i++) {
            if (move.from === ROOKS[us][i].square && this._castling[us] & ROOKS[us][i].flag) {
              this._castling[us] ^= ROOKS[us][i].flag;
              break;
            }
          }
        }
        if (this._castling[them]) {
          for (let i = 0, len = ROOKS[them].length; i < len; i++) {
            if (move.to === ROOKS[them][i].square && this._castling[them] & ROOKS[them][i].flag) {
              this._castling[them] ^= ROOKS[them][i].flag;
              break;
            }
          }
        }
        this._hash ^= this._castlingKey();
        if (move.flags & BITS.BIG_PAWN) {
          let epSquare;
          if (us === BLACK) {
            epSquare = move.to - 16;
          } else {
            epSquare = move.to + 16;
          }
          if (!(move.to - 1 & 136) && this._board[move.to - 1]?.type === PAWN && this._board[move.to - 1]?.color === them || !(move.to + 1 & 136) && this._board[move.to + 1]?.type === PAWN && this._board[move.to + 1]?.color === them) {
            this._epSquare = epSquare;
            this._hash ^= this._epKey();
          } else {
            this._epSquare = EMPTY;
          }
        } else {
          this._epSquare = EMPTY;
        }
        if (move.piece === PAWN) {
          this._halfMoves = 0;
        } else if (move.flags & (BITS.CAPTURE | BITS.EP_CAPTURE)) {
          this._halfMoves = 0;
        } else {
          this._halfMoves++;
        }
        if (us === BLACK) {
          this._moveNumber++;
        }
        this._turn = them;
        this._hash ^= SIDE_KEY;
      }
      undo() {
        const hash2 = this._hash;
        const move = this._undoMove();
        if (move) {
          const prettyMove = new Move(this, move);
          this._decPositionCount(hash2);
          return prettyMove;
        }
        return null;
      }
      _undoMove() {
        const old = this._history.pop();
        if (old === void 0) {
          return null;
        }
        this._hash ^= this._epKey();
        this._hash ^= this._castlingKey();
        const move = old.move;
        this._kings = old.kings;
        this._turn = old.turn;
        this._castling = old.castling;
        this._epSquare = old.epSquare;
        this._halfMoves = old.halfMoves;
        this._moveNumber = old.moveNumber;
        this._hash ^= this._epKey();
        this._hash ^= this._castlingKey();
        this._hash ^= SIDE_KEY;
        const us = this._turn;
        const them = swapColor(us);
        if (move.flags & BITS.NULL_MOVE) {
          return move;
        }
        this._movePiece(move.to, move.from);
        if (move.piece) {
          this._clear(move.from);
          this._set(move.from, { type: move.piece, color: us });
        }
        if (move.captured) {
          if (move.flags & BITS.EP_CAPTURE) {
            let index;
            if (us === BLACK) {
              index = move.to - 16;
            } else {
              index = move.to + 16;
            }
            this._set(index, { type: PAWN, color: them });
          } else {
            this._set(move.to, { type: move.captured, color: them });
          }
        }
        if (move.flags & (BITS.KSIDE_CASTLE | BITS.QSIDE_CASTLE)) {
          let castlingTo, castlingFrom;
          if (move.flags & BITS.KSIDE_CASTLE) {
            castlingTo = move.to + 1;
            castlingFrom = move.to - 1;
          } else {
            castlingTo = move.to - 2;
            castlingFrom = move.to + 1;
          }
          this._movePiece(castlingFrom, castlingTo);
        }
        return move;
      }
      pgn({ newline = "\n", maxWidth = 0 } = {}) {
        const result = [];
        let headerExists = false;
        for (const i in this._header) {
          const headerTag = this._header[i];
          if (headerTag)
            result.push(`[${i} "${this._header[i]}"]` + newline);
          headerExists = true;
        }
        if (headerExists && this._history.length) {
          result.push(newline);
        }
        const appendComment = (moveString2) => {
          const comment = this._comments[this.fen()];
          if (typeof comment !== "undefined") {
            const delimiter = moveString2.length > 0 ? " " : "";
            moveString2 = `${moveString2}${delimiter}{${comment}}`;
          }
          return moveString2;
        };
        const reversedHistory = [];
        while (this._history.length > 0) {
          reversedHistory.push(this._undoMove());
        }
        const moves = [];
        let moveString = "";
        if (reversedHistory.length === 0) {
          moves.push(appendComment(""));
        }
        while (reversedHistory.length > 0) {
          moveString = appendComment(moveString);
          const move = reversedHistory.pop();
          if (!move) {
            break;
          }
          if (!this._history.length && move.color === "b") {
            const prefix = `${this._moveNumber}. ...`;
            moveString = moveString ? `${moveString} ${prefix}` : prefix;
          } else if (move.color === "w") {
            if (moveString.length) {
              moves.push(moveString);
            }
            moveString = this._moveNumber + ".";
          }
          moveString = moveString + " " + this._moveToSan(move, this._moves({ legal: true }));
          this._makeMove(move);
        }
        if (moveString.length) {
          moves.push(appendComment(moveString));
        }
        moves.push(this._header.Result || "*");
        if (maxWidth === 0) {
          return result.join("") + moves.join(" ");
        }
        const strip = function() {
          if (result.length > 0 && result[result.length - 1] === " ") {
            result.pop();
            return true;
          }
          return false;
        };
        const wrapComment = function(width, move) {
          for (const token of move.split(" ")) {
            if (!token) {
              continue;
            }
            if (width + token.length > maxWidth) {
              while (strip()) {
                width--;
              }
              result.push(newline);
              width = 0;
            }
            result.push(token);
            width += token.length;
            result.push(" ");
            width++;
          }
          if (strip()) {
            width--;
          }
          return width;
        };
        let currentWidth = 0;
        for (let i = 0; i < moves.length; i++) {
          if (currentWidth + moves[i].length > maxWidth) {
            if (moves[i].includes("{")) {
              currentWidth = wrapComment(currentWidth, moves[i]);
              continue;
            }
          }
          if (currentWidth + moves[i].length > maxWidth && i !== 0) {
            if (result[result.length - 1] === " ") {
              result.pop();
            }
            result.push(newline);
            currentWidth = 0;
          } else if (i !== 0) {
            result.push(" ");
            currentWidth++;
          }
          result.push(moves[i]);
          currentWidth += moves[i].length;
        }
        return result.join("");
      }
      /**
       * @deprecated Use `setHeader` and `getHeaders` instead. This method will return null header tags (which is not what you want)
       */
      header(...args) {
        for (let i = 0; i < args.length; i += 2) {
          if (typeof args[i] === "string" && typeof args[i + 1] === "string") {
            this._header[args[i]] = args[i + 1];
          }
        }
        return this._header;
      }
      // TODO: value validation per spec
      setHeader(key, value) {
        this._header[key] = value ?? SEVEN_TAG_ROSTER[key] ?? null;
        return this.getHeaders();
      }
      removeHeader(key) {
        if (key in this._header) {
          this._header[key] = SEVEN_TAG_ROSTER[key] || null;
          return true;
        }
        return false;
      }
      // return only non-null headers (omit placemarker nulls)
      getHeaders() {
        const nonNullHeaders = {};
        for (const [key, value] of Object.entries(this._header)) {
          if (value !== null) {
            nonNullHeaders[key] = value;
          }
        }
        return nonNullHeaders;
      }
      loadPgn(pgn2, { strict = false, newlineChar = "\r?\n" } = {}) {
        if (newlineChar !== "\r?\n") {
          pgn2 = pgn2.replace(new RegExp(newlineChar, "g"), "\n");
        }
        const parsedPgn = peg$parse(pgn2);
        this.reset();
        const headers = parsedPgn.headers;
        let fen = "";
        for (const key in headers) {
          if (key.toLowerCase() === "fen") {
            fen = headers[key];
          }
          this.header(key, headers[key]);
        }
        if (!strict) {
          if (fen) {
            this.load(fen, { preserveHeaders: true });
          }
        } else {
          if (headers["SetUp"] === "1") {
            if (!("FEN" in headers)) {
              throw new Error("Invalid PGN: FEN tag must be supplied with SetUp tag");
            }
            this.load(headers["FEN"], { preserveHeaders: true });
          }
        }
        let node2 = parsedPgn.root;
        while (node2) {
          if (node2.move) {
            const move = this._moveFromSan(node2.move, strict);
            if (move == null) {
              throw new Error(`Invalid move in PGN: ${node2.move}`);
            } else {
              this._makeMove(move);
              this._incPositionCount();
            }
          }
          if (node2.comment !== void 0) {
            this._comments[this.fen()] = node2.comment;
          }
          node2 = node2.variations[0];
        }
        const result = parsedPgn.result;
        if (result && Object.keys(this._header).length && this._header["Result"] !== result) {
          this.setHeader("Result", result);
        }
      }
      /*
       * Convert a move from 0x88 coordinates to Standard Algebraic Notation
       * (SAN)
       *
       * @param {boolean} strict Use the strict SAN parser. It will throw errors
       * on overly disambiguated moves (see below):
       *
       * r1bqkbnr/ppp2ppp/2n5/1B1pP3/4P3/8/PPPP2PP/RNBQK1NR b KQkq - 2 4
       * 4. ... Nge7 is overly disambiguated because the knight on c6 is pinned
       * 4. ... Ne7 is technically the valid SAN
       */
      _moveToSan(move, moves) {
        let output = "";
        if (move.flags & BITS.KSIDE_CASTLE) {
          output = "O-O";
        } else if (move.flags & BITS.QSIDE_CASTLE) {
          output = "O-O-O";
        } else if (move.flags & BITS.NULL_MOVE) {
          return SAN_NULLMOVE;
        } else {
          if (move.piece !== PAWN) {
            const disambiguator = getDisambiguator(move, moves);
            output += move.piece.toUpperCase() + disambiguator;
          }
          if (move.flags & (BITS.CAPTURE | BITS.EP_CAPTURE)) {
            if (move.piece === PAWN) {
              output += algebraic(move.from)[0];
            }
            output += "x";
          }
          output += algebraic(move.to);
          if (move.promotion) {
            output += "=" + move.promotion.toUpperCase();
          }
        }
        this._makeMove(move);
        if (this.isCheck()) {
          if (this.isCheckmate()) {
            output += "#";
          } else {
            output += "+";
          }
        }
        this._undoMove();
        return output;
      }
      // convert a move from Standard Algebraic Notation (SAN) to 0x88 coordinates
      _moveFromSan(move, strict = false) {
        let cleanMove = strippedSan(move);
        if (!strict) {
          if (cleanMove === "0-0") {
            cleanMove = "O-O";
          } else if (cleanMove === "0-0-0") {
            cleanMove = "O-O-O";
          }
        }
        if (cleanMove == SAN_NULLMOVE) {
          const res = {
            color: this._turn,
            from: 0,
            to: 0,
            piece: "k",
            flags: BITS.NULL_MOVE
          };
          return res;
        }
        let pieceType = inferPieceType(cleanMove);
        let moves = this._moves({ legal: true, piece: pieceType });
        for (let i = 0, len = moves.length; i < len; i++) {
          if (cleanMove === strippedSan(this._moveToSan(moves[i], moves))) {
            return moves[i];
          }
        }
        if (strict) {
          return null;
        }
        let piece = void 0;
        let matches = void 0;
        let from = void 0;
        let to = void 0;
        let promotion = void 0;
        let overlyDisambiguated = false;
        matches = cleanMove.match(/([pnbrqkPNBRQK])?([a-h][1-8])x?-?([a-h][1-8])([qrbnQRBN])?/);
        if (matches) {
          piece = matches[1];
          from = matches[2];
          to = matches[3];
          promotion = matches[4];
          if (from.length == 1) {
            overlyDisambiguated = true;
          }
        } else {
          matches = cleanMove.match(/([pnbrqkPNBRQK])?([a-h]?[1-8]?)x?-?([a-h][1-8])([qrbnQRBN])?/);
          if (matches) {
            piece = matches[1];
            from = matches[2];
            to = matches[3];
            promotion = matches[4];
            if (from.length == 1) {
              overlyDisambiguated = true;
            }
          }
        }
        pieceType = inferPieceType(cleanMove);
        moves = this._moves({
          legal: true,
          piece: piece ? piece : pieceType
        });
        if (!to) {
          return null;
        }
        for (let i = 0, len = moves.length; i < len; i++) {
          if (!from) {
            if (cleanMove === strippedSan(this._moveToSan(moves[i], moves)).replace("x", "")) {
              return moves[i];
            }
          } else if ((!piece || piece.toLowerCase() == moves[i].piece) && Ox88[from] == moves[i].from && Ox88[to] == moves[i].to && (!promotion || promotion.toLowerCase() == moves[i].promotion)) {
            return moves[i];
          } else if (overlyDisambiguated) {
            const square = algebraic(moves[i].from);
            if ((!piece || piece.toLowerCase() == moves[i].piece) && Ox88[to] == moves[i].to && (from == square[0] || from == square[1]) && (!promotion || promotion.toLowerCase() == moves[i].promotion)) {
              return moves[i];
            }
          }
        }
        return null;
      }
      ascii() {
        let s = "   +------------------------+\n";
        for (let i = Ox88.a8; i <= Ox88.h1; i++) {
          if (file(i) === 0) {
            s += " " + "87654321"[rank(i)] + " |";
          }
          if (this._board[i]) {
            const piece = this._board[i].type;
            const color = this._board[i].color;
            const symbol = color === WHITE ? piece.toUpperCase() : piece.toLowerCase();
            s += " " + symbol + " ";
          } else {
            s += " . ";
          }
          if (i + 1 & 136) {
            s += "|\n";
            i += 8;
          }
        }
        s += "   +------------------------+\n";
        s += "     a  b  c  d  e  f  g  h";
        return s;
      }
      perft(depth) {
        const moves = this._moves({ legal: false });
        let nodes = 0;
        const color = this._turn;
        for (let i = 0, len = moves.length; i < len; i++) {
          this._makeMove(moves[i]);
          if (!this._isKingAttacked(color)) {
            if (depth - 1 > 0) {
              nodes += this.perft(depth - 1);
            } else {
              nodes++;
            }
          }
          this._undoMove();
        }
        return nodes;
      }
      setTurn(color) {
        if (this._turn == color) {
          return false;
        }
        this.move("--");
        return true;
      }
      turn() {
        return this._turn;
      }
      board() {
        const output = [];
        let row = [];
        for (let i = Ox88.a8; i <= Ox88.h1; i++) {
          if (this._board[i] == null) {
            row.push(null);
          } else {
            row.push({
              square: algebraic(i),
              type: this._board[i].type,
              color: this._board[i].color
            });
          }
          if (i + 1 & 136) {
            output.push(row);
            row = [];
            i += 8;
          }
        }
        return output;
      }
      squareColor(square) {
        if (square in Ox88) {
          const sq = Ox88[square];
          return (rank(sq) + file(sq)) % 2 === 0 ? "light" : "dark";
        }
        return null;
      }
      history({ verbose = false } = {}) {
        const reversedHistory = [];
        const moveHistory = [];
        while (this._history.length > 0) {
          reversedHistory.push(this._undoMove());
        }
        while (true) {
          const move = reversedHistory.pop();
          if (!move) {
            break;
          }
          if (verbose) {
            moveHistory.push(new Move(this, move));
          } else {
            moveHistory.push(this._moveToSan(move, this._moves()));
          }
          this._makeMove(move);
        }
        return moveHistory;
      }
      /*
       * Keeps track of position occurrence counts for the purpose of repetition
       * checking. Old positions are removed from the map if their counts are reduced to 0.
       */
      _getPositionCount(hash2) {
        return this._positionCount.get(hash2) ?? 0;
      }
      _incPositionCount() {
        this._positionCount.set(this._hash, (this._positionCount.get(this._hash) ?? 0) + 1);
      }
      _decPositionCount(hash2) {
        const currentCount = this._positionCount.get(hash2) ?? 0;
        if (currentCount === 1) {
          this._positionCount.delete(hash2);
        } else {
          this._positionCount.set(hash2, currentCount - 1);
        }
      }
      _pruneComments() {
        const reversedHistory = [];
        const currentComments = {};
        const copyComment = (fen) => {
          if (fen in this._comments) {
            currentComments[fen] = this._comments[fen];
          }
        };
        while (this._history.length > 0) {
          reversedHistory.push(this._undoMove());
        }
        copyComment(this.fen());
        while (true) {
          const move = reversedHistory.pop();
          if (!move) {
            break;
          }
          this._makeMove(move);
          copyComment(this.fen());
        }
        this._comments = currentComments;
      }
      getComment() {
        return this._comments[this.fen()];
      }
      setComment(comment) {
        this._comments[this.fen()] = comment.replace("{", "[").replace("}", "]");
      }
      /**
       * @deprecated Renamed to `removeComment` for consistency
       */
      deleteComment() {
        return this.removeComment();
      }
      removeComment() {
        const comment = this._comments[this.fen()];
        delete this._comments[this.fen()];
        return comment;
      }
      getComments() {
        this._pruneComments();
        return Object.keys(this._comments).map((fen) => {
          return { fen, comment: this._comments[fen] };
        });
      }
      /**
       * @deprecated Renamed to `removeComments` for consistency
       */
      deleteComments() {
        return this.removeComments();
      }
      removeComments() {
        this._pruneComments();
        return Object.keys(this._comments).map((fen) => {
          const comment = this._comments[fen];
          delete this._comments[fen];
          return { fen, comment };
        });
      }
      setCastlingRights(color, rights) {
        for (const side of [KING, QUEEN]) {
          if (rights[side] !== void 0) {
            if (rights[side]) {
              this._castling[color] |= SIDES[side];
            } else {
              this._castling[color] &= ~SIDES[side];
            }
          }
        }
        this._updateCastlingRights();
        const result = this.getCastlingRights(color);
        return (rights[KING] === void 0 || rights[KING] === result[KING]) && (rights[QUEEN] === void 0 || rights[QUEEN] === result[QUEEN]);
      }
      getCastlingRights(color) {
        return {
          [KING]: (this._castling[color] & SIDES[KING]) !== 0,
          [QUEEN]: (this._castling[color] & SIDES[QUEEN]) !== 0
        };
      }
      moveNumber() {
        return this._moveNumber;
      }
    };
    exports2.BISHOP = BISHOP;
    exports2.BLACK = BLACK;
    exports2.Chess = Chess2;
    exports2.DEFAULT_POSITION = DEFAULT_POSITION;
    exports2.KING = KING;
    exports2.KNIGHT = KNIGHT;
    exports2.Move = Move;
    exports2.PAWN = PAWN;
    exports2.QUEEN = QUEEN;
    exports2.ROOK = ROOK;
    exports2.SEVEN_TAG_ROSTER = SEVEN_TAG_ROSTER;
    exports2.SQUARES = SQUARES;
    exports2.WHITE = WHITE;
    exports2.validateFen = validateFen;
    exports2.xoroshiro128 = xoroshiro128;
  }
});

// server/index.ts
var index_exports = {};
__export(index_exports, {
  default: () => index_default
});
module.exports = __toCommonJS(index_exports);
var import_node_http = __toESM(require("node:http"));

// node_modules/ws/wrapper.mjs
var import_stream = __toESM(require_stream(), 1);
var import_extension = __toESM(require_extension(), 1);
var import_permessage_deflate = __toESM(require_permessage_deflate(), 1);
var import_receiver = __toESM(require_receiver(), 1);
var import_sender = __toESM(require_sender(), 1);
var import_subprotocol = __toESM(require_subprotocol(), 1);
var import_websocket = __toESM(require_websocket(), 1);
var import_websocket_server = __toESM(require_websocket_server(), 1);

// shared/catalog.ts
var EJERCITOS = [
  { id: "reino", nombre: "Reino de Plata", desc: "Acero pulido y azul real", precio: 0, nivel: 1, metal: 13226458, metal2: 15133166, borde: 9279912, tela: 1458844, tela2: 15262418, oro: 14723909, brillo: 6276351, ojos: 1053720, barba: 7031340, peloReina: 14265436, caballo: 14209736, crin: 15986662, estola: 14723909 },
  { id: "sombra", nombre: "Legi\xF3n Carmes\xED", desc: "Hierro negro y sangre", precio: 0, nivel: 1, metal: 3948102, metal2: 5263450, borde: 9054754, tela: 9178900, tela2: 1776158, oro: 12089644, brillo: 16730652, ojos: 16723984, barba: 1709589, peloReina: 1511695, caballo: 2366232, crin: 789002, estola: 12089644 },
  { id: "jade", nombre: "Guardia de Jade", desc: "Bronce antiguo y verde bosque", precio: 600, nivel: 3, metal: 11569746, metal2: 13608806, borde: 6126154, tela: 1006396, tela2: 14472104, oro: 15781746, brillo: 6094749, ojos: 793104, barba: 9077624, peloReina: 8007446, caballo: 7029286, crin: 2824720, estola: 15781746 },
  { id: "hielo", nombre: "Corte del Invierno", desc: "Plata helada y luz boreal", precio: 1200, nivel: 6, metal: 12047334, metal2: 15004927, borde: 7317968, tela: 6269142, tela2: 16120831, oro: 13624562, brillo: 8253695, ojos: 5628159, barba: 15265522, peloReina: 15660280, caballo: 15331058, crin: 12048878, estola: 9425136 },
  { id: "infernal", nombre: "Horda Infernal", desc: "Obsidiana, brasas y ceniza", precio: 2e3, nivel: 10, metal: 2761252, metal2: 3811880, borde: 13651994, tela: 2755592, tela2: 12863514, oro: 15233580, brillo: 16742932, ojos: 16747036, barba: 12072975, peloReina: 12860432, caballo: 1182989, crin: 14174738, estola: 16742932 },
  { id: "solar", nombre: "Imperio Solar", desc: "Oro macizo y p\xFArpura imperial", precio: 3500, nivel: 15, metal: 15118410, metal2: 16174966, borde: 8007584, tela: 4987512, tela2: 16050898, oro: 16766826, brillo: 16765002, ojos: 2756672, barba: 3810840, peloReina: 2824722, caballo: 15722194, crin: 14726236, estola: 16766826 }
];
var JUEGOS = {
  ajedrez: { id: "ajedrez", nombre: "Campo de Reyes", lema: "Ajedrez en el campo de batalla", desc: "Diecis\xE9is guerreros de carne y acero por bando. Cada captura es un duelo y suma al marcador.", min: 2, max: 2, color: "#e8b04a", color2: "#7a2314" },
  carreras: { id: "carreras", nombre: "Rueda Suelta", lema: "Carreras con personajes y poderes", desc: "Derrapa, carga el turbo y suelta el poder de tu piloto en el peor momento para los dem\xE1s.", min: 1, max: 6, color: "#ff5d3b", color2: "#ffb52e" },
  cultura: { id: "cultura", nombre: "Sabelotodo", lema: "Cultura general de verdad general", desc: "Historia, ciencia, IA, finanzas, literatura, geograf\xEDa y m\xE1s. Responde r\xE1pido y encadena rachas.", min: 1, max: 12, color: "#8b5cff", color2: "#ff4fa0" },
  abismo: { id: "abismo", nombre: "Abismo", lema: "La respuesta m\xE1s rara gana", desc: "Siete preguntas abiertas. Lo que todos dicen apenas te moja; lo que nadie recuerda te hunde hasta 7,000 metros.", min: 1, max: 12, color: "#1fd0c4", color2: "#0b3d91" },
  bomba: { id: "bomba", nombre: "Mecha Corta", lema: "Palabras contra la bomba", desc: "Escribe una palabra que contenga la s\xEDlaba antes de que explote. El \xFAltimo en pie gana.", min: 1, max: 10, color: "#ffd23f", color2: "#e0334c" }
};
var PILOTOS = [
  { id: "caballero", nombre: "Sir Tornillo", poder: "Escudo", desc: "Cinco segundos invulnerable; quien te toca sale volando.", modelo: "kk_knight", precio: 0, nivel: 1, color: "#4f8dff", vel: 3, ace: 3, giro: 3, peso: 4, recarga: 14, arma: [] },
  { id: "maga", nombre: "Umbra", poder: "Portal", desc: "Te teletransporta 40 metros adelante sobre la pista.", modelo: "kk_mage", precio: 0, nivel: 1, color: "#a45cff", vel: 3, ace: 2, giro: 5, peso: 2, recarga: 15 },
  { id: "barbaro", nombre: "Osgar", poder: "Terremoto", desc: "Golpea el suelo y frena a todos los que tengas cerca.", modelo: "kk_barbarian", precio: 0, nivel: 1, color: "#ff8a3c", vel: 4, ace: 2, giro: 2, peso: 5, recarga: 16 },
  { id: "picaro", nombre: "Dagas", poder: "Turbo doble", desc: "Dos impulsos seguidos de velocidad m\xE1xima.", modelo: "kk_rogue", precio: 400, nivel: 2, color: "#35c46a", vel: 4, ace: 4, giro: 3, peso: 2, recarga: 15 },
  { id: "encapuchada", nombre: "Musgo", poder: "Aceite", desc: "Deja tres manchas que hacen trompear a quien las pise.", modelo: "kk_rogue_hooded", precio: 700, nivel: 4, color: "#1fae7a", vel: 3, ace: 4, giro: 4, peso: 2, recarga: 13 },
  { id: "huesos", nombre: "Huesitos", poder: "Fantasma", desc: "Seis segundos sin choques ni ataques, y sin perder velocidad fuera de pista.", modelo: "kk_skeleton_minion", precio: 1e3, nivel: 6, color: "#cfd6de", vel: 3, ace: 5, giro: 4, peso: 1, recarga: 15 },
  { id: "nigromante", nombre: "Mortem", poder: "Rayo", desc: "Un rayo cae sobre el l\xEDder de la carrera.", modelo: "kk_skeleton_mage", precio: 1600, nivel: 9, color: "#38e0d0", vel: 4, ace: 3, giro: 4, peso: 2, recarga: 20 },
  { id: "vikingo", nombre: "Hrafn", poder: "Im\xE1n", desc: "Te engancha al rival de delante y te lanza contra \xE9l.", modelo: "kk_skeleton_warrior", precio: 2400, nivel: 13, color: "#d0364a", vel: 5, ace: 2, giro: 2, peso: 5, recarga: 16 }
];
var KARTS = [
  { id: "k_rojo", nombre: "Rojo carrera", precio: 0, nivel: 1, valor: "#e0322b" },
  { id: "k_azul", nombre: "Azul cobalto", precio: 0, nivel: 1, valor: "#2563eb" },
  { id: "k_lima", nombre: "Lima \xE1cido", precio: 150, nivel: 1, valor: "#9be22d" },
  { id: "k_rosa", nombre: "Rosa chicle", precio: 150, nivel: 2, valor: "#ff4fa0" },
  { id: "k_negro", nombre: "Negro mate", precio: 350, nivel: 4, valor: "#16181d" },
  { id: "k_cobre", nombre: "Cobre", precio: 600, nivel: 7, valor: "#c8743a" },
  { id: "k_oro", nombre: "Oro l\xEDquido", precio: 1800, nivel: 12, valor: "#ffc93c" }
];
var AVATARES = ["\u{1F98A}:Zorro:0:1", "\u{1F438}:Rana:0:1", "\u{1F419}:Pulpo:0:1", "\u{1F989}:B\xFAho:0:1", "\u{1F43C}:Panda:0:1", "\u{1F996}:Dino:100:1", "\u{1F981}:Le\xF3n:150:2", "\u{1F43A}:Lobo:200:3", "\u{1F988}:Tibur\xF3n:250:4", "\u{1F984}:Unicornio:300:5", "\u{1F916}:Robot:350:6", "\u{1F47B}:Fantasma:400:7", "\u{1F977}:Ninja:500:8", "\u{1F47D}:Alien:600:9", "\u{1F432}:Drag\xF3n:900:11", "\u{1F451}:Corona:2000:16"].map((x) => {
  const [v, nombre, p, n2] = x.split(":");
  return { id: "a_" + nombre.toLowerCase().normalize("NFD").replace(/[^a-z]/g, ""), nombre, precio: +p, nivel: +n2, valor: v };
});
var MARCOS = [
  { id: "m_liso", nombre: "Liso", precio: 0, nivel: 1, valor: "#5b6275" },
  { id: "m_mar", nombre: "Marea", precio: 200, nivel: 2, valor: "conic-gradient(#1fd0c4,#2563eb,#1fd0c4)" },
  { id: "m_fuego", nombre: "Brasa", precio: 500, nivel: 5, valor: "conic-gradient(#ff5d3b,#ffd23f,#e0334c,#ff5d3b)" },
  { id: "m_aurora", nombre: "Aurora", precio: 900, nivel: 8, valor: "conic-gradient(#8b5cff,#1fd0c4,#9be22d,#ff4fa0,#8b5cff)" },
  { id: "m_real", nombre: "Realeza", precio: 1800, nivel: 14, valor: "conic-gradient(#ffd76a,#7a5a12,#fff0b8,#b8872a,#ffd76a)" }
];
var REACCIONES = ["\u{1F602}:Risa:0:1", "\u{1F62E}:Asombro:0:1", "\u{1F44F}:Aplauso:0:1", "\u{1F62D}:Llanto:0:1", "\u{1F525}:Fuego:0:1", "\u{1F60E}:Tranqui:0:1", "\u{1F480}:Calavera:100:2", "\u{1F92F}:Explota:150:3", "\u{1F921}:Payaso:200:4", "\u{1FAE1}:Saludo:200:4", "\u{1F422}:Tortuga:250:5", "\u{1F9E0}:Cerebro:250:5", "\u{1F976}:Hielo:300:7", "\u{1F336}\uFE0F:Picante:300:8", "\u{1F3C6}:Trofeo:600:10"].map((x) => {
  const [v, nombre, p, n2] = x.split(":");
  return { id: "r_" + nombre.toLowerCase(), nombre, precio: +p, nivel: +n2, valor: v };
});
var CATALOGO = new Map(
  [["ejercito", EJERCITOS], ["piloto", PILOTOS], ["kart", KARTS], ["avatar", AVATARES], ["marco", MARCOS], ["reaccion", REACCIONES]].flatMap(([tipo, l]) => l.map((i) => [i.id, { id: i.id, nombre: i.nombre, precio: i.precio, nivel: i.nivel, tipo }]))
);
var GRATIS = [...CATALOGO.values()].filter((i) => !i.precio).map((i) => i.id);

// shared/progreso.ts
var xpDeNivel = (n2) => 100 + (n2 - 1) * 45;
var nivelDe = (xp) => {
  let n2 = 1;
  while (xp >= xpDeNivel(n2)) {
    xp -= xpDeNivel(n2);
    n2++;
  }
  return { nivel: n2, resto: xp, meta: xpDeNivel(n2) };
};
var LIGAS = [
  { id: "bronce", nombre: "Bronce", desde: 0, c1: "#e09a62", c2: "#7a4220", pierde: 0 },
  { id: "plata", nombre: "Plata", desde: 300, c1: "#eef3f8", c2: "#7d8a9c", pierde: 0.3 },
  { id: "oro", nombre: "Oro", desde: 600, c1: "#ffe27a", c2: "#b87a12", pierde: 0.5 },
  { id: "platino", nombre: "Platino", desde: 900, c1: "#a8f5e4", c2: "#2b8f8a", pierde: 0.7 },
  { id: "diamante", nombre: "Diamante", desde: 1200, c1: "#9fe0ff", c2: "#2b62e8", pierde: 0.85 },
  { id: "maestro", nombre: "Maestro", desde: 1600, c1: "#e3a4ff", c2: "#7a24c8", pierde: 1 },
  { id: "leyenda", nombre: "Leyenda", desde: 2e3, c1: "#ff9a7a", c2: "#d01b4a", pierde: 1 }
];
var ligaDe = (t) => {
  let i = LIGAS.length - 1;
  while (i && t < LIGAS[i].desde) i--;
  const l = LIGAS[i], sig = LIGAS[i + 1], ancho = sig ? sig.desde - l.desde : 1;
  const div = sig ? 3 - Math.min(2, Math.floor((t - l.desde) / ancho * 3)) : 0;
  return { ...l, i, div, etiqueta: sig ? `${l.nombre} ${["", "I", "II", "III"][div]}` : l.nombre, sig, avance: sig ? (t - l.desde) / ancho : 1 };
};
var TOPE_BOTS = 900;
var g = (p, j) => p.stats[j]?.g ?? 0;
var tot = (p, k) => Object.values(p.stats).reduce((s, x) => s + x[k], 0);
var LOGROS = [
  { id: "primera", nombre: "Primer paso", desc: "Termina tu primera partida", monedas: 50, ok: (p) => tot(p, "j") >= 1 },
  { id: "gana10", nombre: "Racha seria", desc: "Gana 10 partidas", monedas: 150, ok: (p) => tot(p, "g") >= 10 },
  { id: "gana50", nombre: "Imparable", desc: "Gana 50 partidas", monedas: 500, ok: (p) => tot(p, "g") >= 50 },
  { id: "todos", nombre: "Curiosidad total", desc: "Juega los cinco juegos", monedas: 200, ok: (p) => Object.values(p.stats).filter((x) => x.j > 0).length >= 5 },
  { id: "rey", nombre: "Jaque al reino", desc: "Gana 5 batallas de ajedrez", monedas: 200, ok: (p) => g(p, "ajedrez") >= 5 },
  { id: "piloto", nombre: "Asfalto en la sangre", desc: "Gana 5 carreras", monedas: 200, ok: (p) => g(p, "carreras") >= 5 },
  { id: "sabio", nombre: "Enciclopedia con patas", desc: "Haz 9,000 puntos en Sabelotodo", monedas: 250, ok: (p) => (p.stats.cultura?.mejor ?? 0) >= 9e3 },
  { id: "fondo", nombre: "Fosa de las Marianas", desc: "Baja de 5,000 metros en Abismo", monedas: 300, ok: (p) => (p.stats.abismo?.mejor ?? 0) >= 5e3 },
  { id: "mecha", nombre: "Pulso de hielo", desc: "Acierta 20 palabras en una partida de Mecha Corta", monedas: 200, ok: (p) => (p.stats.bomba?.mejor ?? 0) >= 20 },
  { id: "oro", nombre: "Medalla al cuello", desc: "Llega a la liga Oro", monedas: 250, ok: (p) => p.maxTrofeos >= 600 },
  { id: "diamante", nombre: "Bajo presi\xF3n", desc: "Llega a la liga Diamante", monedas: 800, ok: (p) => p.maxTrofeos >= 1200 },
  { id: "constante", nombre: "Costumbre", desc: "Entra 7 d\xEDas seguidos", monedas: 300, ok: (p) => p.racha >= 7 }
];
var M = [
  { id: "j3", texto: "Termina 3 partidas", meta: 3, monedas: 60, xp: 40, tipo: "juega" },
  { id: "g2", texto: "Gana 2 partidas", meta: 2, monedas: 80, xp: 50, tipo: "gana" },
  { id: "h1", texto: "Juega 1 partida con otra persona", meta: 1, monedas: 80, xp: 50, tipo: "gente" },
  { id: "d3", texto: "Prueba 3 juegos distintos", meta: 3, monedas: 90, xp: 60, tipo: "distintos" },
  { id: "aj", texto: "Gana una batalla en Campo de Reyes", meta: 1, monedas: 80, xp: 50, juego: "ajedrez", tipo: "gana" },
  { id: "ca", texto: "Corre 2 carreras", meta: 2, monedas: 60, xp: 40, juego: "carreras", tipo: "juega" },
  { id: "cu", texto: "Juega 2 rondas de Sabelotodo", meta: 2, monedas: 60, xp: 40, juego: "cultura", tipo: "juega" },
  { id: "ab", texto: "Haz una inmersi\xF3n en Abismo", meta: 1, monedas: 50, xp: 30, juego: "abismo", tipo: "juega" },
  { id: "bo", texto: "Juega 2 partidas de Mecha Corta", meta: 2, monedas: 60, xp: 40, juego: "bomba", tipo: "juega" }
];
var hash = (s) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
};
var misionesDe = (dia) => {
  const a = [...M], r = [];
  let h = hash("m" + dia);
  while (r.length < 3) {
    r.push(a.splice(h % a.length, 1)[0]);
    h = Math.imul(h, 16807) >>> 0;
  }
  return r;
};
var hoy = (t = Date.now()) => new Date(t - 6 * 36e5).toISOString().slice(0, 10);
var semanaDe = (t = Date.now()) => {
  const d = new Date(t - 6 * 36e5);
  d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
  return d.toISOString().slice(0, 10);
};

// server/almacen.ts
var import_ioredis = __toESM(require_built3());
var import_node_crypto = __toESM(require("node:crypto"));
var URL_R = process.env.REDIS_URL || process.env.KV_URL || process.env.UPSTASH_REDIS_URL || "";
var abre = () => {
  const r = new import_ioredis.default(URL_R, { maxRetriesPerRequest: 2, enableReadyCheck: false, connectTimeout: 6e3, ...URL_R.startsWith("rediss") ? { tls: {} } : {} });
  r.on("error", (e) => console.error("redis", e.message));
  return r;
};
var redis = URL_R ? abre() : null;
var redisSub = URL_R ? abre() : null;
var INST = import_node_crypto.default.randomBytes(6).toString("hex");
var SECRETO = process.env.SECRETO_FICHA || "solo-para-desarrollo";
var firma = (s) => import_node_crypto.default.createHmac("sha256", SECRETO).update(s).digest("base64url");
var sella = (p) => {
  const b = Buffer.from(JSON.stringify(p)).toString("base64url");
  return b + "." + firma(b);
};
var abreFicha = (t) => {
  const [b, f] = String(t).split(".");
  if (!b || !f) return null;
  const e = Buffer.from(firma(b)), g2 = Buffer.from(f);
  if (e.length !== g2.length || !import_node_crypto.default.timingSafeEqual(e, g2)) return null;
  try {
    return JSON.parse(Buffer.from(b, "base64url").toString());
  } catch {
    return null;
  }
};
var limpiaNombre = (s) => String(s ?? "").replace(/[\p{C}<>]/gu, "").replace(/\s+/g, " ").trim().slice(0, 16);
var nuevoPerfil = (nombre) => ({ id: import_node_crypto.default.randomBytes(9).toString("base64url"), nombre: limpiaNombre(nombre) || "Invitado", avatar: "a_zorro", marco: "m_liso", xp: 0, monedas: 200, trofeos: 0, maxTrofeos: 0, items: [], equipo: { ejercito: "reino", piloto: "caballero", kart: "k_rojo" }, stats: {}, logros: [], dia: "", racha: 0, misiones: {}, cobradas: [], semana: "", ptsSemana: 0, diaria: "", rev: 0 });
var tiene = (p, id) => GRATIS.includes(id) || p.items.includes(id);
var mem = { perfil: /* @__PURE__ */ new Map(), z: /* @__PURE__ */ new Map(), n: /* @__PURE__ */ new Map() };
var leePerfil = async (id) => {
  if (redis) try {
    const s = await redis.get("p:" + id);
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
  return mem.perfil.get(id) ?? null;
};
var ficha = (p) => ({ nombre: p.nombre, avatar: p.avatar, marco: p.marco, nivel: nivelDe(p.xp).nivel, trofeos: p.trofeos });
var guardaPerfil = async (p) => {
  p.rev++;
  const s = "sem:" + p.semana;
  if (redis) {
    try {
      const m = redis.pipeline().set("p:" + p.id, JSON.stringify(p)).hset("rk:n", p.id, JSON.stringify(ficha(p))).zadd("rk:liga", p.trofeos, p.id);
      if (p.ptsSemana) m.zadd("rk:" + s, p.ptsSemana, p.id).expire("rk:" + s, 86400 * 15);
      await m.exec();
    } catch (e) {
      console.error("guardar", e.message);
    }
  } else {
    mem.perfil.set(p.id, p);
    mem.n.set(p.id, ficha(p));
    sumaMem("liga", p.id, p.trofeos);
    if (p.ptsSemana) sumaMem(s, p.id, p.ptsSemana);
  }
};
var sumaMem = (k, id, v) => {
  if (!mem.z.has(k)) mem.z.set(k, /* @__PURE__ */ new Map());
  mem.z.get(k).set(id, v);
};
var marca = async (k, id, v, modo, ttl = 0) => {
  if (redis) {
    try {
      const m = redis.pipeline();
      modo === "max" ? m.zadd("rk:" + k, "GT", v, id) : m.zincrby("rk:" + k, v, id);
      if (ttl) m.expire("rk:" + k, ttl);
      await m.exec();
    } catch {
    }
    return;
  }
  const a = mem.z.get(k)?.get(id) ?? 0;
  sumaMem(k, id, modo === "max" ? Math.max(a, v) : a + v);
};
var cacheTop = /* @__PURE__ */ new Map();
var top = async (k, id) => {
  let c = cacheTop.get(k);
  if (!c || Date.now() - c.t > (redis ? 15e3 : 800)) {
    let pares = [], fichas = [];
    if (redis) {
      try {
        const r = await redis.zrevrange("rk:" + k, 0, 49, "WITHSCORES");
        for (let i = 0; i < r.length; i += 2) pares.push([r[i], +r[i + 1]]);
        if (pares.length) fichas = (await redis.hmget("rk:n", ...pares.map((p) => p[0]))).map((x) => x ? JSON.parse(x) : null);
      } catch {
      }
    } else {
      pares = [...mem.z.get(k) ?? []].sort((a, b) => b[1] - a[1]).slice(0, 50);
      fichas = pares.map((p) => mem.n.get(p[0]));
    }
    c = { t: Date.now(), l: pares.map((p, i) => ({ id: p[0], v: p[1], ...fichas[i] })).filter((x) => x.nombre && x.v > 0) };
    cacheTop.set(k, c);
  }
  let yo = c.l.findIndex((x) => x.id === id) + 1;
  if (!yo && redis) try {
    const r = await redis.zrevrank("rk:" + k, id);
    yo = r === null ? null : r + 1;
  } catch {
    yo = null;
  }
  return { l: c.l, yo: yo || null, fijo: !!redis };
};
var alDia = (p) => {
  const d = hoy(), sem = semanaDe();
  let bono = 0;
  p.items ??= [];
  p.misiones ??= {};
  p.cobradas ??= [];
  p.diaria ??= "";
  if (p.semana !== sem) {
    p.semana = sem;
    p.ptsSemana = 0;
  }
  if (p.dia !== d) {
    const ayer = hoy(Date.now() - 864e5);
    p.racha = p.dia === ayer ? p.racha + 1 : 1;
    p.dia = d;
    p.misiones = {};
    p.cobradas = [];
    bono = 20 + Math.min(7, p.racha) * 15;
    p.monedas += bono;
  }
  return bono;
};

// server/tipos.ts
var azar = (a) => a[Math.floor(Math.random() * a.length)];
var baraja = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
var puestos = (l) => {
  const o = [...l].sort((a, b) => b.pts - a.pts);
  return o.map((x) => {
    const pos = 1 + o.filter((y) => y.pts > x.pts).length;
    return { pid: x.pid, pts: x.pts, pos, gano: pos === 1 && x.pts > 0 };
  });
};

// server/games/ajedrez.ts
var import_chess = __toESM(require_chess());
var VAL = { p: 1, n: 3, b: 3, r: 5, q: 9 };
var juego = (s) => {
  const c = new import_chess.Chess();
  for (const m of s.pgn) c.move(m);
  return c;
};
var vivo = /* @__PURE__ */ new WeakMap();
var tab = (s) => {
  let c = vivo.get(s);
  if (!c) vivo.set(s, c = juego(s));
  return c;
};
var acaba = (c, gana, por) => {
  const s = c.s;
  if (s.fin) return;
  s.fin = { gana, por };
  if (gana >= 0) s.pts[gana] += por === "mate" ? 100 : 60;
  c.todos({ k: "fin", fin: s.fin, pts: s.pts });
  c.fin(c.jug.map((j, i) => ({ pid: j.pid, pts: s.pts[i], pos: gana < 0 ? 1 : gana === i ? 1 : 2, gano: gana === i })));
};
var ajedrez = {
  crear(jug, op, now) {
    const h = jug.findIndex((j) => !j.bot), quiere = (op.color === "b" || op.color === "n") && jug.some((j) => j.bot) ? op.color === "b" ? 0 : 1 : Math.random() < 0.5 ? 0 : 1;
    if (h !== quiere) jug.reverse();
    const min = [0, 3, 5, 10, 15].includes(+op.min) ? +op.min : 10;
    return { pgn: [], fen: new import_chess.Chess().fen(), reloj: [min * 6e4, min * 6e4], turno: 0, desde: now + 3500, limite: min, inc: min && min <= 5 ? 2e3 : 0, pts: [0, 0], caidos: [[], []], ult: null, tablas: "", fin: null };
  },
  msg(c, pid, m, now) {
    const s = c.s;
    if (s.fin) return;
    let i = c.jug.findIndex((j) => j.pid === pid);
    if (i < 0) return;
    if (m.k === "mov") {
      if (m.bot && c.jug[1 - i].bot) i = 1 - i;
      if (i !== s.turno) return;
      const g2 = tab(s);
      let r;
      try {
        r = g2.move({ from: String(m.de), to: String(m.a), promotion: "qrbn".includes(m.pr) ? m.pr : "q" });
      } catch {
        return;
      }
      if (s.limite) {
        s.reloj[i] = Math.max(0, s.reloj[i] - Math.max(0, now - s.desde)) + s.inc;
      }
      s.desde = now;
      s.turno = 1 - i;
      s.pgn.push(r.san);
      s.fen = g2.fen();
      s.tablas = "";
      let gano = 0;
      if (r.captured) {
        gano += VAL[r.captured] * 10;
        s.caidos[i].push(r.captured);
      }
      if (r.promotion) gano += 20;
      if (g2.isCheck()) gano += 5;
      s.pts[i] += gano;
      s.ult = { de: r.from, a: r.to, san: r.san, pieza: r.piece, cap: r.captured, pr: r.promotion, fl: r.flags, i };
      c.todos({ k: "mov", ...s.ult, n: s.pgn.length, fen: s.fen, reloj: s.reloj, desde: s.desde, now, pts: s.pts, gano, jaque: g2.isCheck(), caidos: s.caidos });
      if (g2.isCheckmate()) acaba(c, i, "mate");
      else if (g2.isStalemate()) acaba(c, -1, "ahogado");
      else if (g2.isThreefoldRepetition()) acaba(c, -1, "repetici\xF3n");
      else if (g2.isInsufficientMaterial()) acaba(c, -1, "material insuficiente");
      else if (g2.isDraw()) acaba(c, -1, "regla de 50 jugadas");
    } else if (m.k === "rinde") acaba(c, 1 - i, "rendici\xF3n");
    else if (m.k === "tablas") {
      if (c.jug[1 - i].bot) {
        if (s.pgn.length > 30 && Math.abs(s.pts[0] - s.pts[1]) < 30) acaba(c, -1, "acuerdo");
        else c.a(pid, { k: "aviso", t: "Tu rival rechaza las tablas" });
      } else if (s.tablas && s.tablas !== pid) acaba(c, -1, "acuerdo");
      else {
        s.tablas = pid;
        c.todos({ k: "ofrece", pid });
      }
    } else if (m.k === "no") {
      s.tablas = "";
      c.todos({ k: "ofrece", pid: "" });
    }
  },
  tick(c, now) {
    const s = c.s;
    if (!s.fin && s.limite && s.reloj[s.turno] - (now - s.desde) <= 0) {
      s.reloj[s.turno] = 0;
      acaba(c, 1 - s.turno, "tiempo");
    }
  },
  sale(c, pid) {
    const i = c.jug.findIndex((j) => j.pid === pid);
    if (i >= 0) acaba(c, 1 - i, "abandono");
  },
  vista(c, _p, now) {
    return { ...c.s, now };
  }
};

// server/games/carreras.ts
var MINIMO = 14e3;
var acaba2 = (c) => {
  const s = c.s;
  if (s.fin) return;
  s.fin = true;
  const l = [...c.jug].sort((a, b) => {
    const x = s.autos[a.pid], y = s.autos[b.pid];
    return (x.fin ? 0 : 1) - (y.fin ? 0 : 1) || (x.fin && y.fin ? x.fin - y.fin : y.prog - x.prog);
  });
  c.fin(l.map((j, i) => ({ pid: j.pid, pos: i + 1, pts: s.autos[j.pid].fin, gano: i === 0 && s.autos[j.pid].fin > 0, mejor: void 0 })));
};
var carreras = {
  crear(jug, op, now) {
    const pista = [0, 1, 2].includes(+op.pista) ? +op.pista : Math.floor(Math.random() * 3), vueltas = [1, 2, 3, 5].includes(+op.vueltas) ? +op.vueltas : 3;
    return { pista, vueltas, sale: now + 9e3, autos: Object.fromEntries(jug.map((j) => [j.pid, { e: [], prog: 0, fin: 0 }])), orden: jug.map((j) => j.pid), cierra: 0, sucio: false, ult: 0, min: MINIMO * vueltas, fin: false };
  },
  msg(c, pid, m, now) {
    const s = c.s;
    if (s.fin) return;
    const quien = m.de && c.jug.find((j) => j.pid === m.de)?.bot && c.jug.find((j) => !j.bot && j.ok)?.pid === pid ? m.de : pid;
    const a = s.autos[quien];
    if (!a) return;
    if (m.k === "e" && Array.isArray(m.e) && m.e.length === 9 && m.e.every(Number.isFinite)) {
      a.e = m.e;
      a.prog = m.e[6];
      s.sucio = true;
    } else if (m.k === "ev") c.todos({ k: "ev", de: quien, t: String(m.t).slice(0, 12), a: m.a, p: Array.isArray(m.p) ? m.p.slice(0, 4).map(Number) : void 0 });
    else if (m.k === "meta" && !a.fin && now - s.sale > s.min) {
      a.fin = now - s.sale;
      const pos = Object.values(s.autos).filter((x) => x.fin).length;
      c.todos({ k: "meta", pid: quien, t: a.fin, pos });
      if (!s.cierra) s.cierra = now + 25e3;
      if (c.jug.every((j) => s.autos[j.pid].fin || s.autos[j.pid].dnf)) s.cierra = now + 1800;
      else if (c.jug.every((j) => j.bot || s.autos[j.pid].fin || s.autos[j.pid].dnf)) s.cierra = Math.min(s.cierra, now + 6e3);
    }
  },
  tick(c, now) {
    const s = c.s;
    if (s.fin) return;
    if (s.sucio && now - s.ult > 75) {
      s.ult = now;
      s.sucio = false;
      c.todos({ k: "e", t: now - s.sale, a: Object.fromEntries(c.jug.filter((j) => s.autos[j.pid].e.length).map((j) => [j.pid, s.autos[j.pid].e])) });
    }
    if (s.cierra && now > s.cierra || now > s.sale + s.vueltas * 15e4) acaba2(c);
  },
  sale(c, pid, now) {
    const a = c.s.autos[pid];
    if (a && !a.fin) {
      a.dnf = true;
      c.todos({ k: "fuera", pid });
    }
    if (c.jug.every((j) => j.bot || c.s.autos[j.pid].dnf || c.s.autos[j.pid].fin)) c.s.cierra ||= now + 1e3;
  },
  vista(c, _p, now) {
    const s = c.s;
    return { pista: s.pista, vueltas: s.vueltas, falta: s.sale - now, orden: s.orden, metas: Object.fromEntries(Object.entries(s.autos).filter(([, a]) => a.fin).map(([k, a]) => [k, a.fin])), autos: Object.fromEntries(Object.entries(s.autos).map(([k, a]) => [k, a.e])) };
  }
};

// server/preguntas.ts
var T = {
  ia: `1|\xBFQu\xE9 significan las siglas GPT?|Transformador generativo preentrenado|Procesador gr\xE1fico de texto|Protocolo general de tareas|Programa guiado por turnos
2|\xBFQu\xE9 matem\xE1tico propuso en 1950 el "juego de la imitaci\xF3n" para evaluar si una m\xE1quina piensa?|Alan Turing|John von Neumann|Kurt G\xF6del|Claude Shannon
2|\xBFQu\xE9 programa venci\xF3 al campe\xF3n de go Lee Sedol en 2016?|AlphaGo|Deep Blue|Watson|Stockfish
1|\xBFQu\xE9 computadora de IBM derrot\xF3 a Garri Kasp\xE1rov en 1997?|Deep Blue|Watson|Eniac|HAL 9000
2|\xBFC\xF3mo se llama cuando un modelo de lenguaje inventa datos con total seguridad?|Alucinaci\xF3n|Sobreajuste|Regresi\xF3n|Compilaci\xF3n
3|\xBFC\xF3mo se titula el art\xEDculo de 2017 que present\xF3 la arquitectura Transformer?|Attention Is All You Need|Deep Residual Learning|Playing Atari|Generative Adversarial Nets
2|\xBFQu\xE9 es un "token" para un modelo de lenguaje?|Un fragmento de texto que procesa como unidad|Una moneda para pagar consultas|Una contrase\xF1a de acceso|Una copia de seguridad
2|\xBFQu\xE9 tipo de aprendizaje usa premios y castigos para entrenar a un agente?|Por refuerzo|Supervisado|Por transferencia|Por lotes
3|\xBFEn qu\xE9 universidad se celebr\xF3 en 1956 el taller que dio nombre a la inteligencia artificial?|Dartmouth|Stanford|Oxford|Princeton
1|\xBFEn qu\xE9 se inspiran las redes neuronales artificiales?|En las neuronas del cerebro|En las redes de pesca|En las telara\xF1as|En el sistema solar
2|\xBFQu\xE9 es el sobreajuste (overfitting)?|Memorizar los datos de entrenamiento y fallar con datos nuevos|Usar demasiada electricidad|Entrenar con muy pocas capas|Responder demasiado lento
2|\xBFQu\xE9 componente de hardware se volvi\xF3 esencial para entrenar redes profundas?|La GPU|El lector \xF3ptico|La tarjeta de sonido|El disco magn\xE9tico
3|\xBFQu\xE9 chatbot creado por Joseph Weizenbaum en los a\xF1os 60 imitaba a un psicoterapeuta?|ELIZA|PARRY|SHRDLU|Clippy
2|\xBFQu\xE9 sistema de DeepMind predice la estructura de las prote\xEDnas?|AlphaFold|AlphaZero|Gemini|Gato
3|\xBFQu\xE9 algoritmo ajusta los pesos de una red propagando el error hacia atr\xE1s?|Retropropagaci\xF3n|B\xFAsqueda binaria|Cifrado RSA|Ordenamiento r\xE1pido
2|\xBFC\xF3mo se le llama a la instrucci\xF3n que se le escribe a un modelo generativo?|Prompt|Script|Patch|Commit
3|\xBFQui\xE9nes recibieron el Nobel de F\xEDsica 2024 por sentar bases de las redes neuronales?|John Hopfield y Geoffrey Hinton|Yann LeCun y Yoshua Bengio|Demis Hassabis y John Jumper|Alan Turing y Marvin Minsky
2|\xBFQu\xE9 busca la "visi\xF3n por computadora"?|Que las m\xE1quinas interpreten im\xE1genes|Mejorar el brillo de las pantallas|Curar la miop\xEDa|Dise\xF1ar monitores curvos
3|\xBFC\xF3mo se llama el argumento de John Searle contra la idea de que una computadora "entiende"?|La habitaci\xF3n china|El gato de Schr\xF6dinger|El barco de Teseo|La caverna
1|\xBFQu\xE9 hace un modelo de "texto a imagen"?|Genera una imagen a partir de una descripci\xF3n|Lee en voz alta|Traduce idiomas|Escanea documentos`,
  finanzas: `1|\xBFQu\xE9 es la inflaci\xF3n?|El aumento general y sostenido de los precios|El aumento de los salarios|La baja del d\xF3lar|El pago de impuestos
2|\xBFQu\xE9 mide el PIB de un pa\xEDs?|El valor de los bienes y servicios finales que produce|El dinero guardado en bancos|La deuda con otros pa\xEDses|El oro de sus reservas
1|\xBFQu\xE9 es un dividendo?|Parte de las ganancias que una empresa reparte a sus accionistas|Un impuesto a las ventas|Una multa bancaria|Un pr\xE9stamo a corto plazo
2|\xBFEn qu\xE9 se diferencia el inter\xE9s compuesto del simple?|Genera intereses sobre los intereses anteriores|Siempre es m\xE1s bajo|Solo lo cobran los gobiernos|No cambia con el tiempo
2|\xBFC\xF3mo se llama un mercado con precios en ca\xEDda prolongada?|Mercado bajista u "oso"|Mercado alcista o "toro"|Mercado negro|Mercado plano
3|\xBFQu\xE9 flor protagoniz\xF3 una famosa burbuja especulativa en los Pa\xEDses Bajos del siglo XVII?|El tulip\xE1n|La rosa|La orqu\xEDdea|El girasol
2|\xBFQu\xE9 autor public\xF3 "La riqueza de las naciones" en 1776?|Adam Smith|Karl Marx|John Maynard Keynes|David Ricardo
2|\xBFQu\xE9 es un bono?|Un t\xEDtulo de deuda por el que prestas dinero a cambio de intereses|Una parte de la propiedad de una empresa|Un seguro de vida|Una moneda digital
1|\xBFQu\xE9 significa diversificar una inversi\xF3n?|Repartir el dinero en distintos activos para reducir riesgo|Poner todo en una sola acci\xF3n|Vender en el primer susto|Pedir prestado para invertir
2|\xBFQu\xE9 criptomoneda fue la primera?|Bitcoin|Ethereum|Litecoin|Dogecoin
3|\xBFQu\xE9 seud\xF3nimo us\xF3 quien cre\xF3 Bitcoin?|Satoshi Nakamoto|Vitalik Buterin|Hal Turing|Ross Ulbricht
2|\xBFQu\xE9 es la liquidez de un activo?|La facilidad para convertirlo en efectivo sin perder valor|Su contenido de agua|Su precio hist\xF3rico|Su nivel de deuda
3|\xBFQu\xE9 banco de inversi\xF3n quebr\xF3 en septiembre de 2008 y desat\xF3 el p\xE1nico mundial?|Lehman Brothers|Goldman Sachs|Morgan Stanley|JP Morgan
2|\xBFCu\xE1l es la moneda de Jap\xF3n?|El yen|El yuan|El won|El baht
1|\xBFQu\xE9 es un presupuesto?|Un plan de ingresos y gastos|Una deuda vencida|Una cuenta de inversi\xF3n|Una factura
3|\xBFQu\xE9 describe la curva de Laffer?|La relaci\xF3n entre tasa de impuestos y recaudaci\xF3n|La relaci\xF3n entre edad y ahorro|El precio del petr\xF3leo|El crecimiento de la poblaci\xF3n
2|\xBFQu\xE9 es el costo de oportunidad?|Lo que dejas de ganar por elegir una opci\xF3n y no otra|El precio de una oferta|La comisi\xF3n del banco|El costo de abrir un negocio
3|\xBFQu\xE9 \xEDndice burs\xE1til sigue a unas 500 grandes empresas de Estados Unidos?|S&P 500|Nikkei|DAX|FTSE 100
2|\xBFQu\xE9 hace un banco central cuando sube la tasa de inter\xE9s?|Encarece el cr\xE9dito para frenar la inflaci\xF3n|Imprime billetes nuevos|Baja los impuestos|Regala dinero a los bancos
3|\xBFQu\xE9 es vender "en corto"?|Vender un activo prestado esperando recomprarlo m\xE1s barato|Vender antes del mediod\xEDa|Vender solo unas pocas acciones|Vender sin pagar comisi\xF3n`,
  tecnologia: `1|\xBFQu\xE9 significa WWW?|World Wide Web|World Web Wire|Wide World Window|Web World Work
2|\xBFQui\xE9n invent\xF3 la World Wide Web?|Tim Berners-Lee|Bill Gates|Vint Cerf|Steve Jobs
2|\xBFQu\xE9 lenguaje de programaci\xF3n debe su nombre a un grupo de comedia brit\xE1nico?|Python|Ruby|Java|Perl
2|\xBFQu\xE9 sistema operativo inici\xF3 Linus Torvalds en 1991?|Linux|Windows|Android|Solaris
1|\xBFCu\xE1ntos bits tiene un byte?|8|4|16|10
3|\xBFA qui\xE9n se considera autora del primer programa de computadora?|Ada Lovelace|Grace Hopper|Margaret Hamilton|Hedy Lamarr
2|\xBFQu\xE9 predijo Gordon Moore en su famosa ley?|Que los transistores por chip se duplicar\xEDan cada par de a\xF1os|Que internet ser\xEDa gratis|Que los discos desaparecer\xEDan|Que las bater\xEDas durar\xEDan un mes
2|\xBFQu\xE9 tecnolog\xEDa inal\xE1mbrica lleva el nombre de un rey vikingo?|Bluetooth|Wi-Fi|NFC|Zigbee
1|\xBFQu\xE9 hace un firewall?|Filtra el tr\xE1fico de red para proteger un sistema|Enfr\xEDa el procesador|Acelera la descarga|Guarda contrase\xF1as
3|\xBFQu\xE9 actriz de Hollywood coinvent\xF3 un sistema de salto de frecuencia en los a\xF1os 40?|Hedy Lamarr|Greta Garbo|Ingrid Bergman|Rita Hayworth
2|\xBFQu\xE9 elemento qu\xEDmico es la base de la mayor\xEDa de los chips?|Silicio|Cobre|Oro|Titanio
2|\xBFQu\xE9 es un ataque de phishing?|Un enga\xF1o para robar datos haci\xE9ndose pasar por alguien confiable|Un virus que borra discos|Una falla el\xE9ctrica|Un exceso de visitas
3|\xBFC\xF3mo se llam\xF3 la red precursora de internet, creada en 1969?|ARPANET|ETHERNET|MILNET|USENET
2|\xBFQu\xE9 empresa cre\xF3 el lenguaje Swift?|Apple|Google|Microsoft|Mozilla
2|\xBFQu\xE9 significa "c\xF3digo abierto"?|Que cualquiera puede ver y modificar el c\xF3digo seg\xFAn su licencia|Que el programa no tiene contrase\xF1a|Que solo funciona en l\xEDnea|Que no tiene errores
1|\xBFQu\xE9 unidad es mayor?|Terabyte|Gigabyte|Megabyte|Kilobyte
3|\xBFQu\xE9 insecto hallado en la computadora Mark II en 1947 hizo famosa la palabra "bug"?|Una polilla|Una cucaracha|Una mosca|Una abeja
3|\xBFQu\xE9 comando de Git trae los cambios del repositorio remoto y los integra?|git pull|git push|git blame|git stash
2|\xBFQu\xE9 propone la computaci\xF3n cu\xE1ntica como unidad de informaci\xF3n?|El c\xFAbit|El pixel|El baudio|El nibble
2|\xBFQu\xE9 puerto universal, con conector reversible, se volvi\xF3 obligatorio para m\xF3viles en la Uni\xF3n Europea?|USB-C|Micro-USB|Lightning|Mini-HDMI`,
  literatura: `1|\xBFQui\xE9n escribi\xF3 "Cien a\xF1os de soledad"?|Gabriel Garc\xEDa M\xE1rquez|Mario Vargas Llosa|Julio Cort\xE1zar|Isabel Allende
1|\xBFQui\xE9n escribi\xF3 "Don Quijote de la Mancha"?|Miguel de Cervantes|Lope de Vega|Francisco de Quevedo|Garcilaso de la Vega
2|\xBFEn qu\xE9 novela de Juan Rulfo un hijo busca a su padre en Comala?|Pedro P\xE1ramo|El llano en llamas|Aura|Los de abajo
2|\xBFQu\xE9 novela dist\xF3pica de George Orwell presenta al Gran Hermano?|1984|Un mundo feliz|Fahrenheit 451|Nosotros
2|\xBFEn qu\xE9 se convierte Gregorio Samsa en "La metamorfosis"?|En un insecto monstruoso|En un lobo|En una estatua|En un cuervo
2|\xBFQui\xE9n escribi\xF3 "Frankenstein"?|Mary Shelley|Jane Austen|Bram Stoker|Emily Bront\xEB
2|\xBFQu\xE9 poeta chileno escribi\xF3 "Veinte poemas de amor y una canci\xF3n desesperada"?|Pablo Neruda|Vicente Huidobro|Nicanor Parra|Gabriela Mistral
2|\xBFQu\xE9 novela de Julio Cort\xE1zar puede leerse saltando cap\xEDtulos?|Rayuela|Bestiario|Los premios|62/Modelo para armar
2|\xBFQui\xE9n escribi\xF3 "Crimen y castigo"?|Fi\xF3dor Dostoievski|Le\xF3n Tolst\xF3i|Ant\xF3n Ch\xE9jov|Iv\xE1n Turgu\xE9nev
3|\xBFCu\xE1l es el nombre de pila de la autora de "Primero sue\xF1o", conocida como sor Juana?|Juana In\xE9s de Asbaje|Juana Manuela Gorriti|Juana de Ibarbourou|Juana de Arco
2|\xBFQu\xE9 griego se considera autor de la "Il\xEDada" y la "Odisea"?|Homero|S\xF3focles|Hes\xEDodo|Virgilio
2|\xBFCu\xE1ntos versos tiene un soneto cl\xE1sico?|14|10|12|16
1|\xBFQu\xE9 planeta visita al final El Principito, donde conoce al aviador?|La Tierra|Marte|J\xFApiter|Venus
3|\xBFQu\xE9 autora gan\xF3 el Nobel de Literatura en 1945, la primera de Am\xE9rica Latina?|Gabriela Mistral|Octavio Paz|Clarice Lispector|Rosario Castellanos
2|\xBFQu\xE9 detective vive en el 221B de Baker Street?|Sherlock Holmes|H\xE9rcules Poirot|Auguste Dupin|Philip Marlowe
3|\xBFQu\xE9 cuento de Augusto Monterroso empieza "Cuando despert\xF3\u2026"?|El dinosaurio|El eclipse|La oveja negra|M\xEDster Taylor
2|\xBFQu\xE9 obra de Shakespeare transcurre en Elsinor, Dinamarca?|Hamlet|Macbeth|Otelo|El rey Lear
3|\xBFQui\xE9n escribi\xF3 "El Aleph" y "Ficciones"?|Jorge Luis Borges|Adolfo Bioy Casares|Ernesto Sabato|Roberto Arlt
2|\xBFQu\xE9 ballena obsesiona al capit\xE1n Ahab?|Moby Dick|Leviat\xE1n|Willy|Orca
3|\xBFQu\xE9 escritora public\xF3 "Una habitaci\xF3n propia" en 1929?|Virginia Woolf|Simone de Beauvoir|Sylvia Plath|Doris Lessing`,
  historia: `1|\xBFEn qu\xE9 a\xF1o lleg\xF3 Crist\xF3bal Col\xF3n a Am\xE9rica?|1492|1521|1453|1510
1|\xBFQu\xE9 muro cay\xF3 en 1989?|El de Berl\xEDn|El de Adriano|La Gran Muralla|El de los Lamentos
2|\xBFQu\xE9 ciudad fue capital del Imperio mexica?|Tenochtitlan|Teotihuacan|Chich\xE9n Itz\xE1|Tula
2|\xBFQu\xE9 civilizaci\xF3n construy\xF3 Machu Picchu?|Inca|Maya|Azteca|Olmeca
2|\xBFCon qu\xE9 documento empez\xF3 a limitarse el poder del rey de Inglaterra en 1215?|La Carta Magna|La Bula de Oro|El Tratado de Tordesillas|El C\xF3digo Napole\xF3nico
2|\xBFQu\xE9 faraona gobern\xF3 Egipto y fue pareja de Marco Antonio?|Cleopatra|Nefertiti|Hatshepsut|Isis
2|\xBFQu\xE9 enfermedad arras\xF3 Europa entre 1347 y 1351?|La peste negra|El c\xF3lera|La viruela|La gripe espa\xF1ola
2|\xBFQu\xE9 pa\xEDs fue el primero en otorgar el voto a las mujeres a nivel nacional, en 1893?|Nueva Zelanda|Reino Unido|Estados Unidos|Finlandia
3|\xBFQu\xE9 emperador romano legaliz\xF3 el cristianismo con el Edicto de Mil\xE1n?|Constantino|Ner\xF3n|Augusto|Trajano
1|\xBFQu\xE9 pa\xEDs lanz\xF3 el Sputnik, primer sat\xE9lite artificial?|La Uni\xF3n Sovi\xE9tica|Estados Unidos|China|Francia
2|\xBFQui\xE9n lider\xF3 la independencia de la India con resistencia no violenta?|Mahatma Gandhi|Jawaharlal Nehru|Indira Gandhi|Subhas Chandra Bose
2|\xBFQu\xE9 batalla de 1815 marc\xF3 la derrota definitiva de Napole\xF3n?|Waterloo|Austerlitz|Trafalgar|Leipzig
3|\xBFQu\xE9 imperio gobern\xF3 Solim\xE1n el Magn\xEDfico?|El otomano|El persa|El mogol|El bizantino
2|\xBFQu\xE9 invento de Gutenberg cambi\xF3 la difusi\xF3n del conocimiento en el siglo XV?|La imprenta de tipos m\xF3viles|El telescopio|La br\xFAjula|El papel
2|\xBFQui\xE9n fue la primera persona en pisar la Luna?|Neil Armstrong|Buzz Aldrin|Yuri Gagarin|Michael Collins
3|\xBFQu\xE9 revoluci\xF3n derroc\xF3 al zar Nicol\xE1s II?|La Revoluci\xF3n rusa de 1917|La Revoluci\xF3n francesa|La Revoluci\xF3n de Octubre de 1905|La Primavera de Praga
2|\xBFQu\xE9 presidente sudafricano pas\xF3 27 a\xF1os en prisi\xF3n?|Nelson Mandela|Desmond Tutu|Thabo Mbeki|Jacob Zuma
3|\xBFQu\xE9 tratado reparti\xF3 en 1494 el mundo por descubrir entre Espa\xF1a y Portugal?|Tordesillas|Utrecht|Versalles|Westfalia
2|\xBFEn qu\xE9 a\xF1o inici\xF3 la Revoluci\xF3n mexicana?|1910|1810|1917|1921
3|\xBFQu\xE9 ruta comercial un\xEDa China con el Mediterr\xE1neo?|La Ruta de la Seda|La V\xEDa Apia|La Ruta del Incienso|El Camino Real`,
  geografia: `1|\xBFCu\xE1l es el pa\xEDs m\xE1s grande del mundo por superficie?|Rusia|Canad\xE1|China|Estados Unidos
1|\xBFCu\xE1l es la capital de Australia?|Canberra|S\xEDdney|Melbourne|Perth
2|\xBFQu\xE9 desierto es el m\xE1s seco del mundo sin contar los polos?|Atacama|Sahara|Gobi|Kalahari
2|\xBFQu\xE9 pa\xEDs tiene m\xE1s husos horarios contando sus territorios?|Francia|Rusia|Estados Unidos|China
2|\xBFQu\xE9 r\xEDo atraviesa m\xE1s pa\xEDses?|El Danubio|El Nilo|El Amazonas|El Rin
2|\xBFEn qu\xE9 pa\xEDs est\xE1 el monte Kilimanjaro?|Tanzania|Kenia|Etiop\xEDa|Uganda
1|\xBFQu\xE9 oc\xE9ano es el m\xE1s grande?|Pac\xEDfico|Atl\xE1ntico|\xCDndico|\xC1rtico
2|\xBFCu\xE1l es la capital de Canad\xE1?|Ottawa|Toronto|Montreal|Vancouver
3|\xBFCu\xE1l es el pa\xEDs m\xE1s peque\xF1o de \xC1frica continental?|Gambia|Togo|Lesoto|Guinea-Bis\xE1u
2|\xBFQu\xE9 estrecho separa Espa\xF1a de Marruecos?|Gibraltar|B\xF3sforo|Magallanes|Ormuz
2|\xBFQu\xE9 ciudad est\xE1 en dos continentes?|Estambul|El Cairo|Atenas|Mosc\xFA
3|\xBFQu\xE9 lago es el m\xE1s profundo del mundo?|Baikal|Tanganica|Superior|Titicaca
2|\xBFCu\xE1ntos pa\xEDses de Am\xE9rica del Sur no tienen salida al mar?|2|1|3|4
3|\xBFCu\xE1l es la capital de Kazajist\xE1n?|Astan\xE1|Almaty|Taskent|Biskek
2|\xBFQu\xE9 pa\xEDs tiene forma de bota?|Italia|Grecia|Croacia|Portugal
2|\xBFA qu\xE9 pa\xEDs pertenece Groenlandia como territorio aut\xF3nomo?|Dinamarca|Noruega|Islandia|Canad\xE1
3|\xBFQu\xE9 pa\xEDs est\xE1 completamente rodeado por Sud\xE1frica?|Lesoto|Esuatini|Botsuana|Namibia
2|\xBFEn qu\xE9 pa\xEDs se encuentra Angkor Wat?|Camboya|Tailandia|Vietnam|Laos
2|\xBFCu\xE1l es la capital de Turqu\xEDa?|Ankara|Estambul|Esmirna|Antalya
3|\xBFQu\xE9 fosa oce\xE1nica alcanza el punto m\xE1s profundo del planeta?|La de las Marianas|La de Puerto Rico|La de Tonga|La de Java`,
  ciencia: `1|\xBFCu\xE1l es el s\xEDmbolo qu\xEDmico del oro?|Au|Ag|Or|Go
1|\xBFQu\xE9 planeta es el m\xE1s grande del sistema solar?|J\xFApiter|Saturno|Neptuno|Urano
2|\xBFQu\xE9 part\xEDcula tiene carga negativa?|El electr\xF3n|El prot\xF3n|El neutr\xF3n|El fot\xF3n
2|\xBFA qu\xE9 velocidad aproximada viaja la luz en el vac\xEDo?|300,000 km por segundo|30,000 km por segundo|3 millones de km por segundo|1,000 km por segundo
2|\xBFQu\xE9 cient\xEDfica gan\xF3 el Nobel en dos ciencias distintas?|Marie Curie|Rosalind Franklin|Lise Meitner|Ada Yonath
2|\xBFQu\xE9 gas es el m\xE1s abundante en la atm\xF3sfera terrestre?|Nitr\xF3geno|Ox\xEDgeno|Di\xF3xido de carbono|Arg\xF3n
2|\xBFQu\xE9 org\xE1nulo produce la mayor parte de la energ\xEDa de la c\xE9lula?|La mitocondria|El ribosoma|El n\xFAcleo|El lisosoma
2|\xBFQui\xE9n propuso la teor\xEDa de la relatividad general?|Albert Einstein|Isaac Newton|Niels Bohr|Max Planck
3|\xBFQu\xE9 mide la escala de Mohs?|La dureza de los minerales|La fuerza de un sismo|La acidez|La temperatura
1|\xBFA cu\xE1ntos grados Celsius hierve el agua al nivel del mar?|100|90|120|212
2|\xBFQu\xE9 estudia la entomolog\xEDa?|Los insectos|El origen de las palabras|Los hongos|Las rocas
3|\xBFQu\xE9 cient\xEDfico orden\xF3 la tabla peri\xF3dica en 1869?|Dmitri Mendel\xE9yev|Antoine Lavoisier|John Dalton|Robert Boyle
2|\xBFQu\xE9 fuerza mantiene a los planetas en \xF3rbita?|La gravedad|El magnetismo|La fricci\xF3n|La fuerza nuclear fuerte
3|\xBFQu\xE9 n\xFAmero es la constante de Euler, aproximadamente?|2.718|3.141|1.618|1.414
2|\xBFQu\xE9 \xE1ngulo suman los interiores de un tri\xE1ngulo plano?|180\xB0|360\xB0|90\xB0|270\xB0
2|\xBFQu\xE9 c\xE9lula transporta el ox\xEDgeno en la sangre?|El gl\xF3bulo rojo|El gl\xF3bulo blanco|La plaqueta|La neurona
3|\xBFC\xF3mo se llama el paso directo de s\xF3lido a gas?|Sublimaci\xF3n|Condensaci\xF3n|Fusi\xF3n|Evaporaci\xF3n
2|\xBFQu\xE9 tipo de animal era el primer ser vivo enviado a orbitar la Tierra, Laika?|Una perra|Una chimpanc\xE9|Una gata|Una ratona
3|\xBFQu\xE9 galaxia chocar\xE1 con la V\xEDa L\xE1ctea dentro de miles de millones de a\xF1os, seg\xFAn varios modelos?|Andr\xF3meda|El Sombrero|Tri\xE1ngulo|La Rueda de Carro
2|\xBFCu\xE1l es el \xFAnico n\xFAmero primo par?|2|0|4|1`,
  naturaleza: `1|\xBFCu\xE1l es el animal m\xE1s grande que ha existido, seg\xFAn se sabe?|La ballena azul|El argentinosaurio|El elefante africano|El megalod\xF3n
1|\xBFQu\xE9 animal terrestre es el m\xE1s r\xE1pido?|El guepardo|El le\xF3n|El ant\xEDlope|El galgo
2|\xBFCu\xE1ntos corazones tiene un pulpo?|3|1|2|8
2|\xBFQu\xE9 mam\xEDfero pone huevos?|El ornitorrinco|El murci\xE9lago|El koala|El manat\xED
2|\xBFQu\xE9 insecto poliniza y produce miel?|La abeja|La avispa|La mariposa|El abejorro
2|\xBFC\xF3mo se llama el proceso con que las plantas convierten luz en alimento?|Fotos\xEDntesis|Respiraci\xF3n|\xD3smosis|Germinaci\xF3n
3|\xBFQu\xE9 animal puede sobrevivir al vac\xEDo del espacio?|El tard\xEDgrado|La cucaracha|El escorpi\xF3n|La medusa
2|\xBFQu\xE9 ajolote end\xE9mico de M\xE9xico puede regenerar sus extremidades?|El de Xochimilco|El de Yucat\xE1n|El de Sonora|El de Tijuana
2|\xBFQu\xE9 ave no vuela y vive en la Ant\xE1rtida?|El ping\xFCino|El kiwi|El avestruz|El em\xFA
3|\xBFQu\xE9 \xE1rbol tiene los ejemplares vivos m\xE1s altos del mundo?|La secuoya roja|El baobab|El eucalipto|El ahuehuete
1|\xBFQu\xE9 comen los koalas casi exclusivamente?|Hojas de eucalipto|Bamb\xFA|Insectos|Frutas
2|\xBFC\xF3mo se llama un grupo de lobos?|Manada|Enjambre|Cardumen|Piara
3|\xBFQu\xE9 porcentaje aproximado del ADN compartimos con el chimpanc\xE9?|98%|75%|50%|85%
2|\xBFQu\xE9 tibur\xF3n es el pez m\xE1s grande del mundo?|El tibur\xF3n ballena|El tibur\xF3n blanco|El tibur\xF3n martillo|El tibur\xF3n tigre
2|\xBFQu\xE9 animal duerme de pie y tiene el cuello m\xE1s largo?|La jirafa|El caballo|El flamenco|El camello
3|\xBFC\xF3mo se llama la relaci\xF3n en la que dos especies se benefician?|Mutualismo|Parasitismo|Depredaci\xF3n|Competencia
2|\xBFQu\xE9 parte del cactus son las espinas, en realidad?|Hojas modificadas|Ra\xEDces|Flores secas|Ramas
2|\xBFQu\xE9 mariposa migra de Canad\xE1 a los bosques de M\xE9xico?|La monarca|La morfo azul|La blanca de la col|La cola de golondrina
3|\xBFQu\xE9 serpiente es la m\xE1s larga del mundo?|La pit\xF3n reticulada|La anaconda verde|La cobra real|La mamba negra
2|\xBFDe qu\xE9 est\xE1 hecho el cuerno del rinoceronte?|Queratina|Hueso|Marfil|Cart\xEDlago`,
  arte: `1|\xBFQui\xE9n pint\xF3 la Mona Lisa?|Leonardo da Vinci|Miguel \xC1ngel|Rafael|Sandro Botticelli
1|\xBFQui\xE9n pint\xF3 "La noche estrellada"?|Vincent van Gogh|Claude Monet|Paul Gauguin|Paul C\xE9zanne
2|\xBFQu\xE9 muralista mexicano fue esposo de Frida Kahlo?|Diego Rivera|Jos\xE9 Clemente Orozco|David Alfaro Siqueiros|Rufino Tamayo
2|\xBFQu\xE9 obra pint\xF3 Picasso tras el bombardeo de un pueblo vasco?|Guernica|Las se\xF1oritas de Avignon|El viejo guitarrista|La paloma
2|\xBFQu\xE9 arquitecto dise\xF1\xF3 la Sagrada Familia?|Antoni Gaud\xED|Santiago Calatrava|Le Corbusier|Oscar Niemeyer
2|\xBFA qu\xE9 movimiento perteneci\xF3 Salvador Dal\xED?|Surrealismo|Cubismo|Impresionismo|Barroco
3|\xBFQui\xE9n esculpi\xF3 "El pensador"?|Auguste Rodin|Donatello|Constantin Brancusi|Gian Lorenzo Bernini
2|\xBFEn qu\xE9 museo est\xE1 la Venus de Milo?|El Louvre|El Prado|El Museo Brit\xE1nico|Los Uffizi
2|\xBFQui\xE9n pint\xF3 "Las meninas"?|Diego Vel\xE1zquez|Francisco de Goya|El Greco|Bartolom\xE9 Murillo
2|\xBFQu\xE9 t\xE9cnica pinta sobre yeso h\xFAmedo?|Fresco|\xD3leo|Acuarela|Grabado
3|\xBFQu\xE9 artista japon\xE9s cre\xF3 "La gran ola de Kanagawa"?|Hokusai|Hiroshige|Yayoi Kusama|Utamaro
3|\xBFQu\xE9 arquitecta dise\xF1\xF3 el Centro Heydar Aliyev en Bak\xFA?|Zaha Hadid|Kazuyo Sejima|Lina Bo Bardi|Jeanne Gang
2|\xBFQu\xE9 estilo asociamos con latas de sopa y Andy Warhol?|Pop art|Minimalismo|Dada\xEDsmo|Art d\xE9co
2|\xBFQu\xE9 pintor es famoso por sus nen\xFAfares?|Claude Monet|\xC9douard Manet|Edgar Degas|Camille Pissarro
3|\xBFQui\xE9n pint\xF3 "La joven de la perla"?|Johannes Vermeer|Rembrandt|Frans Hals|Jan van Eyck
2|\xBFQu\xE9 tres colores son los primarios de la luz?|Rojo, verde y azul|Rojo, amarillo y azul|Cian, magenta y amarillo|Blanco, negro y gris
3|\xBFQu\xE9 arquitecto mexicano gan\xF3 el premio Pritzker en 1980?|Luis Barrag\xE1n|Ricardo Legorreta|Mario Pani|Teodoro Gonz\xE1lez de Le\xF3n
2|\xBFQu\xE9 estatua mide m\xE1s de 5 metros y Miguel \xC1ngel tall\xF3 de un solo bloque?|El David|La Piedad|El Mois\xE9s|El Disc\xF3bolo
3|\xBFQu\xE9 corriente fund\xF3 Kandinski, entre otros, sin representar objetos reconocibles?|Arte abstracto|Realismo|Rococ\xF3|Prerrafaelismo
2|\xBFQu\xE9 catedral de Par\xEDs se incendi\xF3 en abril de 2019?|Notre Dame|Sacr\xE9 C\u0153ur|Saint-Denis|La Sainte-Chapelle`,
  mitologia: `1|\xBFQui\xE9n es el rey de los dioses griegos?|Zeus|Poseid\xF3n|Hades|Apolo
1|\xBFQu\xE9 dios n\xF3rdico empu\xF1a el martillo Mj\xF6lnir?|Thor|Od\xEDn|Loki|Balder
2|\xBFQu\xE9 criatura viv\xEDa en el laberinto de Creta?|El Minotauro|La Hidra|El C\xEDclope|La Quimera
2|\xBFQui\xE9n convert\xEDa en piedra a quien la mirara?|Medusa|Circe|Medea|Casandra
2|\xBFQu\xE9 dios mexica es la "serpiente emplumada"?|Quetzalc\xF3atl|Tl\xE1loc|Huitzilopochtli|Tezcatlipoca
2|\xBFQu\xE9 dios egipcio tiene cabeza de chacal?|Anubis|Horus|Ra|Thot
2|\xBFQui\xE9n rob\xF3 el fuego a los dioses para d\xE1rselo a la humanidad?|Prometeo|S\xEDsifo|\xCDcaro|Atlas
3|\xBFC\xF3mo se llama el fin del mundo en la mitolog\xEDa n\xF3rdica?|Ragnar\xF6k|Valhalla|Yggdrasil|Bifr\xF6st
2|\xBFQu\xE9 h\xE9roe griego solo era vulnerable en el tal\xF3n?|Aquiles|H\xE9ctor|Perseo|Teseo
2|\xBFQui\xE9n se enamor\xF3 de su propio reflejo?|Narciso|Orfeo|Adonis|Jacinto
3|\xBFC\xF3mo se llama el libro sagrado de los mayas quich\xE9s?|Popol Vuh|Chilam Balam|Rabinal Ach\xED|C\xF3dice Dresde
3|\xBFQu\xE9 dios hind\xFA tiene cabeza de elefante?|Ganesha|Shiva|Vishnu|Hanuman
2|\xBFQui\xE9n es el equivalente romano de Afrodita?|Venus|Juno|Minerva|Diana
3|\xBFQu\xE9 castigo recibi\xF3 S\xEDsifo?|Empujar una roca cuesta arriba para siempre|Sostener el cielo|Tener hambre eterna|Ser devorado por un \xE1guila
2|\xBFQu\xE9 dios mexica reina sobre la lluvia?|Tl\xE1loc|Xipe T\xF3tec|Mictlantecuhtli|Tonatiuh
2|\xBFQu\xE9 guardi\xE1n de tres cabezas cuida el inframundo griego?|Cerbero|Fenrir|Caronte|Tif\xF3n
3|\xBFC\xF3mo se llama el inframundo mexica?|Mictl\xE1n|Xibalb\xE1|Aztl\xE1n|Tamoanchan
3|\xBFQu\xE9 rey de Uruk protagoniza una de las epopeyas m\xE1s antiguas?|Gilgamesh|Hammurabi|Sarg\xF3n|Nabucodonosor
2|\xBFQui\xE9n vol\xF3 demasiado cerca del Sol?|\xCDcaro|Faet\xF3n|Belerofonte|D\xE9dalo
3|\xBFQu\xE9 diosa japonesa representa al Sol?|Amaterasu|Izanami|Inari|Tsukuyomi`,
  sociedad: `2|\xBFQu\xE9 fil\xF3sofo dijo "Pienso, luego existo"?|Ren\xE9 Descartes|Immanuel Kant|Plat\xF3n|David Hume
2|\xBFQu\xE9 fil\xF3sofo griego muri\xF3 bebiendo cicuta?|S\xF3crates|Arist\xF3teles|Di\xF3genes|Epicuro
2|\xBFCu\xE1ntos pa\xEDses tiene como miembros la ONU?|193|150|206|180
2|\xBFQu\xE9 documento de 1948 proclama los derechos de todas las personas?|La Declaraci\xF3n Universal de los Derechos Humanos|La Carta de Atenas|El Pacto de Varsovia|La Convenci\xF3n de Ginebra
2|\xBFQu\xE9 idioma tiene m\xE1s hablantes nativos en el mundo?|Chino mandar\xEDn|Ingl\xE9s|Espa\xF1ol|Hindi
2|\xBFQui\xE9n propuso la jerarqu\xEDa de necesidades en forma de pir\xE1mide?|Abraham Maslow|Sigmund Freud|Carl Jung|Jean Piaget
3|\xBFQu\xE9 experimento de 1961 estudi\xF3 la obediencia a la autoridad con supuestas descargas?|El de Milgram|El de P\xE1vlov|El de Asch|El del malvavisco
2|\xBFQui\xE9n es considerado el padre del psicoan\xE1lisis?|Sigmund Freud|Carl Rogers|B. F. Skinner|Wilhelm Wundt
3|\xBFQu\xE9 fil\xF3sofa estudi\xF3 la "banalidad del mal"?|Hannah Arendt|Simone Weil|Judith Butler|Martha Nussbaum
2|\xBFEn qu\xE9 ciudad est\xE1 la sede principal de la ONU?|Nueva York|Ginebra|Viena|Par\xEDs
3|\xBFQu\xE9 lengua artificial cre\xF3 L. L. Zamenhof en 1887?|Esperanto|Interlingua|Klingon|Volap\xFCk
2|\xBFQu\xE9 poder hace las leyes en una democracia con divisi\xF3n de poderes?|El legislativo|El ejecutivo|El judicial|El electoral
2|\xBFQu\xE9 religi\xF3n tiene como libro sagrado el Cor\xE1n?|El islam|El juda\xEDsmo|El hinduismo|El budismo
3|\xBFQui\xE9n escribi\xF3 "El segundo sexo"?|Simone de Beauvoir|Betty Friedan|Mary Wollstonecraft|Virginia Woolf
2|\xBFQu\xE9 fil\xF3sofo escribi\xF3 "As\xED habl\xF3 Zaratustra"?|Friedrich Nietzsche|Arthur Schopenhauer|Karl Marx|Georg Hegel
2|\xBFCu\xE1l es la lengua ind\xEDgena m\xE1s hablada de M\xE9xico?|N\xE1huatl|Maya|Zapoteco|Mixteco
3|\xBFQu\xE9 sesgo nos lleva a buscar informaci\xF3n que apoye lo que ya creemos?|De confirmaci\xF3n|De anclaje|Del superviviente|De retrospectiva
3|\xBFQu\xE9 pensador escribi\xF3 "El contrato social"?|Jean-Jacques Rousseau|Voltaire|John Locke|Montesquieu
1|\xBFCu\xE1ntos d\xEDas tiene un a\xF1o bisiesto?|366|365|364|367
3|\xBFQu\xE9 efecto hace que quien menos sabe sobreestime lo que sabe?|Dunning-Kruger|Placebo|Halo|Mariposa`,
  gastronomia: `1|\xBFDe qu\xE9 est\xE1 hecha la tortilla mexicana tradicional?|Ma\xEDz nixtamalizado|Arroz|Avena|Papa
1|\xBFDe qu\xE9 pa\xEDs es originario el sushi?|Jap\xF3n|China|Corea|Tailandia
2|\xBFCu\xE1l es el ingrediente principal del hummus?|Garbanzo|Lenteja|Haba|Berenjena
2|\xBFQu\xE9 especia, obtenida de una flor, es la m\xE1s cara del mundo por peso?|Azafr\xE1n|Vainilla|Cardamomo|Canela
2|\xBFDe qu\xE9 planta se obtiene el tequila?|Agave azul|Maguey espad\xEDn|Ca\xF1a de az\xFAcar|Nopal
2|\xBFQu\xE9 fruto seco lleva el mazap\xE1n cl\xE1sico europeo?|Almendra|Nuez|Avellana|Pistache
2|\xBFQu\xE9 pa\xEDs consume m\xE1s caf\xE9 por persona, entre estos?|Finlandia|Italia|Colombia|Brasil
2|\xBFQu\xE9 levadura o fermento natural se usa en el pan de masa madre?|Levaduras silvestres y bacterias l\xE1cticas|Bicarbonato|Polvo para hornear|Vinagre
3|\xBFQu\xE9 unidad mide el picor de los chiles?|Scoville|Brix|Richter|Baum\xE9
2|\xBFQu\xE9 queso italiano se usa en la pizza margarita?|Mozzarella|Gorgonzola|Pecorino|Provolone
3|\xBFQu\xE9 quinto sabor describi\xF3 el japon\xE9s Kikunae Ikeda?|Umami|Astringente|Met\xE1lico|Graso
2|\xBFDe d\xF3nde es originario el ceviche m\xE1s famoso, plato nacional?|Per\xFA|Argentina|Cuba|Portugal
1|\xBFCu\xE1l es la base del guacamole?|Aguacate|Tomate verde|Pepino|Calabaza
2|\xBFQu\xE9 bebida se obtiene de fermentar uvas?|Vino|Cerveza|Sidra|Sake
3|\xBFQu\xE9 significa "al dente"?|Firme al morder|Muy caliente|Con mucho queso|Cocido al vapor
2|\xBFDe qu\xE9 pa\xEDs son t\xEDpicos los pierogi?|Polonia|Suecia|Hungr\xEDa|Grecia
2|\xBFQu\xE9 ingrediente da color verde al pesto?|Albahaca|Perejil|Espinaca|Cilantro
3|\xBFQu\xE9 reacci\xF3n qu\xEDmica dora la carne y el pan?|La reacci\xF3n de Maillard|La saponificaci\xF3n|La \xF3smosis|La fermentaci\xF3n
2|\xBFQu\xE9 grano es la base del risotto?|Arroz|Cebada|Trigo|Quinoa
3|\xBFDe qu\xE9 civilizaci\xF3n viene la palabra "chocolate", seg\xFAn el origen m\xE1s aceptado?|Mexica (n\xE1huatl)|Griega|\xC1rabe|Inca`,
  deportes: `1|\xBFCu\xE1ntos jugadores por equipo hay en la cancha en un partido de f\xFAtbol?|11|10|9|12
1|\xBFCada cu\xE1ntos a\xF1os se celebran los Juegos Ol\xEDmpicos de verano?|4|2|5|3
2|\xBFQu\xE9 pa\xEDs ha ganado m\xE1s Copas del Mundo de f\xFAtbol masculino?|Brasil|Alemania|Italia|Argentina
2|\xBFCu\xE1ntos puntos vale un triple en baloncesto?|3|2|1|4
2|\xBFEn qu\xE9 deporte se usa el t\xE9rmino "love" para cero?|Tenis|Golf|Cr\xEDquet|B\xE1dminton
2|\xBFQu\xE9 distancia tiene un marat\xF3n?|42.195 km|40 km|45.5 km|38.7 km
2|\xBFQu\xE9 velocista jamaicano tiene el r\xE9cord mundial de 100 metros?|Usain Bolt|Yohan Blake|Asafa Powell|Carl Lewis
2|\xBFQu\xE9 torneo de tenis se juega sobre c\xE9sped?|Wimbledon|Roland Garros|Abierto de Australia|Abierto de Estados Unidos
3|\xBFQu\xE9 ciudad fue sede de los primeros Juegos Ol\xEDmpicos modernos en 1896?|Atenas|Par\xEDs|Londres|Olimpia
2|\xBFQu\xE9 gimnasta rumana logr\xF3 el primer 10 perfecto ol\xEDmpico?|Nadia Comaneci|Simone Biles|Olga Korbut|Larisa Latynina
2|\xBFEn qu\xE9 deporte se compite por el maillot amarillo?|Ciclismo|Atletismo|Remo|Esqu\xED
2|\xBFCu\xE1ntos hoyos tiene un campo de golf reglamentario?|18|9|16|21
3|\xBFQu\xE9 arte marcial brasile\xF1a combina danza y lucha?|Capoeira|Jiu-jitsu|Vale tudo|Luta livre
2|\xBFDe qu\xE9 color es el cintur\xF3n m\xE1s alto en karate para la mayor\xEDa de practicantes?|Negro|Rojo y blanco|Caf\xE9|Azul
2|\xBFCu\xE1ntos sets debe ganar un hombre en la final de Wimbledon?|3|2|4|5
3|\xBFQu\xE9 pieza de ajedrez es la \xFAnica que puede saltar sobre otras?|El caballo|La torre|El alfil|La dama
2|\xBFQu\xE9 pa\xEDs invent\xF3 el judo?|Jap\xF3n|Corea|China|Brasil
3|\xBFQu\xE9 piloto gan\xF3 siete campeonatos de F\xF3rmula 1 antes que Lewis Hamilton?|Michael Schumacher|Ayrton Senna|Alain Prost|Juan Manuel Fangio
1|\xBFCon qu\xE9 se golpea la pelota en el b\xE9isbol?|Un bate|Una raqueta|Un palo de hockey|Un taco
3|\xBFCu\xE1ntos aros tiene el s\xEDmbolo ol\xEDmpico?|5|4|6|7`,
  cultura_pop: `1|\xBFQu\xE9 instrumento tiene normalmente 88 teclas?|El piano|El acorde\xF3n|El \xF3rgano de tubos|El clavec\xEDn
2|\xBFQu\xE9 grupo brit\xE1nico grab\xF3 "Bohemian Rhapsody"?|Queen|The Beatles|Pink Floyd|The Rolling Stones
2|\xBFQui\xE9n dirigi\xF3 "El laberinto del fauno"?|Guillermo del Toro|Alfonso Cuar\xF3n|Alejandro G. I\xF1\xE1rritu|Pedro Almod\xF3var
2|\xBFQu\xE9 compositor sigui\xF3 creando casi completamente sordo?|Ludwig van Beethoven|Wolfgang Amadeus Mozart|Johann Sebastian Bach|Fr\xE9d\xE9ric Chopin
1|\xBFQu\xE9 estudio cre\xF3 "Toy Story"?|Pixar|DreamWorks|Studio Ghibli|Illumination
2|\xBFQu\xE9 videojuego de bloques cre\xF3 Aleks\xE9i P\xE1zhitnov en 1984?|Tetris|Minecraft|Arkanoid|Columns
2|\xBFCu\xE1ntas cuerdas tiene un viol\xEDn?|4|6|5|8
2|\xBFQu\xE9 pel\xEDcula de animaci\xF3n japonesa gan\xF3 el \xD3scar en 2003?|El viaje de Chihiro|Akira|Mi vecino Totoro|Your Name
2|\xBFQu\xE9 videojuego es el m\xE1s vendido de la historia?|Minecraft|Tetris para Game Boy|Wii Sports|GTA V
3|\xBFQu\xE9 compositor escribi\xF3 "Las cuatro estaciones"?|Antonio Vivaldi|Giuseppe Verdi|Gioachino Rossini|Niccol\xF2 Paganini
2|\xBFDe qu\xE9 pa\xEDs es el g\xE9nero musical K-pop?|Corea del Sur|Jap\xF3n|China|Tailandia
2|\xBFQu\xE9 fontanero es la mascota de Nintendo?|Mario|Luigi|Sonic|Link
3|\xBFQu\xE9 pel\xEDcula gan\xF3 el \xD3scar a mejor pel\xEDcula siendo la primera de habla no inglesa?|Par\xE1sitos|Roma|Am\xE9lie|El tigre y el drag\xF3n
2|\xBFQu\xE9 serie transcurre en el pueblo ficticio de Hawkins?|Stranger Things|Dark|Twin Peaks|Riverdale
2|\xBFQu\xE9 cantante es conocido como "el Divo de Ju\xE1rez"?|Juan Gabriel|Jos\xE9 Jos\xE9|Vicente Fern\xE1ndez|Luis Miguel
3|\xBFQu\xE9 hermanos hicieron en 1895 una de las primeras proyecciones de cine?|Los Lumi\xE8re|Los Wright|Los Grimm|Los Warner
2|\xBFQu\xE9 estilo de baile naci\xF3 en los arrabales del R\xEDo de la Plata?|Tango|Salsa|Cumbia|Flamenco
2|\xBFQui\xE9n es el creador de "La guerra de las galaxias"?|George Lucas|Steven Spielberg|James Cameron|Ridley Scott
3|\xBFQu\xE9 \xF3pera de Bizet transcurre en Sevilla?|Carmen|Aida|Tosca|La traviata
1|\xBFCu\xE1ntas l\xEDneas tiene un pentagrama?|5|4|6|7`
};
var PREGUNTAS = Object.keys(T).flatMap((cat) => T[cat].split("\n").map((l, i) => {
  const [d, q, ok, ...no] = l.split("|");
  return { id: cat + i, cat, dif: +d, q, ok, no };
}));

// shared/categorias.ts
var CATEGORIAS = {
  ia: ["Inteligencia artificial", "#22d3ee"],
  finanzas: ["Finanzas y econom\xEDa", "#34d17b"],
  tecnologia: ["Tecnolog\xEDa", "#5b8cff"],
  literatura: ["Literatura y libros", "#f29a4a"],
  historia: ["Historia", "#d9a441"],
  geografia: ["Geograf\xEDa", "#3fbf8f"],
  ciencia: ["Ciencia", "#a78bfa"],
  naturaleza: ["Naturaleza", "#7fc241"],
  arte: ["Arte y arquitectura", "#ff6fae"],
  mitologia: ["Mitolog\xEDa", "#c084fc"],
  sociedad: ["Filosof\xEDa y sociedad", "#94a3ff"],
  gastronomia: ["Gastronom\xEDa", "#ff8155"],
  deportes: ["Deportes", "#ffcf3f"],
  cultura_pop: ["M\xFAsica, cine y juegos", "#ff5b74"]
};

// server/games/cultura.ts
var Q = new Map(PREGUNTAS.map((p) => [p.id, p]));
var DUR = 14e3;
var abre2 = (c, now) => {
  const s = c.s, p = Q.get(s.qs[s.n]);
  s.fase = "previa";
  s.hasta = now + 2200;
  s.orden = baraja([p.ok, ...p.no]);
  s.resp = {};
  s.doble = [];
  s.botT = {};
  s.sum = {};
  for (const j of c.jug) if (j.bot) s.botT[j.pid] = now + 2200 + 2500 + Math.random() * 9e3 / (1 + j.bot * 0.3);
  c.todos({ k: "estado", ...pub(c, now) });
};
var pub = (c, now) => {
  const s = c.s, p = Q.get(s.qs[s.n]);
  return { n: s.n, de: s.qs.length, fase: s.fase, falta: s.hasta - now, dur: s.dur, cat: p.cat, dif: p.dif, q: p.q, op: s.fase === "previa" ? null : s.orden, pts: s.pts, racha: s.racha, ya: Object.keys(s.resp), ...s.fase === "revela" || s.fase === "fin" ? { ok: s.orden.indexOf(p.ok), resp: s.resp, sum: s.sum } : {} };
};
var cierra = (c, now) => {
  const s = c.s, p = Q.get(s.qs[s.n]), ok = s.orden.indexOf(p.ok);
  for (const j of c.jug) {
    const r = s.resp[j.pid];
    if (r && r.r === ok) {
      s.racha[j.pid] = (s.racha[j.pid] ?? 0) + 1;
      s.bien[j.pid] = (s.bien[j.pid] ?? 0) + 1;
      const g2 = Math.round((400 + 100 * p.dif + 500 * (1 - r.t / s.dur) + Math.min(5, s.racha[j.pid] - 1) * 60) * (s.doble.includes(j.pid) ? 2 : 1));
      s.sum[j.pid] = g2;
      s.pts[j.pid] += g2;
    } else {
      s.racha[j.pid] = 0;
      s.sum[j.pid] = 0;
    }
  }
  s.fase = "revela";
  s.hasta = now + 5200;
  c.todos({ k: "estado", ...pub(c, now) });
};
var cultura = {
  crear(jug, op, now) {
    const todas = Object.keys(CATEGORIAS), ask = (Array.isArray(op.cats) ? op.cats : []).filter((x) => todas.includes(x));
    const cats = ask.length ? ask : todas, n2 = [7, 10, 15].includes(+op.n) ? +op.n : 10, qs = [];
    let cola = [];
    while (qs.length < n2) {
      if (!cola.length) cola = baraja([...cats]);
      const cat = cola.pop(), l = PREGUNTAS.filter((p) => p.cat === cat && !qs.includes(p.id));
      if (l.length) qs.push(azar(l).id);
    }
    const cero = () => Object.fromEntries(jug.map((j) => [j.pid, 0]));
    return { qs, n: -1, fase: "previa", hasta: now + 3200, dur: DUR, orden: [], pts: cero(), racha: cero(), bien: cero(), resp: {}, com: Object.fromEntries(jug.map((j) => [j.pid, { m: 1, d: 1 }])), doble: [], botT: {}, sum: {} };
  },
  msg(c, pid, m, now) {
    const s = c.s;
    if (s.n < 0 || s.fase !== "pregunta" || s.resp[pid] || !(pid in s.pts)) return;
    if (m.k === "resp" && m.r >= 0 && m.r < 4) {
      s.resp[pid] = { r: m.r | 0, t: Math.max(0, s.dur - (s.hasta - now)) };
      c.todos({ k: "ya", pid });
    } else if (m.k === "mitad" && s.com[pid].m > 0) {
      s.com[pid].m--;
      const p = Q.get(s.qs[s.n]);
      c.a(pid, { k: "mitad", fuera: baraja([0, 1, 2, 3].filter((i) => s.orden[i] !== p.ok)).slice(0, 2) });
    } else if (m.k === "doble" && s.com[pid].d > 0) {
      s.com[pid].d--;
      s.doble.push(pid);
      c.a(pid, { k: "doble" });
    }
  },
  tick(c, now) {
    const s = c.s;
    if (s.fase === "fin") return;
    if (s.fase === "pregunta") {
      const p = Q.get(s.qs[s.n]);
      for (const j of c.jug) if (j.bot && !s.resp[j.pid] && now >= s.botT[j.pid]) {
        const sabe = Math.random() < [0, 0.42, 0.6, 0.8][j.bot] - (p.dif - 2) * 0.12, ok = s.orden.indexOf(p.ok);
        s.resp[j.pid] = { r: sabe ? ok : azar([0, 1, 2, 3].filter((i) => i !== ok)), t: s.dur - (s.hasta - now) };
        c.todos({ k: "ya", pid: j.pid });
      }
      if (now >= s.hasta || c.jug.every((j) => s.resp[j.pid] || !j.bot && !j.ok)) return cierra(c, now);
    }
    if (now < s.hasta) return;
    if (s.n < 0) {
      s.n = 0;
      return abre2(c, now);
    }
    if (s.fase === "previa") {
      s.fase = "pregunta";
      s.hasta = now + s.dur;
      c.todos({ k: "estado", ...pub(c, now) });
    } else if (s.fase === "revela") {
      if (s.n + 1 < s.qs.length) {
        s.n++;
        abre2(c, now);
      } else {
        s.fase = "fin";
        c.fin(puestos(c.jug.map((j) => ({ pid: j.pid, pts: s.pts[j.pid] }))).map((p) => ({ ...p, mejor: p.pts })));
      }
    }
  },
  vista(c, pid, now) {
    return c.s.n < 0 ? { k: "estado", n: -1, falta: c.s.hasta - now, pts: c.s.pts } : { k: "estado", ...pub(c, now), com: pid ? c.s.com[pid] : null, mia: pid ? c.s.resp[pid]?.r : null };
  }
};

// server/abismo-banco.ts
var T2 = `Geograf\xEDa|Un pa\xEDs de Am\xE9rica Latina
M\xE9xico,Argentina,Brasil,Colombia,Chile,Per\xFA,Venezuela,Cuba,Ecuador,Uruguay,Bolivia,Costa Rica,Guatemala,Panam\xE1,Paraguay,Honduras,El Salvador,Nicaragua,Rep\xFAblica Dominicana/Dominicana,Puerto Rico,Hait\xED
Geograf\xEDa|Un pa\xEDs de \xC1frica
Egipto,Sud\xE1frica,Marruecos,Nigeria,Kenia,Argelia,Senegal,Camer\xFAn,Etiop\xEDa,Congo/Rep\xFAblica del Congo/Rep\xFAblica Democr\xE1tica del Congo,Ghana,T\xFAnez,Madagascar,Libia,Somalia,Angola,Costa de Marfil,Uganda,Mali,Tanzania,Sud\xE1n,Zimbabue/Zimbabwe,Mozambique,Ruanda,Namibia,Zambia,N\xEDger,Chad,Botsuana/Botswana,Liberia,Guinea Ecuatorial,Mauritania,Sierra Leona,Gab\xF3n,Guinea,Togo,Cabo Verde,Burkina Faso,Sud\xE1n del Sur,Ben\xEDn,Gambia,Malaui/Malawi,Burundi,Eritrea,Rep\xFAblica Centroafricana,Mauricio,Lesoto,Yibuti/Djibouti,Guinea-Bis\xE1u/Guinea Bissau,Seychelles,Esuatini/Suazilandia/Swazilandia,Comoras,Santo Tom\xE9 y Pr\xEDncipe
Geograf\xEDa|Un pa\xEDs de Asia
China,Jap\xF3n,India,Corea del Sur/Corea,Tailandia,Vietnam,Filipinas,Corea del Norte,Rusia,Indonesia,Ir\xE1n,Irak,Israel,Arabia Saudita/Arabia Saud\xED,Turqu\xEDa,Mongolia,Pakist\xE1n,Singapur,Malasia,Nepal,Afganist\xE1n,Catar/Qatar,Taiw\xE1n,Emiratos \xC1rabes Unidos/Emiratos,Siria,Camboya,L\xEDbano,Bangladesh/Banglad\xE9s,Kazajist\xE1n/Kazajst\xE1n,Jordania,Laos,Sri Lanka,Birmania/Myanmar,Palestina,Yemen,Kuwait,But\xE1n,Maldivas,Om\xE1n,Uzbekist\xE1n,Armenia,Georgia,Azerbaiy\xE1n,Bar\xE9in/Bahrein,Turkmenist\xE1n,Kirguist\xE1n,Tayikist\xE1n,Brun\xE9i,Timor Oriental,Chipre
Geograf\xEDa|Un pa\xEDs de Europa
Espa\xF1a,Francia,Italia,Alemania,Portugal,Inglaterra/Reino Unido,Holanda/Pa\xEDses Bajos,Suiza,B\xE9lgica,Grecia,Rusia,Polonia,Suecia,Noruega,Irlanda,Ucrania,Austria,Dinamarca,Finlandia,Croacia,Hungr\xEDa,Rep\xFAblica Checa/Chequia,Islandia,Rumania,Serbia,Turqu\xEDa,Escocia,Bulgaria,M\xF3naco,Eslovaquia,Eslovenia,Vaticano/Ciudad del Vaticano,Luxemburgo,Albania,Bielorrusia,Lituania,Letonia,Estonia,Bosnia/Bosnia y Herzegovina,Andorra,Montenegro,Malta,Moldavia,Macedonia/Macedonia del Norte,Kosovo,San Marino,Liechtenstein,Chipre,Georgia,Armenia,Azerbaiy\xE1n,Gales
Geograf\xEDa|Una capital europea
Par\xEDs,Madrid,Londres,Roma,Berl\xEDn,Lisboa,Atenas,Mosc\xFA,\xC1msterdam,Viena,Bruselas,Praga,Dubl\xEDn,Varsovia,Budapest,Estocolmo,Oslo,Copenhague,Berna,Helsinki,Kiev,Bucarest,Reikiavik,Belgrado,Zagreb,Sof\xEDa,M\xF3naco,Luxemburgo,Bratislava,Sarajevo,Minsk,Tirana,Liubliana/Ljubljana,Riga,Tallin,Vilna/Vilnius,La Valeta/Valeta,Andorra la Vella,Podgorica,Skopie/Skopje,Chisin\xE1u/Chisinau,Pristina,Nicosia,San Marino,Vaduz
Geograf\xEDa|Un estado de M\xE9xico
Jalisco,Nuevo Le\xF3n,Veracruz,Puebla,Oaxaca,Yucat\xE1n,Chiapas,Guerrero,Sinaloa,Sonora,Chihuahua,Michoac\xE1n,Quintana Roo,Estado de M\xE9xico/M\xE9xico,Baja California,Guanajuato,Ciudad de M\xE9xico/CDMX,Tamaulipas,Quer\xE9taro,Durango,Coahuila,Morelos,Hidalgo,Baja California Sur,Zacatecas,Tabasco,Aguascalientes,San Luis Potos\xED,Campeche,Nayarit,Colima,Tlaxcala
Geograf\xEDa|Un r\xEDo del mundo
Amazonas,Nilo,Misisipi/Mississippi,Bravo/R\xEDo Bravo/Grande,Sena,T\xE1mesis,Danubio,Ganges,Yangts\xE9/Yangtze,Rin,Colorado,Ebro,Tajo,Paran\xE1,Orinoco,Volga,T\xEDber,Magdalena,Congo,\xC9ufrates,Tigris,Usumacinta,Grijalva,Duero,Guadalquivir,Mekong,Jord\xE1n,Balsas,Indo,Amarillo/Huang He,Lerma,Uruguay,N\xEDger,Zambeze,Misuri/Missouri,Hudson,Po,Elba,Loira,R\xF3dano,Dni\xE9per,Don,B\xEDo B\xEDo/Biob\xEDo,P\xE1nuco,Papaloapan,Arno,V\xEDstula,Moldava,Yuk\xF3n,Obi,Yenis\xE9i,Lena,Limpopo,Murray,Irawadi
Geograf\xEDa|Una isla del mundo
Cuba,Haw\xE1i,Madagascar,Cozumel,Groenlandia,Islandia,Sicilia,Ibiza,Mallorca,Jamaica,Puerto Rico,Isla de Pascua/Rapa Nui,Australia,Creta,Bali,Cerde\xF1a,Isla Mujeres,Tenerife,Holbox,Santorini,Menorca,Gran Canaria,C\xF3rcega,Bora Bora,Mikonos/Mykonos,Malta,Chipre,Java,Sumatra,Borneo,Lanzarote,Aruba,Curazao,Tasmania,Capri,Rodas,Madeira,Fuerteventura,Tahit\xED,Trinidad,La Espa\xF1ola,Nueva Guinea,Isla Guadalupe,Barbados,Martinica,Honshu,Hokkaido,Zanz\xEDbar,Terranova,Sri Lanka,Corf\xFA,\xCDtaca,Chilo\xE9,Cedros,Ceil\xE1n,Jeju,Socotra,Trist\xE1n de Acu\xF1a,Svalbard
Geograf\xEDa|Una moneda oficial del mundo
D\xF3lar,Euro,Peso,Libra/Libra esterlina,Yen,Real,Yuan/Renminbi,Sol,Franco,Rublo,Won,Rupia,Quetzal,Bol\xEDvar,C\xF3rdoba,Lempira,Boliviano,Guaran\xED,Col\xF3n,Balboa,Corona,Lira,Dinar,Peseta,D\xEDrham,S\xE9quel/Shekel,Rand,Baht,Dong,Zloty,Riyal/Rial,Flor\xEDn,Forinto,Ringgit,Naira,Chel\xEDn,Leu,Lev,Tugrik,Hryvnia/Grivna,Birr,Kip,Kwacha,Tenge,Gourde,Cedi,Dalasi,Lari,Taka,Kina,Ngultrum,Pula,Dobra
Ciencia|Un elemento qu\xEDmico
Ox\xEDgeno,Hidr\xF3geno,Oro,Helio,Carbono,Hierro,Plata,Cobre,Nitr\xF3geno,Uranio,Mercurio,Calcio,Sodio,Potasio,Aluminio,Plomo,Litio,Cloro,Zinc/Cinc,Azufre,Magnesio,Ne\xF3n,Titanio,Platino,F\xF3sforo,N\xEDquel,Silicio,Yodo,Fl\xFAor,Plutonio,Radio,Arg\xF3n,Cromo,Cobalto,Esta\xF1o,Xen\xF3n,Ars\xE9nico,Boro,Kript\xF3n/Cript\xF3n,Manganeso,Rad\xF3n,Bromo,Polonio,Francio,Cesio,Paladio,Wolframio/Tungsteno,Berilio,Bario,Selenio,Estroncio,Antimonio,Cadmio,Iridio,Galio,Vanadio,Einstenio,Bismuto,Germanio,Osmio,Curio,Americio,Rubidio,Torio,Circonio,Molibdeno,Indio,Rodio,Rutenio,Escandio,Itrio,Niobio,Lantano,Cerio,Neodimio,Europio,Talio,Telurio,Astato,T\xE1ntalo,Hafnio,Renio,Tecnecio,Neptunio,Actinio,Californio,Nobelio,Fermio,Mendelevio,Berkelio,Samario,Terbio,Erbio,Holmio,Tulio,Iterbio,Lutecio,Disprosio,Gadolinio,Prometio,Praseodimio,Protactinio,Lawrencio,Rutherfordio,Dubnio,Seaborgio,Bohrio,Hasio,Meitnerio,Darmstatio,Roentgenio,Copernicio,Nihonio,Flerovio,Moscovio,Livermorio,Teneso,Oganes\xF3n
Ciencia|Un hueso del cuerpo humano
F\xE9mur,Cr\xE1neo,Tibia,H\xFAmero,Costilla,Radio,Peron\xE9/F\xEDbula,Clav\xEDcula,C\xFAbito/Ulna,Columna,R\xF3tula,Mand\xEDbula,Pelvis,Estern\xF3n,Om\xF3plato/Esc\xE1pula,Falange,V\xE9rtebra,Cadera,Sacro,Coxis/C\xF3ccix,Metatarso,Metacarpo,Carpo,Tarso,Calc\xE1neo,Martillo,Yunque,Estribo,Frontal,Parietal,Occipital,Temporal,Maxilar,Nasal,Atlas,Axis,Ilion,Isquion,Pubis,Astr\xE1galo,Hioides,Escafoides,P\xF3mulo/Cigom\xE1tico,Etmoides,Esfenoides,V\xF3mer,Cuboides,Lagrimal,Navicular,Semilunar,Piramidal,Pisiforme,Trapecio,Trapezoide,Ganchoso,Cuneiforme,Palatino
Ciencia|Una cient\xEDfica o un cient\xEDfico famoso
Albert Einstein/Einstein,Isaac Newton/Newton,Marie Curie/Curie,Nikola Tesla/Tesla,Stephen Hawking/Hawking,Galileo Galilei/Galileo,Charles Darwin/Darwin,Thomas Edison/Edison,Louis Pasteur/Pasteur,Cop\xE9rnico/Nicol\xE1s Cop\xE9rnico,Arqu\xEDmedes,Leonardo da Vinci,Carl Sagan/Sagan,Alexander Fleming/Fleming,Alan Turing/Turing,Gregor Mendel/Mendel,Niels Bohr/Bohr,Robert Oppenheimer/Oppenheimer,Arist\xF3teles,Schr\xF6dinger/Erwin Schr\xF6dinger,Kepler/Johannes Kepler,Mendel\xE9yev/Dmitri Mendel\xE9yev/Mendeleiev,Mario Molina,Ada Lovelace/Lovelace,Pit\xE1goras,Rosalind Franklin,Richard Feynman/Feynman,Max Planck/Planck,Heisenberg/Werner Heisenberg,Michael Faraday/Faraday,Maxwell/James Clerk Maxwell,Jane Goodall,Lavoisier/Antoine Lavoisier,Euclides,Hipatia,Ram\xF3n y Cajal/Santiago Ram\xF3n y Cajal,Freud/Sigmund Freud,Watson/James Watson,Crick/Francis Crick,Robert Boyle/Boyle,Pascal/Blaise Pascal,Alexander von Humboldt/Humboldt,Edwin Hubble/Hubble,Enrico Fermi/Fermi,Dirac/Paul Dirac,Ernest Rutherford/Rutherford,Carlos Linneo/Linneo,Ptolomeo,Volta/Alessandro Volta,Amp\xE8re/Ampere,Lise Meitner,Rita Levi-Montalcini/Levi Montalcini,Barbara McClintock,Srinivasa Ramanujan/Ramanujan,Euler,Gauss,Katherine Johnson,Severo Ochoa,Luis Miramontes,Vera Rubin,Chien-Shiung Wu,Emmy Noether,Jocelyn Bell/Jocelyn Bell Burnell,Subrahmanyan Chandrasekhar/Chandrasekhar,Guillermo Haro,Helia Bravo
Ciencia|Una luna o planeta del sistema solar
Luna,Tierra,Marte,J\xFApiter,Saturno,Venus,Mercurio,Neptuno,Urano,Plut\xF3n,Tit\xE1n,Europa,\xCDo,Gan\xEDmedes,Calisto,Fobos,Deimos,Enc\xE9lado,Trit\xF3n,Ceres,Caronte,Eris,Mimas,Titania,Ober\xF3n,Rea,Tetis,Dione,Miranda,Ariel,Umbriel,J\xE1peto,Hiperi\xF3n,Makemake,Haumea,Febe,Sedna,Amaltea,Nereida,Pandora,Prometeo,Pan,Jano,Epimeteo,Atlas,Himalia,Puck,Proteo,Larisa,Nix,Hidra,Estigia,Cerbero
Naturaleza|Un mam\xEDfero que empiece con C
Caballo,Conejo,Canguro,Cerdo,Camello,Ciervo,Cebra,Chimpanc\xE9,Castor,Coyote,Cabra,Cachalote,Carnero,Chango,Chinchilla,Capibara,Cobayo/Cuyo/Cobaya,Coala,Comadreja,Carib\xFA,Cacomixtle,Cuy,Corzo,Coat\xED,Chacal,Caracal,Colobo,Civeta,Capuchino,Coipo/Coip\xFA,Cusc\xFAs,Colugo
Naturaleza|Una raza de perro
Chihuahua,Labrador,Pug,Pastor alem\xE1n,Golden retriever/Golden,Bulldog/Bulldog franc\xE9s/Bulldog ingl\xE9s,Husky,Poodle/Caniche,Pitbull,Rottweiler,D\xE1lmata,Beagle,Salchicha/Dachshund/Teckel,Xoloitzcuintle/Xolo,Chow chow,Doberman,Schnauzer,Border collie,Yorkshire/Yorkshire terrier,San Bernardo,Gran dan\xE9s,Shih tzu,Pomerania,Galgo,B\xF3xer,Cocker/Cocker spaniel,Malt\xE9s,Corgi,Akita,Shiba inu/Shiba,Mast\xEDn,Collie,Samoyedo,Pastor belga,Weimaraner,Basset hound,Jack Russell,Terranova,Bull terrier,Pequin\xE9s,Dogo argentino,Setter irland\xE9s/Setter,Alaska malamute/Malamute,Bich\xF3n fris\xE9/Bich\xF3n,Shar pei,Pointer,Lebrel afgano/Afgano,Podenco,Whippet,Cane corso,Leonberger,Vizsla,Basenji,Komondor,Borzoi,Papill\xF3n,Azawakh,Lhasa apso,Otterhound,Kuvasz
Naturaleza|Un ave
\xC1guila,Paloma,Gallina/Gallo,Loro,Pato,B\xFAho,Colibr\xED,Cuervo,Perico,Ping\xFCino,Canario,Halc\xF3n,Avestruz,Pavo real,Guacamaya/Guacamayo,Flamenco/Flamingo,Cisne,Gaviota,Gorri\xF3n,Tuc\xE1n,Lechuza,Quetzal,Pel\xEDcano,C\xF3ndor,P\xE1jaro carpintero/Carpintero,Buitre,Ganso,Cenzontle,Zopilote,Cacat\xFAa,Golondrina,Codorniz,Garza,Cig\xFCe\xF1a,Em\xFA,Pavo/Guajolote,Kiwi,Fais\xE1n,Albatros,Ruise\xF1or,Jilguero,Urraca,Mirlo,Cardenal,Gavil\xE1n,Petirrojo,Correcaminos,Grulla,Tecolote,Ibis,Perdiz,Milano,Mart\xEDn pescador,Zanate,Cotorra,Casuario,Quebrantahuesos,Estornino,Abubilla,\xD1and\xFA,Hornero,Turpial,Frailecillo,Cormor\xE1n,Chachalaca,Orop\xE9ndola,Kakapo,Avutarda,Hoac\xEDn,Picozapato,Alcatraz,Fragata,Martineta
Naturaleza|Una fruta
Manzana,Pl\xE1tano/Banana,Naranja,Fresa/Frutilla,Uva,Mango,Pera,Sand\xEDa,Pi\xF1a,Papaya,Mel\xF3n,Kiwi,Durazno/Melocot\xF3n,Lim\xF3n,Cereza,Mandarina,Guayaba,Coco,Toronja/Pomelo,Ciruela,Maracuy\xE1,Frambuesa,Mora/Zarzamora,Ar\xE1ndano,Granada,Higo,Aguacate/Palta,Tuna,Pitahaya/Pitaya,Tamarindo,Mamey,Lichi,Chabacano/Albaricoque,Guan\xE1bana,Lima,Chirimoya,Zapote,Nectarina,Carambola,Tejocote,Rambut\xE1n,D\xE1til,N\xEDspero,Caqui,J\xEDcama,Nance,Membrillo,Grosella,Guayabo,Yaca,Capul\xEDn,Duri\xE1n,Kumquat,Acerola,L\xFAcuma,Feijoa,Mangost\xE1n,Saramuyo,Pawpaw,Salak,Longan,Pomarrosa
Tecnolog\xEDa|Un lenguaje de programaci\xF3n
Python,Java,JavaScript,C++,C,PHP,Ruby,C#/C Sharp,HTML,SQL,Swift,Go/Golang,Kotlin,Rust,TypeScript,Pascal,R,Perl,Cobol,Fortran,Basic/Visual Basic,Scala,Lua,Ensamblador/Assembly,Dart,Haskell,Matlab,Lisp,Scratch,Objective-C/Objective C,Julia,Elixir,Prolog,Delphi,Erlang,Clojure,F#,Ada,Smalltalk,Groovy,OCaml,Zig,Scheme,Bash,Solidity,Racket,Apex,ABAP,Elm,Nim,Crystal,APL,Forth,ALGOL,Simula,COBOL,Brainfuck,Gleam,Mojo,Eiffel,Verilog
Tecnolog\xEDa|Una empresa de tecnolog\xEDa
Apple,Google,Microsoft,Samsung,Amazon,Meta/Facebook,Tesla,Sony,Huawei,IBM,Intel,Nvidia,HP/Hewlett Packard,Netflix,Xiaomi,Oracle,Dell,Lenovo,LG,OpenAI,Nintendo,AMD,Uber,Spotify,Adobe,Cisco,Twitter/X,Motorola,Nokia,Qualcomm,Asus,Acer,Mercado Libre,Alibaba,Tencent,ByteDance/TikTok,SpaceX,PayPal,Airbnb,Salesforce,Panasonic,Toshiba,Anthropic,Philips,Zoom,Siemens,BlackBerry,Canon,SAP,ASML,TSMC,Logitech,Vercel,GitHub,Cloudflare,Palantir,Shopify,Stripe,Slack,Atlassian,Broadcom,Texas Instruments,Arm,Ericsson,Baidu,Dropbox,Figma,Databricks,Snowflake,MongoDB,Twilio,Rappi,Kavak,Foxconn,SK Hynix,Micron,Red Hat,Xerox,Fujitsu
Inteligencia artificial|Un modelo, asistente o empresa de IA
ChatGPT/GPT,Gemini,Claude,Copilot,Siri,Alexa,DeepSeek,OpenAI,Grok,Midjourney,Meta AI,Llama,Perplexity,DALL-E/Dalle,Anthropic,Google Assistant,Bard,Sora,Stable Diffusion,Mistral,DeepMind,Cortana,Watson,AlphaGo,Qwen,Hugging Face,Bixby,Runway,AlphaFold,Whisper,Character AI,Suno,ElevenLabs,xAI,Cohere,Kimi,NotebookLM,Codex,Cursor,BERT,Firefly,Stability AI,Gemma,Manus,Deep Blue,Eliza,Flux,Pika,Kling,Veo,Phi,Moonshot,Black Forest Labs,Nano Banana,AlphaZero,LaMDA,PaLM,Falcon,Ernie,Command R,Nemotron,Mixtral,YOLO,CLIP,Udio,HeyGen,Replika,LAION
Inteligencia artificial|Una palabra del vocabulario de la IA
Prompt,Chatbot,Algoritmo,Red neuronal/Redes neuronales,Datos,Token,Modelo,Entrenamiento,Machine learning/Aprendizaje autom\xE1tico,Deep learning/Aprendizaje profundo,LLM,Agente,Alucinaci\xF3n,GPU,Robot,Neurona,Par\xE1metro/Par\xE1metros,Dataset,Transformer,Sesgo,Generativa/IA generativa,Contexto,Inferencia,Embedding/Embeddings,Fine tuning/Ajuste fino,Atenci\xF3n,Sobreajuste/Overfitting,RAG,Difusi\xF3n,Perceptr\xF3n,Retropropagaci\xF3n/Backpropagation,Gradiente,Aprendizaje por refuerzo,Vector,Capa,Clasificaci\xF3n,Regresi\xF3n,Peso/Pesos,Etiqueta,\xC9poca,Tensor,Tokenizador,Softmax,Temperatura,Cuantizaci\xF3n,Destilaci\xF3n,Alineaci\xF3n/Alineamiento,Benchmark,Clustering,Convoluci\xF3n,Funci\xF3n de p\xE9rdida,AGI,MCP,Autoencoder,LoRA,Hiperpar\xE1metro,Dropout,ReLU,Sigmoide,Batch/Lote,RLHF,Mixture of experts/Mezcla de expertos
Finanzas|Un t\xE9rmino de finanzas personales o inversi\xF3n
Ahorro,Inversi\xF3n,Acciones/Acci\xF3n,Inter\xE9s/Intereses,Deuda,Cr\xE9dito,Banco,Bolsa,Presupuesto,Dinero,Tarjeta,Pr\xE9stamo,Inflaci\xF3n,Bono/Bonos,Hipoteca,Dividendo/Dividendos,Impuesto/Impuestos,Ingreso/Ingresos,Gasto/Gastos,Cetes,Capital,Fondo de inversi\xF3n/Fondo,Criptomoneda/Criptomonedas,Bitcoin,Seguro,Riesgo,ETF,Afore,Inter\xE9s compuesto,Pensi\xF3n,Rendimiento,Activo/Activos,Pasivo/Pasivos,Liquidez,Portafolio/Cartera,Diversificaci\xF3n,Utilidad,Plusval\xEDa,Fondo de emergencia,Balance,Apalancamiento,Broker,Bur\xF3 de cr\xE9dito,Volatilidad,Divisa/Divisas,Amortizaci\xF3n,Fideicomiso,Commodities,Futuros,Opciones,Patrimonio,Flujo de efectivo,Tasa,Anualidad,Fibra/Fibras,\xCDndice,Spread,Depreciaci\xF3n,Arbitraje,Warrant,Derivado/Derivados,Capitalizaci\xF3n,Especulaci\xF3n,CAT,Usura,Short/Venta en corto,Cobertura,Blockchain,Startup,OPI/IPO
Finanzas|Una marca o empresa multimillonaria que no sea de tecnolog\xEDa
Coca-Cola/Coca Cola,McDonald's/McDonalds,Nike,Walmart,Disney,Toyota,Adidas,Pepsi/PepsiCo,Starbucks,Zara/Inditex,Ferrari,Nestl\xE9,Ford,BMW,Bimbo,Visa,Mastercard,Louis Vuitton/LVMH,Gucci,Cemex,Mercedes-Benz/Mercedes,Ikea,Volkswagen,Shell,Burger King,Oxxo/Femsa,Honda,JP Morgan/JPMorgan,L'Or\xE9al/Loreal,Lego,Rolex,Chanel,Pfizer,Johnson & Johnson/Johnson y Johnson,H&M,Unilever,Procter & Gamble/P&G,Costco,Pemex,Colgate,Heineken,Chevron,ExxonMobil/Exxon,BBVA,Santander,HSBC,Goldman Sachs,Boeing,Airbus,Nissan,Herm\xE8s,Danone,Kellogg's/Kelloggs,FedEx,UPS,DHL,Aramco/Saudi Aramco,Bayer,Berkshire Hathaway,American Express,BlackRock,Citigroup,Hyundai,Lala,Grupo M\xE9xico,Caterpillar,3M,Home Depot,Target,Puma,Novo Nordisk,Roche,Petrobras,Televisa,Ferrero,Mars,Maersk,Allianz,BASF,Cargill,Glencore,Lockheed Martin
Literatura|Una autora o un autor de cualquier \xE9poca
Gabriel Garc\xEDa M\xE1rquez/Garc\xEDa M\xE1rquez,Miguel de Cervantes/Cervantes,William Shakespeare/Shakespeare,J. K. Rowling/Rowling,Stephen King,Octavio Paz,Julio Cort\xE1zar/Cort\xE1zar,Jorge Luis Borges/Borges,Pablo Neruda/Neruda,Juan Rulfo/Rulfo,Mario Vargas Llosa/Vargas Llosa,Isabel Allende,Edgar Allan Poe/Poe,Carlos Fuentes,Sor Juana/Sor Juana In\xE9s de la Cruz,Oscar Wilde,Franz Kafka/Kafka,George Orwell/Orwell,J. R. R. Tolkien/Tolkien,Jane Austen,Agatha Christie,Homero,Dante/Dante Alighieri,Victor Hugo,Ernest Hemingway/Hemingway,Julio Verne/Verne,Le\xF3n Tolst\xF3i/Tolst\xF3i/Tolstoi,Dostoievski/Fi\xF3dor Dostoievski,Elena Poniatowska,Federico Garc\xEDa Lorca/Garc\xEDa Lorca/Lorca,Jaime Sabines/Sabines,Mark Twain,Charles Dickens/Dickens,Rosario Castellanos,Virginia Woolf/Woolf,Gabriela Mistral,Paulo Coelho,Antoine de Saint-Exup\xE9ry/Saint-Exup\xE9ry,Haruki Murakami/Murakami,Mary Shelley,Albert Camus/Camus,Juan Jos\xE9 Arreola/Arreola,Mario Benedetti/Benedetti,Eduardo Galeano/Galeano,Isaac Asimov/Asimov,Jos\xE9 Saramago/Saramago,James Joyce/Joyce,Marcel Proust/Proust,Roberto Bola\xF1o/Bola\xF1o,Ray Bradbury/Bradbury,Emily Dickinson,Lope de Vega,Quevedo/Francisco de Quevedo,Laura Esquivel,Umberto Eco,Alejandra Pizarnik/Pizarnik,Milan Kundera/Kundera,Nezahualc\xF3yotl,Clarice Lispector,Virgilio,Goethe,Ant\xF3n Ch\xE9jov/Ch\xE9jov/Chejov,\xC1ngeles Mastretta,Jos\xE9 Emilio Pacheco,Xavier Villaurrutia,Toni Morrison,Margaret Atwood,Samanta Schweblin,Mariana Enr\xEDquez,Guadalupe Nettel,Fernanda Melchor,Han Kang,Chimamanda Ngozi Adichie/Adichie,Wis\u0142awa Szymborska/Szymborska,Amparo D\xE1vila,In\xE9s Arredondo,C\xE9sar Vallejo/Vallejo,Nicanor Parra,Juan Carlos Onetti/Onetti,Alejo Carpentier,Olga Tokarczuk,Annie Ernaux,Chinua Achebe,Rabindranath Tagore/Tagore,Matsuo Basho/Basho,Murasaki Shikibu
Literatura|Un libro o novela cl\xE1sica
Don Quijote/Don Quijote de la Mancha/El Quijote,Cien a\xF1os de soledad,El Principito,Romeo y Julieta,La Odisea/Odisea,Harry Potter,1984,Pedro P\xE1ramo,Dr\xE1cula,Frankenstein,Orgullo y prejuicio,La Il\xEDada/Il\xEDada,La Divina Comedia/Divina Comedia,Hamlet,Moby Dick,Crimen y castigo,La metamorfosis/Metamorfosis,Los miserables,El retrato de Dorian Gray/Dorian Gray,El se\xF1or de los anillos,Rayuela,Alicia en el pa\xEDs de las maravillas,Rebeli\xF3n en la granja,La vuelta al mundo en 80 d\xEDas,El amor en los tiempos del c\xF3lera,Cr\xF3nica de una muerte anunciada,Anna Karenina/Ana Karenina,Guerra y paz,Fahrenheit 451,Un mundo feliz,Matar a un ruise\xF1or,El gran Gatsby,Mujercitas,El conde de Montecristo,Cumbres borrascosas,Jane Eyre,La casa de los esp\xEDritus,Aura,El llano en llamas,Los de abajo,Las batallas en el desierto,Veinte mil leguas de viaje submarino,Como agua para chocolate,Macbeth,El extranjero,El viejo y el mar,Ulises,Madame Bovary,La Celestina,El Aleph,Ficciones,El proceso,Lolita,En busca del tiempo perdido,Los hermanos Karamazov,Momo,Lazarillo de Tormes/El lazarillo de Tormes,El hobbit,Beloved,La tregua,La ciudad y los perros,Los detectives salvajes,El cuento de la criada,Bal\xFAn Can\xE1n,Santa,La sombra del caudillo,Al faro,La se\xF1ora Dalloway,Middlemarch,El maestro y Margarita,El coraz\xF3n de las tinieblas,La monta\xF1a m\xE1gica,Farabeuf,La invenci\xF3n de Morel,El tambor de hojalata,Todo se desmorona,Pedro y el capit\xE1n
Literatura|Una obra de Shakespeare
Romeo y Julieta,Hamlet,Macbeth,Otelo,Sue\xF1o de una noche de verano/El sue\xF1o de una noche de verano,El rey Lear/Rey Lear,El mercader de Venecia,Julio C\xE9sar,La tempestad,Mucho ruido y pocas nueces,La fierecilla domada,Ricardo III,Enrique V,Antonio y Cleopatra,Noche de reyes,La comedia de las equivocaciones/La comedia de los errores,Como gust\xE9is,Ricardo II,Enrique IV,Las alegres comadres de Windsor/Las alegres casadas de Windsor,Medida por medida,Tito Andr\xF3nico,Coriolano,Cuento de invierno/El cuento de invierno,Trabajos de amor perdidos,A buen fin no hay mal principio,Troilo y Cr\xE9sida,Enrique VI,Enrique VIII,Tim\xF3n de Atenas,Los dos hidalgos de Verona,Cimbelino,Pericles,El rey Juan
Mitolog\xEDa|Un dios, diosa o tit\xE1n de la mitolog\xEDa griega
Zeus,Poseid\xF3n,Hades,Afrodita,Atenea,Apolo,Ares,Hera,Hermes,Artemisa,Dioniso,Cronos,Hefesto,Eros,Dem\xE9ter,Pers\xE9fone,Gea/Gaia,Atlas,Hestia,Pan,Urano,Prometeo,Morfeo,Nik\xE9/Nike,Helios,Selene,H\xE9cate,N\xE9mesis,T\xE1natos,Hipnos,Eolo,Rea,Oc\xE9ano,Tetis,Iris,Temis,Nix/Nyx,Eos,Eris,Caos,Mnem\xF3sine,Hebe,Asclepio,Tique,Hiperi\xF3n,Epimeteo,\xC9rebo,Ponto,Leto,J\xE1peto,Ceo,Febe,Anf\xEDtrite,Proteo,B\xF3reas,C\xE9firo,Momo,\xC9ter,Ilit\xEDa,Tea,Cr\xEDo
Mitolog\xEDa|Un dios o diosa que no sea de Grecia ni de Roma
Thor,Od\xEDn,Quetzalc\xF3atl,Ra,Anubis,Loki,Osiris,Horus,Isis,Tl\xE1loc,Huitzilopochtli,Buda,Shiva,Ganesha,Set/Seth,Freya/Freyja,Kukulk\xE1n,Coatlicue,Vishnu,Brahma,Tezcatlipoca,Bastet,Kali,Mictlantecuhtli,Balder,Inti,Hela/Hel,Tyr,Thot,Ixchel,Xipe T\xF3tec,Am\xF3n,Krishna,Heimdall,Hathor,Chaac,Pachamama,Viracocha,Coyolxauhqui,Amaterasu,Frigg,Sekhmet,Xochiquetzal,Mictecac\xEDhuatl,Ishtar,Hanuman,Itzamn\xE1,Freyr,Lakshmi,Eh\xE9catl,Tonatiuh,Chalchiuhtlicue,Marduk,Susanoo,Sobek,Xochipilli,Neftis,Ptah,Sarasvati,Tlazolt\xE9otl,Indra,Omet\xE9otl,Baal,Enki,Izanagi,Izanami,Durga,Raijin,Inanna,Mayahuel,Lugh,Njord,Anansi,Yemay\xE1,Chang\xF3,Bragi,Morrigan,Kinich Ahau,Ah Puch,Fujin,Tlaltecuhtli,Bochica,Perun
Arte|Una pintora o un pintor
Vincent van Gogh/Van Gogh,Leonardo da Vinci/Da Vinci,Pablo Picasso/Picasso,Frida Kahlo,Salvador Dal\xED/Dal\xED,Diego Rivera,Claude Monet/Monet,Miguel \xC1ngel,Rembrandt,Andy Warhol/Warhol,Francisco de Goya/Goya,Diego Vel\xE1zquez/Vel\xE1zquez,Rafael,Botticelli/Sandro Botticelli,Edvard Munch/Munch,Gustav Klimt/Klimt,David Alfaro Siqueiros/Siqueiros,Jos\xE9 Clemente Orozco/Orozco,Vermeer/Johannes Vermeer,Caravaggio,Joan Mir\xF3/Mir\xF3,El Greco,Kandinski/Kandinsky,Rufino Tamayo/Tamayo,Remedios Varo,Leonora Carrington,Henri Matisse/Matisse,Paul C\xE9zanne/C\xE9zanne,Gauguin/Paul Gauguin,Jackson Pollock/Pollock,Manet/\xC9douard Manet,Degas/Edgar Degas,Renoir,Magritte/Ren\xE9 Magritte,Mondrian/Piet Mondrian,Basquiat/Jean-Michel Basquiat,Fernando Botero/Botero,Edward Hopper/Hopper,Dr. Atl/Doctor Atl/Gerardo Murillo,Jos\xE9 Mar\xEDa Velasco,Francisco Toledo,Banksy,El Bosco,Tiziano,Rubens,Toulouse-Lautrec,Georgia O'Keeffe,Artemisia Gentileschi,Hokusai,Durero/Alberto Durero,Lucian Freud,Francis Bacon,Mark Rothko/Rothko,Hilma af Klint,Paul Klee/Klee,Chagall/Marc Chagall,Modigliani,Egon Schiele,Tamara de Lempicka,William Turner/Turner,Sorolla/Joaqu\xEDn Sorolla,Murillo,Zurbar\xE1n,Tintoretto,Yayoi Kusama,Mar\xEDa Izquierdo,Juan O'Gorman,Berthe Morisot,Mary Cassatt,Wifredo Lam,Tarsila do Amaral,Oswaldo Guayasam\xEDn/Guayasam\xEDn,Joaqu\xEDn Torres Garc\xEDa,Sofonisba Anguissola,Giotto,Brueghel/Pieter Brueghel,Friedrich/Caspar David Friedrich,Artemio Rodr\xEDguez
Arte|Un instrumento musical
Guitarra,Piano,Viol\xEDn,Bater\xEDa,Flauta,Trompeta,Saxof\xF3n,Bajo,Tambor,Arpa,Violonchelo/Chelo,Acorde\xF3n,Clarinete,Tromb\xF3n,Teclado,Ukelele,Pandero/Pandereta,Marimba,Maracas,Tuba,\xD3rgano,Xil\xF3fono,Arm\xF3nica,Contrabajo,Viola,Oboe,Tri\xE1ngulo,Fagot,Banjo,Gaita,G\xFCiro,Platillos,Mandolina,Timbal/Timbales,Bong\xF3/Bong\xF3s,Congas/Conga,Vihuela,Lira,La\xFAd,Guitarr\xF3n,Casta\xF1uelas,Caj\xF3n,Charango,Sitar,Corno franc\xE9s/Corno,Piccolo/Flaut\xEDn,Requinto,Jarana,Clavec\xEDn,Quena,Zampo\xF1a,Teponaztli,Hu\xE9huetl,Ocarina,Tololoche,Didgeridoo,Bandone\xF3n,Therem\xEDn,Vibr\xE1fono,Celesta,Kalimba,Glockenspiel,Tabla,Balalaica,Shamisen,Kora,Erhu,Bouzouki,Bombardino,Koto,Birimbao,Oud,Sousaf\xF3n,Zanfona,Corneta,Djemb\xE9,Salterio,Chirim\xEDa
Historia|Una civilizaci\xF3n o imperio antiguo
Romana/Roma/Imperio romano,Egipcia/Egipto,Griega/Grecia,Maya,Azteca/Mexica,Inca,China,Persa/Persia,Olmeca,Otomano/Imperio otomano,Mesopotamia/Mesopot\xE1mica,Tolteca,Mongol/Imperio mongol,Zapoteca,Vikinga/Vikingos,Babilonia/Babil\xF3nica,Bizantino/Imperio bizantino,Sumeria,Fenicia,Teotihuacana,Mixteca,Asiria,Cartago/Cartaginesa,Macedonia,Celta/Celtas,Troya,Nazca,Etrusca,Hitita,Hebrea,Totonaca,Chav\xEDn,Minoica,Moche/Mochica,Tarasca/Pur\xE9pecha,Muisca/Chibcha,Mic\xE9nica,Nubia,Acadia,Japonesa,Huasteca,Wari/Huari,Tiahuanaco/Tiwanaku,Valle del Indo/Indo/Harappa,Axum/Aksum,Jemer/Khmer,Paracas,Mogol/Imperio mogol,Carolingio,Mali/Imperio de Mali,Songhai,Maurya,Gupta,Elam,Caral,Chim\xFA,Parto,Lidia,Kush,Sas\xE1nida,Anasazi,Gran Zimbabue
Historia|Una persona que haya gobernado un pa\xEDs
Donald Trump/Trump,Barack Obama/Obama,Benito Ju\xE1rez/Ju\xE1rez,Adolf Hitler/Hitler,Abraham Lincoln/Lincoln,Porfirio D\xEDaz,Napole\xF3n/Napole\xF3n Bonaparte,Vladimir Putin/Putin,Fidel Castro,Andr\xE9s Manuel L\xF3pez Obrador/L\xF3pez Obrador/AMLO,Claudia Sheinbaum/Sheinbaum,Cleopatra,Julio C\xE9sar,Isabel II/Reina Isabel,John F. Kennedy/Kennedy,Stalin/I\xF3sif Stalin,Mao Zedong/Mao,Nelson Mandela/Mandela,Joe Biden/Biden,Hugo Ch\xE1vez/Ch\xE1vez,George Washington/Washington,L\xE1zaro C\xE1rdenas,Winston Churchill/Churchill,Angela Merkel/Merkel,Vicente Fox,Enrique Pe\xF1a Nieto/Pe\xF1a Nieto,Lenin,Margaret Thatcher/Thatcher,Francisco Franco/Franco,Benito Mussolini/Mussolini,Felipe Calder\xF3n/Calder\xF3n,Lula/Lula da Silva,Nicol\xE1s Maduro/Maduro,Emmanuel Macron/Macron,George Bush/Bush,Bill Clinton/Clinton,Francisco I. Madero/Madero,Augusto Pinochet/Pinochet,Salvador Allende,Juan Domingo Per\xF3n/Per\xF3n,Javier Milei/Milei,Nayib Bukele/Bukele,Moctezuma,Carlos Salinas de Gortari/Salinas,Ronald Reagan/Reagan,Richard Nixon/Nixon,Mija\xEDl Gorbachov/Gorbachov,Luis XIV,Catalina la Grande,Reina Victoria/Victoria,Enrique VIII,Maximiliano/Maximiliano de Habsburgo,Agust\xEDn de Iturbide/Iturbide,Antonio L\xF3pez de Santa Anna/Santa Anna,Charles de Gaulle/De Gaulle,Jos\xE9 Mujica/Mujica,Michelle Bachelet/Bachelet,Evo Morales,Indira Gandhi,Saddam Hussein,Gadafi/Muamar el Gadafi,Tutankam\xF3n,Rams\xE9s II/Rams\xE9s,Gengis Kan/Genghis Khan,Alejandro Magno,Sim\xF3n Bol\xEDvar/Bol\xEDvar,Augusto,Ner\xF3n,Carlomagno,Carlos V,Dilma Rousseff,Theodore Roosevelt/Franklin D. Roosevelt/Roosevelt,Golda Meir,Benazir Bhutto,Kemal Atat\xFCrk/Atat\xFCrk,Tito,Jacinda Ardern,Hirohito,Haile Selassie,Thomas Sankara,Pedro el Grande,Akbar,Violeta Chamorro,Vicente Guerrero,Guadalupe Victoria,Plutarco El\xEDas Calles,Venustiano Carranza,Jawaharlal Nehru,Patrice Lumumba,Vigd\xEDs Finnbogad\xF3ttir,Sirimavo Bandaranaike,Hatshepsut,Tamerl\xE1n
Sociedad|Una fil\xF3sofa o un fil\xF3sofo
Plat\xF3n,S\xF3crates,Arist\xF3teles,Nietzsche/Friedrich Nietzsche,Descartes/Ren\xE9 Descartes,Kant/Immanuel Kant,Karl Marx/Marx,Confucio,Rousseau/Jean-Jacques Rousseau,Maquiavelo/Nicol\xE1s Maquiavelo,Voltaire,Sartre/Jean-Paul Sartre,Hegel,Pit\xE1goras,S\xE9neca,Simone de Beauvoir,Tom\xE1s de Aquino/Santo Tom\xE1s de Aquino,Schopenhauer/Arthur Schopenhauer,John Locke/Locke,Hume/David Hume,San Agust\xEDn/Agust\xEDn de Hipona,Epicuro,Marco Aurelio,Her\xE1clito,Tales de Mileto/Tales,Di\xF3genes,Thomas Hobbes/Hobbes,Foucault/Michel Foucault,Montesquieu,Spinoza/Baruch Spinoza,Hannah Arendt/Arendt,Francis Bacon,Albert Camus/Camus,Kierkegaard,Heidegger/Martin Heidegger,Lao Tse/Lao Tzu,Dem\xF3crito,Parm\xE9nides,Epicteto,Wittgenstein/Ludwig Wittgenstein,Leibniz,Judith Butler,Ortega y Gasset/Jos\xE9 Ortega y Gasset,Hipatia,John Stuart Mill/Stuart Mill,Byung-Chul Han,Slavoj \u017Di\u017Eek/Zizek,Noam Chomsky/Chomsky,Bertrand Russell/Russell,Zen\xF3n de Elea/Zen\xF3n,Avicena,Averroes,Maim\xF3nides,Karl Popper/Popper,J\xFCrgen Habermas/Habermas,Anaximandro,Emp\xE9docles,Plotino,Cicer\xF3n,Derrida/Jacques Derrida,Leopoldo Zea,Samuel Ramos,Jos\xE9 Vasconcelos/Vasconcelos,Enrique Dussel,Martha Nussbaum,Simone Weil,Mary Wollstonecraft,Edmund Husserl/Husserl,Adam Smith,Erasmo de Rotterdam/Erasmo,Tom\xE1s Moro,Adela Cortina,Mar\xEDa Zambrano,Gilles Deleuze/Deleuze,John Rawls/Rawls,Peter Singer,Sun Tzu,Mencio,Prot\xE1goras,Anax\xE1goras,Aspasia,Boecio,Duns Scoto,Guillermo de Ockham/Ockham,Nagarjuna,Philippa Foot
Sociedad|Un idioma o lengua del mundo
Espa\xF1ol,Ingl\xE9s,Franc\xE9s,Chino/Mandar\xEDn,Alem\xE1n,Italiano,Portugu\xE9s,Japon\xE9s,Ruso,Coreano,\xC1rabe,N\xE1huatl,Lat\xEDn,Griego,Maya,Hindi,Turco,Catal\xE1n,Hebreo,Sueco,Polaco,Holand\xE9s/Neerland\xE9s,Zapoteco,Mixteco,Vietnamita,Euskera/Vasco,Noruego,Ucraniano,Quechua,Rumano,Dan\xE9s,Fin\xE9s/Finland\xE9s,Tailand\xE9s,H\xFAngaro,Guaran\xED,Gallego,Checo,Persa/Farsi,Otom\xED,Irland\xE9s,Island\xE9s,B\xFAlgaro,Croata,Serbio,Tagalo/Filipino,Indonesio,Bengal\xED,Urdu,Suajili/Swahili,Tzotzil,Tzeltal,Canton\xE9s,Esperanto,S\xE1nscrito,Mazahua,Pur\xE9pecha,Aimara/Aymara,Mapudungun,Huichol/Wix\xE1rika,Totonaco,Rar\xE1muri/Tarahumara,Gal\xE9s,Escoc\xE9s,Alban\xE9s,Eslovaco,Esloveno,Estonio,Let\xF3n,Lituano,Armenio,Georgiano,Mongol,Malayo,Afrik\xE1ans,Zul\xFA,Tibetano,Arameo,Yoruba,Nepal\xED,Tamil,Telugu,Malt\xE9s,Bret\xF3n,Occitano,Kurdo,Amh\xE1rico,Xhosa,Hausa,Hawaiano,Maor\xED,Kazajo,Uzbeko,Mixe,Mazateco,Chol,Yaqui,Seri,Navajo,Igbo,Somal\xED,Malgache,Luxemburgu\xE9s,Romanche,Fero\xE9s,Birmano,Jemer,Panyab\xED/Punjabi,Marat\xED,Canar\xE9s,Corso,Sardo,Lengua de se\xF1as
Gastronom\xEDa|Un platillo o antojito mexicano
Tacos/Taco,Pozole,Mole,Enchiladas,Tamales/Tamal,Quesadillas/Quesadilla,Chilaquiles,Chiles en nogada/Chile en nogada,Tortas/Torta,Sopes,Tostadas,Guacamole,Burritos,Cochinita pibil/Cochinita,Birria,Barbacoa,Menudo,Gorditas,Flautas,Huaraches,Tlayudas/Tlayuda,Esquites,Elote,Carnitas,Sopa de tortilla/Sopa azteca,Chile relleno/Chiles rellenos,Tlacoyos,Ceviche,Molletes,Aguachile,Caldo de res,Cecina,Machaca,Huevos rancheros,Carne asada,Tinga,Panuchos,Salbutes,Pambazo/Pambazos,Enfrijoladas,Mixiotes/Mixiote,Caldo tlalpe\xF1o,Romeritos,Chicharr\xF3n,Tortas ahogadas,Pescado a la veracruzana,Huitlacoche,Discada,Papadzules,Sopa de lima,Arrachera,Cabrito,Enmoladas,Entomatadas,Pastes,Zacahuil,Chapulines,Escamoles,Cemitas,Aporreadillo,Peneques,Tetelas,Chalupas,Molotes,Memelas,Corundas,Uchepos,Caldo de piedra,Chilpachole,Garnachas,Bocoles,Tasajo,Chilorio,Frijoles charros,Carne en su jugo,Tejuino,Pejelagarto,Manchamanteles,Queso relleno,Chilate,Pan de caz\xF3n
Gastronom\xEDa|Una especia o hierba para cocinar
Sal,Pimienta,Or\xE9gano,Canela,Cilantro,Perejil,Comino,Ajo,Laurel,Albahaca,Tomillo,Clavo,Romero,Azafr\xE1n,Jengibre,C\xFArcuma,Curry,Piment\xF3n/Paprika/P\xE1prika,Epazote,Menta/Hierbabuena,Vainilla,Nuez moscada,An\xEDs,Eneldo,Hoja santa,Mostaza,Estrag\xF3n,Salvia,Cardamomo,Achiote,Ajonjol\xED/S\xE9samo,Mejorana,Chile/Chile en polvo,Hinojo,Lavanda,Ceboll\xEDn,An\xEDs estrellado,Wasabi,Tamarindo,Sumac/Zumaque,Fenogreco,Zaatar,Garam masala,Cayena,Pimienta gorda,Hierba lim\xF3n/Zacate lim\xF3n,Amapola,Regaliz,Alcaravea,Enebro,Macis,Pipicha,P\xE1palo,Asaf\xE9tida,Nigella,Galanga,Perifollo,Ajedrea,Borraja,Lev\xEDstico,Chepil,Poleo,Pimienta de Sichuan
Deportes|Un deporte ol\xEDmpico de verano
F\xFAtbol,Nataci\xF3n,Atletismo,Baloncesto/B\xE1squetbol,Gimnasia/Gimnasia art\xEDstica,Voleibol,Tenis,Boxeo,Clavados/Saltos,Ciclismo,Taekwondo,Judo,Esgrima,B\xE9isbol,Tiro con arco,Halterofilia/Levantamiento de pesas,Lucha/Lucha grecorromana,Golf,Remo,Surf,Skateboarding/Patineta/Skate,Waterpolo/Polo acu\xE1tico,Hockey/Hockey sobre c\xE9sped,Balonmano/Handball,Triatl\xF3n,Tenis de mesa/Ping pong,B\xE1dminton,Equitaci\xF3n/H\xEDpica,Karate,Escalada,Rugby,Tiro/Tiro deportivo,Vela,Canotaje/Pirag\xFCismo,Nataci\xF3n art\xEDstica/Nado sincronizado,Voleibol de playa,Breaking/Break dance,Pentatl\xF3n moderno/Pentatl\xF3n,Softbol,Gimnasia r\xEDtmica,Marcha,BMX,Trampol\xEDn/Gimnasia en trampol\xEDn,Cr\xEDquet,Squash,Lacrosse,Flag football
Deportes|Un pa\xEDs que haya jugado un Mundial de futbol masculino
Brasil,Argentina,Alemania,M\xE9xico,Francia,Italia,Espa\xF1a,Inglaterra,Uruguay,Portugal,Holanda/Pa\xEDses Bajos,Colombia,Chile,Estados Unidos,Croacia,Jap\xF3n,B\xE9lgica,Per\xFA,Corea del Sur,Ecuador,Costa Rica,Rusia,Paraguay,Marruecos,Camer\xFAn,Nigeria,Suecia,Senegal,Suiza,Polonia,Dinamarca,Catar/Qatar,Arabia Saudita,Ghana,Sud\xE1frica,Honduras,Canad\xE1,Australia,Hungr\xEDa,Bolivia,Escocia,Turqu\xEDa,Ir\xE1n,Grecia,Panam\xE1,Egipto,Costa de Marfil,Austria,Rumania,Bulgaria,Argelia,T\xFAnez,Serbia,Irlanda,Gales,Islandia,Ucrania,Noruega,El Salvador,Hait\xED,Cuba,Jamaica,Nueva Zelanda,Corea del Norte,Rep\xFAblica Checa,Eslovaquia,Eslovenia,Checoslovaquia,Yugoslavia,Bosnia,China,Irak,Israel,Kuwait,Emiratos \xC1rabes Unidos,Angola,Togo,Trinidad y Tobago,Irlanda del Norte,Zaire/Rep\xFAblica Democr\xE1tica del Congo,Indias Orientales Neerlandesas/Indonesia,Uni\xF3n Sovi\xE9tica,Alemania Oriental/Alemania Democr\xE1tica,Cabo Verde,Curazao,Jordania,Uzbekist\xE1n
Cultura|Un juego de mesa o de cartas
Ajedrez,Monopoly/Monopolio/Turista,P\xF3ker/Poker,Uno,Damas,Domin\xF3,Loter\xEDa,Jenga,Serpientes y escaleras,Scrabble,Clue/Cluedo,Risk,Parch\xEDs/Parqu\xE9s,Adivina qui\xE9n,Backgammon,Batalla naval,Solitario,Blackjack/Veintiuno,Conqui\xE1n,Twister,Catan/Los colonos de Cat\xE1n,Damas chinas,Go,Mahjong,Canasta,Conecta 4/Cuatro en l\xEDnea,Bridge,Rummy/Rummikub,Gato/Tres en raya,Basta/Stop,Marat\xF3n,Operando/Operaci\xF3n,Brisca,Pictionary,Oca/La oca,Hombres lobo/Lobo/Mafia,Exploding Kittens,Carcassonne,Ticket to Ride/Aventureros al tren,Dixit,Mus,C\xF3digo secreto/Codenames,Baccarat,Baraja/Naipes,Calabozos y Dragones/Dungeons and Dragons/D&D,Trivial/Trivial Pursuit,Othello/Reversi,Mancala,Magic/Magic The Gathering,Tute,Truco,Stratego,Dobble,Azul,Pandemic/Pandemia,Virus,Shogi,Senet,Patolli,Wingspan,Splendor,Terraforming Mars,7 Wonders,Mastermind,Escoba,Agricola,Gloomhaven,Hex,Cranium,Coup,Hive,Euchre,Tigris y \xC9ufrates,Ur/Juego real de Ur
Cultura|Una profesi\xF3n u oficio que termine en "ista"
Dentista,Artista,Periodista,Electricista,Futbolista,Taxista,Deportista,Pianista,Guitarrista,Florista,Oculista,Economista,Baterista,Ciclista,Recepcionista,Nutricionista,Tenista,Maquillista,Violinista,Bajista,Especialista,Comentarista,Analista,Terapista,Novelista,Columnista,Dibujista,Telefonista,Trapecista,Estilista,Anestesista,Guionista,Contratista,Cuentista,Ebanista,Accionista,Caricaturista,Criminalista,Fisioterapista,Maquinista,Contrabajista,Oficinista,Basquetbolista,Beisbolista,Cronista,Ensayista,Jurista,Ling\xFCista,Malabarista,Modista,Transportista,Urbanista,Saxofonista,Flautista,Trompetista,Publicista,Paisajista,Retratista,Documentalista,Archivista,Conferencista,Alpinista,Velocista,Paracaidista,Germanista,Percusionista,Acuarelista,Bromista,Muralista,Fabulista,Internista,Ascensorista,Organista,Arpista,Violonchelista,Clarinetista,Ortopedista,Latinista,Arabista,Taxidermista,Numismatista,Tramoyista,Almacenista,Herbolista,Cartelista,Diarista,Lutista
Cultura|Algo que encuentras en una cocina
Estufa,Refrigerador/Nevera/Refri,Cuchillo,Plato,Cuchara,Sart\xE9n,Olla,Horno,Tenedor,Vaso,Microondas,Licuadora,Mesa,Fregadero/Lavabo/Tarja,Taza,Comida,Agua,Tostador/Tostadora,Cafetera,Tabla de picar/Tabla,Batidora,Trapo,Jab\xF3n,Silla,Esponja,Alacena,Sal,Servilleta/Servilletas,Colador,Esp\xE1tula,Cuchar\xF3n,Rallador,Abrelatas,Gas,Aceite,Exprimidor,Comal,Molcajete,Pelador,Sacacorchos,Campana/Campana extractora,Lavavajillas/Lavaplatos,Rodillo,Mandil/Delantal,Embudo,Tortillero,Especiero,Cacerola,Salero,Jarra,Termo,Bote de basura/Basurero,Freidora/Freidora de aire,Papel aluminio,B\xE1scula,Olla expr\xE9s/Olla de presi\xF3n,Destapador,Molde,Mortero,Tetera,Guantes/Guante,Budinera,Machacador,Batidor/Batidor de globo,Wok,Mandolina,Pinzas,Im\xE1n,Vaporera,Molinillo,Cazo,Prensa francesa,Chaira,Escurridor,Reloj,Term\xF3metro,Palillos,Descorazonador,Mezzaluna,Sif\xF3n,Extractor`;
var norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " y ").replace(/[^a-z0-9+#]+/g, " ").trim();
var sinArt = (s) => s.replace(/^(el|la|los|las|un|una|unos|unas|lo) /, "");
var L = T2.split("\n");
var RETOS = [];
for (let i = 0; i + 1 < L.length; i += 2) {
  const [tema, q] = L[i].split("|"), ix = /* @__PURE__ */ new Map(), r = [];
  const items = L[i + 1].split(",").map((x) => x.trim()).filter(Boolean);
  for (const it of items) {
    const al = it.split("/");
    if (ix.has(norm(al[0]))) continue;
    for (const a of al) {
      const k = norm(a);
      if (!ix.has(k)) ix.set(k, r.length);
      const s = sinArt(k);
      if (!ix.has(s)) ix.set(s, r.length);
    }
    r.push({ n: al[0], al, m: 0 });
  }
  r.forEach((x, k) => x.m = Math.round((30 + 970 * Math.pow(k / (r.length - 1), 0.85)) / 5) * 5);
  RETOS.push({ id: i / 2, tema, q, r, ix });
}
var dist = (a, b, max) => {
  if (Math.abs(a.length - b.length) > max) return 9;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    let mn = i;
    for (let j = 1; j <= b.length; j++) {
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      mn = Math.min(mn, c[j]);
    }
    if (mn > max) return 9;
    p = c;
  }
  return p[b.length];
};
var buscar = (R, txt) => {
  const k = norm(txt).slice(0, 60), s = sinArt(k);
  if (!s) return null;
  for (const c of [k, s, s.replace(/es$/, ""), s.replace(/s$/, ""), s + "s"]) {
    const i = R.ix.get(c);
    if (i !== void 0) return R.r[i];
  }
  const max = s.length >= 9 ? 2 : s.length >= 5 ? 1 : 0;
  if (!max) return null;
  let best = 9, bi = -1, empate = false;
  for (const [a, i] of R.ix) {
    const d = dist(s, a, max);
    if (d < best) {
      best = d;
      bi = i;
      empate = false;
    } else if (d === best && i !== bi) empate = true;
  }
  return best <= max && !empate ? R.r[bi] : null;
};

// server/games/abismo.ts
var RONDAS = 7;
var pub2 = (c, now, pid) => {
  const s = c.s, R = RETOS[s.ids[Math.max(0, s.n)]], ver = s.fase === "revela" || s.fase === "fin";
  return { k: "estado", n: s.n, de: RONDAS, fase: s.fase, falta: s.hasta - now, dur: s.dur, prof: s.prof, hist: s.hist, ...s.n >= 0 ? { tema: R.tema, q: R.q, total: R.r.length } : {}, ya: Object.keys(s.resp), mia: pid ? s.resp[pid] ?? null : null, ...ver ? { resp: s.resp, raras: s.raras, choque: s.choque } : {} };
};
var manda = (c, now) => {
  c.todos(pub2(c, now, null));
};
var abre3 = (c, now) => {
  const s = c.s;
  s.fase = "pregunta";
  s.hasta = now + s.dur;
  s.resp = {};
  s.malas = {};
  s.choque = [];
  s.raras = [];
  s.botT = {};
  for (const j of c.jug) if (j.bot) s.botT[j.pid] = now + 5e3 + Math.random() * 15e3;
  manda(c, now);
};
var cierra2 = (c, now) => {
  const s = c.s, R = RETOS[s.ids[s.n]], cuenta = {};
  for (const r of Object.values(s.resp)) cuenta[r.n] = (cuenta[r.n] ?? 0) + 1;
  for (const j of c.jug) {
    const r = s.resp[j.pid];
    let m = r?.m ?? 0;
    if (r && cuenta[r.n] > 1) {
      m = r.m = Math.round(m * 0.7 / 5) * 5;
      s.choque.push(j.pid);
    }
    s.prof[j.pid] += m;
    s.hist[j.pid].push(m);
  }
  s.raras = baraja(R.r.slice(Math.floor(R.r.length * 0.7))).slice(0, 3).sort((a, b) => a.m - b.m).map((r) => ({ n: r.n, m: r.m }));
  s.fase = "revela";
  s.hasta = now + 6500;
  manda(c, now);
};
var abismo = {
  crear(jug, op, now) {
    const todos = RETOS.map((r) => r.id);
    let ids;
    if (op.diaria) {
      let h = hash("abismo" + hoy(now));
      ids = [];
      while (ids.length < RONDAS) {
        const r = todos.splice(h % todos.length, 1)[0];
        ids.push(r);
        h = Math.imul(h ^ h >>> 13, 1597334677) >>> 0;
      }
    } else {
      const vistos = /* @__PURE__ */ new Set(), mez = baraja(todos);
      ids = mez.filter((i) => {
        const t = RETOS[i].tema;
        if (vistos.has(t)) return false;
        vistos.add(t);
        return true;
      }).slice(0, RONDAS);
      for (const i of mez) if (ids.length < RONDAS && !ids.includes(i)) ids.push(i);
    }
    return { ids, n: -1, fase: "entra", hasta: now + 3200, dur: 25e3, prof: Object.fromEntries(jug.map((j) => [j.pid, 0])), resp: {}, malas: {}, botT: {}, hist: Object.fromEntries(jug.map((j) => [j.pid, []])), raras: [], choque: [] };
  },
  msg(c, pid, m, now) {
    const s = c.s;
    if (m.k !== "resp" || s.fase !== "pregunta" || s.resp[pid] || !(pid in s.prof)) return;
    if ((s.malas[pid] ?? 0) > 25) return;
    const r = buscar(RETOS[s.ids[s.n]], String(m.t ?? ""));
    if (!r) {
      s.malas[pid] = (s.malas[pid] ?? 0) + 1;
      return c.a(pid, { k: "no", t: String(m.t).slice(0, 40) });
    }
    s.resp[pid] = { n: r.n, m: r.m, t: s.dur - (s.hasta - now) };
    c.a(pid, { k: "si", ...s.resp[pid] });
    c.todos({ k: "ya", pid });
  },
  tick(c, now) {
    const s = c.s;
    if (s.fase === "fin") return;
    if (s.fase === "pregunta") {
      const R = RETOS[s.ids[s.n]];
      for (const j of c.jug) if (j.bot && !s.resp[j.pid] && now >= s.botT[j.pid]) {
        const e = [0, 2.6, 1.5, 0.85][j.bot], r = R.r[Math.min(R.r.length - 1, Math.floor(Math.pow(Math.random(), e) * R.r.length))];
        s.resp[j.pid] = { n: r.n, m: r.m, t: 0 };
        c.todos({ k: "ya", pid: j.pid });
      }
      if (now >= s.hasta || c.jug.every((j) => s.resp[j.pid] || !j.bot && !j.ok)) return cierra2(c, now);
    }
    if (now < s.hasta) return;
    if (s.fase === "entra") {
      s.n = 0;
      abre3(c, now);
    } else if (s.fase === "revela") {
      if (s.n + 1 < RONDAS) {
        s.n++;
        abre3(c, now);
      } else {
        s.fase = "fin";
        c.fin(puestos(c.jug.map((j) => ({ pid: j.pid, pts: s.prof[j.pid] }))).map((p) => ({ ...p, mejor: p.pts })));
      }
    }
  },
  vista: (c, pid, now) => pub2(c, now, pid)
};

// server/games/bomba.ts
var import_node_fs = __toESM(require("node:fs"));
var import_node_path = __toESM(require("node:path"));
var import_node_zlib = __toESM(require("node:zlib"));

// shared/silabas.ts
var SILABAS = {
  facil: "ab ac ad ag ai aj al am an ap ar as at ba be bi bo ca ce ci co cu da de di do ea ec ed ee eg ei el em en er es et fa fi ga go gu ha he hi ia ic id ie if ig il im in io ir is it iz ja je la le li lo ma me mi mo na ne ni no ob oc ol om on or os ot pa pe pi po pu qu ra re ri ro ru sa se si so su ta te ti to tu ua uc ue ui ul un ur us va ve vi za aba ada ado ais ali amo and ant ara are ari aro arr ase ast bai bam ban bas car cas cha con das des dor dos ear eas eci eis emb emo emp enc".split(" "),
  media: "af ah aq au av ay az bu du eb ef ej eo ep a\xF1 ev ex ez fe fo fu ge gi ho hu ib ij ip iq e\xF1 iv ji jo ju lu mu nu od of og oj op oq ov ub ud ug uj um up ut vo ya ye u\xF1 zo zu \xF1a \xF1e abi abl abo abr aca ace ach aci aco ade adi adu afi aga agu aja aje ala ale all alm alo ama amb ame ami amp ana anc ane ang ani ano apa ape api apo aqu arc ard art asa asc ata ate ati ato atr ava ave aza bal bar bil bla ble bol bor bra bre bri cab cac cad cal cam can cap cat cea cen cer che chi cho chu cia cie cin cio col com cor cos cri cua cul dad dar dea dec den der dia die dis dra eab ead ean eca ece ech eco edi ega eja ela ele eli ell ema ena end ene enf eng enr ens erc ern ero err ert esi esm eta ete eti etr a\xF1a fic for fra gad gan gas gra gua gue gui har has her iad iar ice ici ico ida ido ien ies ifi iga ila ili ima imi imp inc ind ine ing ini ino int ios iqu ira iri isc ism ita iti iva jar jas jea lab lac lad lam lan lat lea lec len ler les let lic lin liz lle llo log lon lor los mad".split(" "),
  dificil: "abe abu acc acr act acu adr afa afe afo afr agi ago agr ahi aho ahu ail ain aji ajo aju alb alc ald alf alg alp als alt alu alv alz amu anj anq ans anu anz apl apr apu arb arg arl arm arn arp arq ars asf asi asm aso asp asq asu atu auc aud aus aut avi avo aya azo azu bab bac bad baj bat bea bec bel ben ber bes bet bia bic bie bin bis bit bli boc bon bos bot bro bru buc bul bur but cai caj cau cav cci ceb ced cei cel cem ceo cep ces cet ca\xF1 cic cid cif cil cim cip cir cis cit cla cle cli clo coa cob coc cod cog coh cop cot cra cre cro cru cta cti cto ctu cub cuc cud cue cum cun cup cur cus cut dab dac dai dal dam dan def del dem dep det dev dic did dif dig dil dim din dio dir dit div diz dob doc dol dom don dre dri dro duc dul dur eai eal eam eba ebe ebi ebl ebo ebr ebu ecc ecl ecr ect ecu eda ede edo edr edu eei eem een ees efa efe efi efl efr egi ego egr egu ein eje eji ejo eju elo elu eme emi emu enh eni enj enl enm eno enq enu env enz eos epa epe epi epo epr ept epu equ erb erd erf erg erm erp ers eru erv esb esd esf esg esh esl esn eso esq esr esu esv eto etu a\xF1e a\xF1i a\xF1o eva eve evi evo exa exc exi exp ext eza ezc fab fac fal fan far fas fat fec fer fes fia fie fil fin fiq fir".split(" ")
};

// server/games/bomba.ts
var dic = null;
var lista = [];
var diccionario = () => {
  if (dic) return dic;
  const f = [import_node_path.default.join(process.cwd(), "data/palabras.txt.gz"), import_node_path.default.join(__dirname, "../data/palabras.txt.gz")].find((p) => import_node_fs.default.existsSync(p));
  lista = import_node_zlib.default.gunzipSync(import_node_fs.default.readFileSync(f)).toString("utf8").split("\n");
  return dic = new Set(lista);
};
var limpia = (s) => s.toLowerCase().replace(/ñ/g, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\u0001/g, "\xF1").replace(/[^a-zñ]/g, "");
var ABC = "abcdefghijlmnopqrstuvz";
var nueva = (s) => {
  const f = s.ronda < 6 ? 0 : s.ronda < 16 ? 0.5 : 0.75, r = Math.random();
  s.sil = azar(r > f ? SILABAS.facil : r > f * 0.35 ? SILABAS.media : SILABAS.dificil);
};
var pub3 = (c, now) => ({ k: "estado", sil: c.s.sil, turno: c.s.turno, falta: c.s.hasta - now, dur: c.s.dur, vidas: c.s.vidas, bien: c.s.bien, letras: c.s.letras, ronda: c.s.ronda, fase: c.s.fase, txt: c.s.txt, solo: c.s.solo });
var sigue = (c, now, cambia) => {
  const s = c.s, v = c.jug.filter((j) => s.vidas[j.pid] > 0);
  if (v.length === 0 || !s.solo && v.length === 1) {
    s.fase = "fin";
    for (const j of v) s.muertos.push(j.pid);
    const o = [...s.muertos].reverse();
    c.todos(pub3(c, now));
    return c.fin(o.map((pid, i2) => ({ pid, pos: i2 + 1, pts: s.bien[pid], gano: i2 === 0 && (!s.solo || s.bien[pid] >= 8), mejor: s.bien[pid] })));
  }
  const i = c.jug.findIndex((j) => j.pid === s.turno);
  let k = i;
  do
    k = (k + 1) % c.jug.length;
  while (!(s.vidas[c.jug[k].pid] > 0));
  s.turno = c.jug[k].pid;
  s.ronda++;
  s.txt = "";
  if (cambia) {
    nueva(s);
    s.fallos = 0;
  }
  s.dur = Math.max(5e3, 13e3 - s.ronda * (s.solo ? 170 : 110));
  s.hasta = now + s.dur;
  const b = c.jug[k].bot;
  s.botT = b ? now + 1300 + Math.random() * [0, 7500, 5200, 3200][b] : 0;
  c.todos(pub3(c, now));
};
var acierta = (c, pid, p, now) => {
  const s = c.s;
  s.usadas.push(p);
  s.bien[pid]++;
  let vida = false;
  const l = new Set(s.letras[pid]);
  for (const x of p) if (ABC.includes(x)) l.add(x);
  if (l.size === ABC.length) {
    l.clear();
    if (s.vidas[pid] < 4) s.vidas[pid]++;
    vida = true;
  }
  s.letras[pid] = [...l].join("");
  c.todos({ k: "bien", pid, p, vida });
  sigue(c, now, true);
};
var bomba = {
  crear(jug, _op, now) {
    diccionario();
    const m = (v) => Object.fromEntries(jug.map((j) => [j.pid, v]));
    const s = { sil: "", turno: jug[jug.length - 1].pid, hasta: now + 3500, dur: 13e3, vidas: m(3), usadas: [], bien: m(0), letras: m(""), ronda: 0, fallos: 0, muertos: [], fase: "entra", botT: 0, txt: "", solo: jug.length === 1 };
    nueva(s);
    return s;
  },
  msg(c, pid, m, now) {
    const s = c.s;
    if (s.fase !== "juega" || s.turno !== pid) return;
    const p = limpia(String(m.t ?? "")).slice(0, 24);
    if (m.k === "esc") {
      s.txt = p;
      return c.todos({ k: "esc", pid, t: p });
    }
    if (m.k !== "pal" || !p) return;
    const mal = !p.includes(s.sil) ? "sil" : s.usadas.includes(p) ? "usada" : !diccionario().has(p) ? "no" : "";
    if (mal) return c.todos({ k: "mal", pid, p, por: mal });
    acierta(c, pid, p, now);
  },
  tick(c, now) {
    const s = c.s;
    if (s.fase === "fin") return;
    if (s.fase === "entra") {
      if (now >= s.hasta) {
        s.fase = "juega";
        sigue(c, now, true);
      }
      return;
    }
    const j = c.jug.find((x) => x.pid === s.turno);
    if (j?.bot && s.botT && now >= s.botT) {
      s.botT = 0;
      if (Math.random() < [0, 0.74, 0.87, 0.95][j.bot] - Math.max(0, s.ronda - 20) * 6e-3) {
        diccionario();
        const i0 = Math.floor(Math.random() * lista.length);
        for (let k = 0; k < lista.length; k++) {
          const p = lista[(i0 + k) % lista.length];
          if (p.length < 11 && p.includes(s.sil) && !s.usadas.includes(p)) return acierta(c, j.pid, p, now);
        }
      }
    }
    if (now >= s.hasta) {
      const pid = s.turno;
      s.vidas[pid]--;
      s.fallos++;
      diccionario();
      let ej = "";
      const i0 = Math.floor(Math.random() * lista.length);
      for (let k = 0; k < lista.length && !ej; k++) {
        const p = lista[(i0 + k) % lista.length];
        if (p.length < 9 && p.includes(s.sil)) ej = p;
      }
      c.todos({ k: "bum", pid, vidas: s.vidas[pid], ej });
      if (s.vidas[pid] <= 0) s.muertos.push(pid);
      sigue(c, now, s.fallos >= 2 || s.solo);
    }
  },
  sale(c, pid, now) {
    const s = c.s;
    if (s.fase === "fin" || !(s.vidas[pid] > 0)) return;
    s.vidas[pid] = 0;
    s.muertos.push(pid);
    if (s.turno === pid) sigue(c, now, true);
    else if (c.jug.filter((j) => s.vidas[j.pid] > 0).length <= 1) sigue(c, now, true);
    else c.todos(pub3(c, now));
  },
  vista: (c, _p, now) => pub3(c, now)
};

// server/salas.ts
var LOGICA = { ajedrez, carreras, cultura, abismo, bomba };
var BOTS = ["Canela", "Tuerca", "Pixel", "Do\xF1a Chispa", "Rayito", "Topo", "Clavito", "Mostaza", "Nube", "Pancho", "Lupe", "Cometa", "Biznaga", "\xD1o\xF1o", "Trueno"];
var PILS = ["caballero", "maga", "barbaro", "picaro", "encapuchada", "huesos", "nigromante", "vikingo"];
var KS = ["k_rojo", "k_azul", "k_lima", "k_rosa", "k_negro", "k_cobre", "k_oro"];
var EJ = ["sombra", "jade", "hielo", "infernal", "solar"];
var Sala = class _Sala {
  constructor(cod, juego2) {
    this.cod = cod;
    this.juego = juego2;
  }
  cod;
  juego;
  jug = [];
  cons = /* @__PURE__ */ new Map();
  esp = /* @__PURE__ */ new Map();
  lejos = /* @__PURE__ */ new Map();
  estado = "espera";
  host = "";
  s = null;
  op = {};
  res = null;
  tFin = 0;
  humanos = 0;
  toca = Date.now();
  vacia = 0;
  chat = [];
  publica = false;
  solo = false;
  get info() {
    return JUEGOS[this.juego];
  }
  get L() {
    return LOGICA[this.juego];
  }
  ctx() {
    return { s: this.s, jug: this.jug, op: this.op, todos: (m) => this.todos({ t: "g", ...m }), a: (p, m) => this.a(p, { t: "g", ...m }), fin: (p) => this.termina(p) };
  }
  todos(m) {
    const porInst = /* @__PURE__ */ new Map();
    for (const c of this.cons.values()) {
      const l = porInst.get(c.inst);
      l ? l.push(c) : porInst.set(c.inst, [c]);
    }
    for (const l of porInst.values()) grupo(l, m);
  }
  a(pid, m) {
    this.cons.get(pid)?.manda(m);
  }
  meta() {
    return { cod: this.cod, juego: this.juego, publica: this.publica, estado: this.estado, n: this.jug.length, max: this.info.max, esp: this.esp.size, host: this.jug.find((j) => j.pid === this.host)?.nombre ?? "", jug: this.jug.map((j) => ({ nombre: j.nombre, avatar: j.avatar, marco: j.marco })) };
  }
  pub() {
    return { cod: this.cod, juego: this.juego, publica: this.publica, solo: this.solo, estado: this.estado, host: this.host, op: this.op, jug: this.jug, esp: [...this.esp].map(([pid, e]) => ({ pid, ...e })), res: this.res };
  }
  avisa() {
    this.todos({ t: "sala", s: this.pub() });
  }
  entra(c, f, ver = false) {
    this.toca = Date.now();
    this.vacia = 0;
    this.cons.set(c.pid, c);
    this.lejos.delete(c.pid);
    const j = this.jug.find((x) => x.pid === c.pid);
    if (j) {
      j.ok = true;
      Object.assign(j, f, { pid: c.pid });
    } else if (!ver && this.estado === "espera" && this.jug.length < this.info.max) {
      this.esp.delete(c.pid);
      this.jug.push({ ...f, bot: 0, ok: true, listo: false });
    } else this.esp.set(c.pid, { nombre: f.nombre, avatar: f.avatar });
    if (!this.jug.some((x) => x.pid === this.host && !x.bot)) this.host = this.jug.find((x) => !x.bot)?.pid ?? c.pid;
    this.avisa();
    this.a(c.pid, { t: "chats", l: this.chat.slice(-30) });
    if (this.s) this.a(c.pid, { t: "juego", v: this.L.vista(this.ctx(), j ? c.pid : null, Date.now()) });
  }
  /** Se cayó la conexión: se le guarda el lugar un momento. */
  cae(pid) {
    this.cons.delete(pid);
    const j = this.jug.find((x) => x.pid === pid);
    if (j) {
      j.ok = false;
      this.lejos.set(pid, Date.now());
      this.avisa();
    } else if (this.esp.delete(pid)) this.avisa();
  }
  sale(pid) {
    this.cons.delete(pid);
    this.lejos.delete(pid);
    this.esp.delete(pid);
    const i = this.jug.findIndex((x) => x.pid === pid);
    if (i >= 0) {
      if (this.estado === "juega") {
        this.jug[i].ok = false;
        this.L.sale?.(this.ctx(), pid, Date.now());
      }
      if (this.estado !== "juega") this.jug.splice(i, 1);
    }
    if (this.host === pid) this.host = this.jug.find((x) => !x.bot && x.ok)?.pid ?? [...this.esp.keys()][0] ?? "";
    this.avisa();
  }
  bot(nivel) {
    if (this.estado === "juega" || this.jug.length >= this.info.max) return;
    const usados = new Set(this.jug.map((j) => j.nombre)), nombre = azar(BOTS.filter((b) => !usados.has(b))), n2 = Math.max(1, Math.min(3, nivel | 0 || 2)), pil = PILS.filter((p) => !this.jug.some((j) => j.eq.piloto === p));
    this.jug.push({ pid: "bot-" + Math.random().toString(36).slice(2, 9), nombre, avatar: azar(AVATARES).id, marco: "m_liso", nivel: n2 * 5, trofeos: n2 * 260, bot: n2, ok: true, listo: true, eq: { ejercito: azar(EJ), piloto: azar(pil.length ? pil : PILS), kart: azar(KS) } });
  }
  empieza() {
    if (this.estado === "juega") return "";
    this.jug = this.jug.filter((j) => j.bot || j.ok);
    if (this.jug.length < this.info.min) return `Faltan jugadores: m\xEDnimo ${this.info.min}. Puedes a\xF1adir un bot.`;
    this.estado = "juega";
    this.res = null;
    this.humanos = this.jug.filter((j) => !j.bot).length;
    this.toca = Date.now();
    this.s = this.L.crear(this.jug, this.op, Date.now());
    this.avisa();
    for (const pid of this.cons.keys()) this.a(pid, { t: "juego", nuevo: true, v: this.L.vista(this.ctx(), this.jug.some((j) => j.pid === pid) ? pid : null, Date.now()) });
    return "";
  }
  termina(p) {
    if (this.estado !== "juega") return;
    this.estado = "fin";
    this.tFin = Date.now();
    const n2 = this.jug.length, UMB = { ajedrez: 0, carreras: 1, cultura: 5e3, abismo: 2800, bomba: 8 };
    if (n2 === 1) p[0].gano = p[0].pts >= UMB[this.juego];
    const empate = n2 > 1 && p.every((x) => x.pos === 1) && !p.some((x) => x.gano);
    this.res = p.map((x) => {
      const j = this.jug.find((q) => q.pid === x.pid);
      return { ...x, nombre: j.nombre, avatar: j.avatar, marco: j.marco, bot: j.bot };
    });
    for (const x of p) {
      const j = this.jug.find((q) => q.pid === x.pid);
      if (j && !j.bot) this.a(j.pid, { t: "_premio", d: { juego: this.juego, pos: x.pos, n: n2, gano: x.gano, empate, pts: x.pts, mejor: x.mejor, humanos: this.humanos, bot: Math.max(0, ...this.jug.map((q) => q.bot)), publica: this.publica, solo: n2 === 1, diaria: !!this.op.diaria && n2 === 1 && this.op.dia === hoy() } });
    }
    this.jug.forEach((j) => j.listo = false);
    this.avisa();
  }
  tick(now) {
    for (const [pid, t] of this.lejos) if (now - t > (this.estado === "juega" ? 3e4 : 12e3)) this.sale(pid);
    if (this.estado === "juega" && this.s) try {
      this.L.tick?.(this.ctx(), now);
    } catch (e) {
      console.error("tick", this.juego, e);
    }
    if (!this.cons.size) this.vacia ||= now;
    else this.vacia = 0;
  }
  get muerta() {
    return this.vacia > 0 && Date.now() - this.vacia > 45e3;
  }
  exporta() {
    return { cod: this.cod, juego: this.juego, jug: this.jug, estado: this.estado, host: this.host, s: this.s, op: this.op, res: this.res, humanos: this.humanos, chat: this.chat.slice(-30), publica: this.publica, solo: this.solo };
  }
  static importa(d) {
    const s = new _Sala(d.cod, d.juego);
    Object.assign(s, d);
    const n2 = Date.now();
    for (const j of s.jug) if (!j.bot) {
      j.ok = false;
      s.lejos.set(j.pid, n2);
    }
    s.vacia = 0;
    s.toca = n2;
    return s;
  }
};
var grupo = (l, m) => {
  for (const c of l) c.manda(m);
};
var ponGrupo = (f) => {
  grupo = f;
};

// server/index.ts
var salas = /* @__PURE__ */ new Map();
var clis = /* @__PURE__ */ new Set();
var porPid = /* @__PURE__ */ new Map();
var crudo = (c, s) => {
  if (c.ws.readyState === 1) c.ws.send(s);
};
var pubInst = (inst, m) => redis?.publish("i:" + inst, JSON.stringify(m)).catch(() => {
});
ponGrupo((l, m) => {
  if (l[0].inst !== INST) {
    pubInst(l[0].inst, { k: "out", pids: l.map((c) => c.pid), m });
    return;
  }
  const s = JSON.stringify(m);
  for (const c of l) crudo(c, s);
});
var lejana = (pid, inst) => ({ pid, inst, manda: (m) => pubInst(inst, { k: "out", pids: [pid], m }) });
if (redisSub) {
  redisSub.subscribe("i:" + INST).catch(() => {
  });
  redisSub.on("message", (_c, txt) => {
    const d = JSON.parse(txt);
    if (d.k === "out") for (const pid of d.pids) {
      const c = porPid.get(pid);
      if (!c) continue;
      if (d.m.t === "_premio") premia(c, d.m.d);
      else {
        if (d.m.t === "sala") c.lejana = d.de ?? c.lejana;
        crudo(c, JSON.stringify(d.m));
      }
    }
    else if (d.k === "in") {
      const s = salas.get(d.cod);
      if (s) enSala(s, lejana(d.pid, d.inst), d.f, d.m);
      else pubInst(d.inst, { k: "out", pids: [d.pid], m: { t: "nosala" } });
    } else if (d.k === "adopta") {
      const s = Sala.importa(d.s);
      salas.set(s.cod, s);
      for (const pid of d.pids) {
        const c = porPid.get(pid);
        if (c) {
          c.lejana = "";
          c.sala = s.cod;
          s.entra(c, asiento(c.p), d.esp.includes(pid));
        }
      }
      publica();
    }
  });
}
var tPub = 0;
var publica = (forzar = false) => {
  if (!redis || !forzar && Date.now() - tPub < 12e3) return;
  tPub = Date.now();
  if (!salas.size) return;
  const m = redis.pipeline();
  m.hset("lobby", INST, JSON.stringify({ t: Date.now(), on: clis.size, l: [...salas.values()].filter((s) => s.publica && s.cons.size).map((s) => s.meta()) }));
  for (const s of salas.values()) if (s.cons.size) m.set("s:" + s.cod, JSON.stringify({ inst: INST, t: Date.now(), d: s.exporta() }), "EX", 120);
  m.exec().catch(() => {
  });
};
var lobbyCache = { t: 0, l: [], on: 0 };
var lobby = async () => {
  const mias = [...salas.values()].filter((s) => s.publica && s.cons.size).map((s) => s.meta());
  if (redis && Date.now() - lobbyCache.t > 6e3) {
    lobbyCache.t = Date.now();
    let l = [], on = 0;
    try {
      const h = await redis.hgetall("lobby");
      for (const [i, v] of Object.entries(h)) {
        const d = JSON.parse(v);
        if (Date.now() - d.t > 4e4) {
          redis.hdel("lobby", i).catch(() => {
          });
          continue;
        }
        if (i !== INST) {
          l.push(...d.l);
          on += d.on;
        }
      }
    } catch {
    }
    lobbyCache.l = l;
    lobbyCache.on = on;
  }
  return { t: "lobby", on: clis.size + lobbyCache.on, l: [...mias, ...lobbyCache.l] };
};
var asiento = (p) => ({ pid: p.id, nombre: p.nombre, avatar: p.avatar, marco: p.marco, nivel: nivelDe(p.xp).nivel, trofeos: p.trofeos, eq: p.equipo });
var mandaPerfil = (c, extra = {}) => c.manda({ t: "perfil", p: c.p, ficha: sella(c.p), ...extra });
var premia = (c, d) => {
  const p = c.p;
  if (!p) return;
  alDia(p);
  const n0 = nivelDe(p.xp).nivel, l0 = ligaDe(p.trofeos), st = p.stats[d.juego] ??= { j: 0, g: 0, mejor: 0 };
  if (!d.abandono) st.j++;
  if (d.gano) st.g++;
  const record = (d.mejor ?? 0) > st.mejor;
  if (record) st.mejor = d.mejor;
  let tr = 0;
  if (d.humanos >= 2) {
    tr = d.empate ? 5 : Math.round(30 - 48 * (d.pos - 1) / Math.max(1, d.n - 1));
    if (tr < 0) tr = Math.round(tr * l0.pierde);
    else if (!d.publica) tr = Math.ceil(tr * 0.6);
  } else if (d.gano && p.trofeos < TOPE_BOTS) tr = d.solo ? 6 : [0, 6, 10, 16][d.bot];
  tr = Math.max(-p.trofeos, tr);
  if (d.humanos < 2) tr = Math.min(tr, TOPE_BOTS - p.trofeos);
  p.trofeos += tr;
  p.maxTrofeos = Math.max(p.maxTrofeos, p.trofeos);
  const desempeno = d.solo ? d.gano ? 1 : 0.4 : 1 - (d.pos - 1) / Math.max(1, d.n), k = d.humanos >= 2 ? 1.5 : 1;
  let xp = d.abandono ? 0 : Math.round((20 + 40 * desempeno + (d.gano ? 20 : 0)) * k), mo = d.abandono ? 0 : Math.round((8 + 18 * desempeno + (d.gano ? 14 : 0)) * k);
  const cumplidas = [];
  if (!d.abandono) for (const m of misionesDe(p.dia)) {
    if (m.juego && m.juego !== d.juego) continue;
    const a = p.misiones[m.id] ?? 0;
    let v = a;
    if (m.tipo === "juega") v++;
    else if (m.tipo === "gana") v += +d.gano;
    else if (m.tipo === "gente") v += +(d.humanos >= 2);
    else {
      const k2 = "x_" + d.juego;
      if (!p.misiones[k2]) {
        p.misiones[k2] = 1;
        v++;
      }
    }
    p.misiones[m.id] = Math.min(m.meta, v);
    if (p.misiones[m.id] >= m.meta && !p.cobradas.includes(m.id)) {
      p.cobradas.push(m.id);
      xp += m.xp;
      mo += m.monedas;
      cumplidas.push(m.texto);
    }
  }
  p.xp += xp;
  const n1 = nivelDe(p.xp).nivel;
  for (let i = n0; i < n1; i++) mo += 60 + i * 10;
  p.monedas += mo;
  p.ptsSemana += Math.max(0, tr) + Math.round(xp / 10);
  const logros = LOGROS.filter((l) => !p.logros.includes(l.id) && l.ok(p));
  for (const l of logros) {
    p.logros.push(l.id);
    p.monedas += l.monedas;
    mo += l.monedas;
  }
  if (d.gano && !d.abandono) marca("g:" + d.juego, p.id, 1, "suma");
  let diaria = false;
  if (d.diaria && p.diaria !== hoy()) {
    p.diaria = hoy();
    diaria = true;
    marca("dia:" + hoy(), p.id, d.pts, "max", 86400 * 3);
  }
  const l1 = ligaDe(p.trofeos);
  guardaPerfil(p);
  mandaPerfil(c, { premio: { ...d, tr, xp, mo, nivel: n1 > n0 ? n1 : 0, liga: l1.i > l0.i ? l1.id : "", baja: l1.i < l0.i ? l1.id : "", div: l1.etiqueta !== l0.etiqueta ? l1.etiqueta : "", logros: logros.map((l) => l.id), cumplidas, record, diaria, xpNivel: xpDeNivel(n1) } });
};
var LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
var codigo = () => {
  let c;
  do
    c = Array.from({ length: 4 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join("");
  while (salas.has(c));
  return c;
};
var limpiaOp = (o) => {
  const r = {};
  if (o && typeof o === "object") {
    for (const k of ["min", "color", "nivel", "pista", "vueltas", "n", "cats", "diaria"]) if (k in o) r[k] = k === "cats" ? Array.isArray(o[k]) ? o[k].slice(0, 20).map(String) : [] : typeof o[k] === "object" ? void 0 : o[k];
  }
  if (r.diaria) r.dia = hoy();
  return r;
};
var fuera = (c, abandono = true) => {
  if (c.lejana) pubInst(c.lejana, { k: "in", cod: c.sala, pid: c.pid, inst: INST, m: { t: "salir" } });
  else {
    const s = salas.get(c.sala);
    if (s) saleDe(s, c, abandono);
  }
  c.sala = c.lejana = "";
};
var saleDe = (s, c, castiga) => {
  if (castiga && s.estado === "juega" && s.humanos >= 2 && s.jug.some((j) => j.pid === c.pid)) {
    const m = { t: "_premio", d: { juego: s.juego, pos: s.jug.length, n: s.jug.length, gano: false, empate: false, pts: 0, humanos: s.humanos, bot: 0, publica: s.publica, solo: false, abandono: true } };
    c.inst === INST ? premia(c, m.d) : c.manda(m);
  }
  s.sale(c.pid);
};
var entra = async (c, cod, ver) => {
  cod = cod.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
  if (c.sala && c.sala !== cod) fuera(c);
  let s = salas.get(cod);
  if (!s && redis) {
    const j = await redis.get("s:" + cod).catch(() => null), d = j ? JSON.parse(j) : null;
    if (d && d.inst !== INST && Date.now() - d.t < 4e4) {
      c.sala = cod;
      c.lejana = d.inst;
      pubInst(d.inst, { k: "in", cod, pid: c.pid, inst: INST, f: asiento(c.p), m: { t: "entra", ver } });
      return;
    }
    if (d) {
      s = Sala.importa(d.d);
      salas.set(cod, s);
    }
  }
  if (!s) {
    c.sala = "";
    return c.manda({ t: "nosala" });
  }
  c.sala = cod;
  c.lejana = "";
  s.entra(c, asiento(c.p), ver);
  publica();
};
var enSala = (s, c, f, m) => {
  s.toca = Date.now();
  const soy = s.host === c.pid;
  switch (m.t) {
    case "entra":
      return s.entra(c, f, m.ver);
    case "cae":
      return s.cae(c.pid);
    case "salir":
      return saleDe(s, c, true);
    case "g":
      if (s.estado === "juega" && s.s) s.L.msg?.(s.ctx(), c.pid, m, Date.now());
      return;
    case "reac":
      return s.todos({ t: "reac", pid: c.pid, e: m.e });
    case "chat": {
      const x = { pid: c.pid, n: m.n, m: m.m };
      s.chat.push(x);
      if (s.chat.length > 40) s.chat.shift();
      return s.todos({ t: "chat", ...x });
    }
    case "listo": {
      const j = s.jug.find((x) => x.pid === c.pid);
      if (j) {
        j.listo = !j.listo;
        s.avisa();
      }
      return;
    }
    case "sentar": {
      if (s.estado === "juega") return;
      const i = s.jug.findIndex((x) => x.pid === c.pid);
      if (i >= 0) {
        const [j] = s.jug.splice(i, 1);
        s.esp.set(c.pid, { nombre: j.nombre, avatar: j.avatar });
      } else if (s.jug.length < s.info.max) {
        s.esp.delete(c.pid);
        s.jug.push({ ...f, bot: 0, ok: true, listo: false });
      }
      return s.avisa();
    }
    case "op":
      if (soy && s.estado !== "juega") {
        Object.assign(s.op, limpiaOp(m.op));
        if ("publica" in m) s.publica = !!m.publica;
        s.avisa();
      }
      return;
    case "bot":
      if (soy && s.estado !== "juega") {
        if (m.quita) s.jug = s.jug.filter((j) => !(j.bot && j.pid === m.quita));
        else if (m.sube) {
          const j = s.jug.find((x) => x.pid === m.sube && x.bot);
          if (j) {
            j.bot = j.bot % 3 + 1;
            j.nivel = j.bot * 5;
            j.trofeos = j.bot * 260;
          }
        } else s.bot(m.nivel);
        s.avisa();
      }
      return;
    case "saca":
      if (soy && m.pid !== c.pid && s.estado !== "juega") {
        s.a(m.pid, { t: "fuera" });
        s.sale(m.pid);
      }
      return;
    case "iniciar":
      if (soy) {
        const e = s.empieza();
        if (e) c.manda({ t: "aviso", m: e });
      }
      return;
  }
};
var maneja = async (c, m) => {
  if (m.t === "hola") {
    let p2 = m.ficha ? abreFicha(m.ficha) : null;
    if (p2) {
      const r = await leePerfil(p2.id);
      if (r && r.rev > p2.rev) p2 = r;
    }
    if (!p2) {
      if (!m.nombre) return c.manda({ t: "quien" });
      p2 = nuevoPerfil(m.nombre);
    }
    const otra = porPid.get(p2.id);
    if (otra && otra !== c) {
      otra.manda({ t: "otra" });
      otra.p = null;
      setTimeout(() => otra.ws.close(4001), 100);
    }
    c.p = p2;
    c.pid = p2.id;
    porPid.set(p2.id, c);
    const bono = alDia(p2);
    await guardaPerfil(p2);
    mandaPerfil(c, { bono, racha: p2.racha, fijo: !!redis });
    if (m.sala) await entra(c, m.sala, !!m.ver);
    return;
  }
  const p = c.p;
  if (!p) return;
  switch (m.t) {
    case "lobby":
      c.lobby = !!m.ver;
      if (c.lobby) c.manda(await lobby());
      return;
    case "crear": {
      if (!(m.juego in JUEGOS)) return;
      fuera(c);
      const s = new Sala(codigo(), m.juego);
      s.publica = !!m.publica && !m.solo;
      s.solo = !!m.solo;
      s.op = limpiaOp(m.op);
      salas.set(s.cod, s);
      c.sala = s.cod;
      s.host = c.pid;
      s.entra(c, asiento(p));
      const nb = Math.max(0, Math.min(JUEGOS[s.juego].max - 1, m.bots | 0));
      for (let i = 0; i < nb; i++) s.bot(m.nivel);
      if (m.ya) s.empieza();
      else s.avisa();
      publica(true);
      return;
    }
    case "rapida": {
      if (!(m.juego in JUEGOS)) return;
      const l = (await lobby()).l.filter((x) => x.juego === m.juego && x.estado === "espera" && x.n < x.max && x.cod !== c.sala).sort((a, b) => b.n - a.n);
      if (l.length) return entra(c, l[0].cod, false);
      return maneja(c, { t: "crear", juego: m.juego, publica: true, op: {} });
    }
    case "unir":
      return entra(c, String(m.cod ?? ""), !!m.ver);
    case "salir":
      fuera(c);
      return;
    case "rank": {
      const k = m.k === "dia" ? "dia:" + hoy() : m.k === "semana" ? "sem:" + p.semana : m.k === "liga" ? "liga" : m.k in JUEGOS ? "g:" + m.k : "liga";
      return c.manda({ t: "rank", k: m.k, ...await top(k, p.id) });
    }
    case "comprar": {
      const i = CATALOGO.get(m.id);
      if (!i || tiene(p, i.id)) return;
      if (nivelDe(p.xp).nivel < i.nivel) return c.manda({ t: "aviso", m: `Se desbloquea en el nivel ${i.nivel}` });
      if (p.monedas < i.precio) return c.manda({ t: "aviso", m: `Te faltan ${i.precio - p.monedas} monedas` });
      p.monedas -= i.precio;
      p.items.push(i.id);
      equipa(p, i);
      await guardaPerfil(p);
      return mandaPerfil(c, { compra: i.id });
    }
    case "equipar": {
      const i = CATALOGO.get(m.id);
      if (!i || !tiene(p, i.id)) return;
      equipa(p, i);
      await guardaPerfil(p);
      mandaPerfil(c);
      refresca(c);
      return;
    }
    case "nombre": {
      const n2 = limpiaNombre(m.n);
      if (n2.length < 2) return;
      p.nombre = n2;
      await guardaPerfil(p);
      mandaPerfil(c);
      refresca(c);
      return;
    }
    case "ping":
      return c.manda({ t: "pong", x: m.x, now: Date.now() });
  }
  if (!c.sala) return;
  if (m.t === "reac") {
    const r = REACCIONES.find((x) => x.id === m.e);
    if (!r || !tiene(p, r.id) || Date.now() - c.tReac < 250) return;
    c.tReac = Date.now();
    m = { t: "reac", e: r.valor };
  }
  if (m.t === "chat") {
    const x = String(m.m ?? "").replace(new RegExp("\\p{C}", "gu"), "").trim().slice(0, 140);
    if (!x || Date.now() - c.tChat < 600) return;
    c.tChat = Date.now();
    m = { t: "chat", m: x, n: p.nombre };
  }
  if (["entra", "cae"].includes(m.t)) return;
  if (c.lejana) pubInst(c.lejana, { k: "in", cod: c.sala, pid: c.pid, inst: INST, f: asiento(p), m });
  else {
    const s = salas.get(c.sala);
    if (s) enSala(s, c, asiento(p), m);
    else c.manda({ t: "nosala" });
  }
};
var equipa = (p, i) => {
  if (i.tipo === "avatar") p.avatar = i.id;
  else if (i.tipo === "marco") p.marco = i.id;
  else if (i.tipo === "ejercito" || i.tipo === "piloto" || i.tipo === "kart") p.equipo[i.tipo] = i.id;
};
var refresca = (c) => {
  const s = salas.get(c.sala), j = s?.jug.find((x) => x.pid === c.pid);
  if (s && j && s.estado !== "juega") {
    Object.assign(j, asiento(c.p));
    s.avisa();
  }
};
var server = import_node_http.default.createServer((req, res) => {
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify({ ok: true, salas: salas.size, en: clis.size, base: !!redis }));
});
var wss = new import_websocket_server.default({ server, maxPayload: 16 * 1024 });
wss.on("connection", (ws) => {
  const c = { ws, pid: "", inst: INST, p: null, sala: "", lejana: "", lobby: false, ficha: 60, tChat: 0, tReac: 0, viva: true, manda: (m) => {
    if (m.t === "_premio") premia(c, m.d);
    else crudo(c, JSON.stringify(m));
  } };
  clis.add(c);
  reloj();
  let cola = Promise.resolve();
  ws.on("message", (d) => {
    if (--c.ficha < 0) return;
    let m;
    try {
      m = JSON.parse(String(d));
    } catch {
      return;
    }
    if (!m || typeof m !== "object") return;
    cola = cola.then(() => maneja(c, m)).catch((e) => console.error("msg", m.t, e));
  });
  ws.on("close", () => {
    clis.delete(c);
    if (porPid.get(c.pid) === c) {
      porPid.delete(c.pid);
      if (c.lejana) pubInst(c.lejana, { k: "in", cod: c.sala, pid: c.pid, inst: INST, m: { t: "cae" } });
      else {
        const s = salas.get(c.sala);
        if (s && s.cons.get(c.pid) === c) {
          s.cae(c.pid);
          muda(s);
        }
      }
    }
  });
  ws.on("error", () => {
  });
});
var muda = (s) => {
  if (!redis || !s.cons.size || [...s.cons.values()].some((c) => c.inst === INST)) return;
  const inst = [...s.cons.values()][0].inst, pids = [...s.cons.keys()];
  salas.delete(s.cod);
  pubInst(inst, { k: "adopta", s: s.exporta(), pids, esp: [...s.esp.keys()] });
};
var rel = null;
var n = 0;
var reloj = () => {
  rel ??= setInterval(() => {
    n++;
    const now = Date.now();
    for (const c of clis) c.ficha = Math.min(90, c.ficha + 3);
    for (const s of salas.values()) {
      s.tick(now);
      if (s.muerta) {
        salas.delete(s.cod);
        redis?.del("s:" + s.cod).catch(() => {
        });
      }
    }
    if (n % 40 === 0) {
      publica();
      const l = [...clis].filter((c) => c.lobby && !c.sala);
      if (l.length) lobby().then((m) => {
        const s = JSON.stringify(m);
        for (const c of l) crudo(c, s);
      });
    }
    if (!clis.size && !salas.size) {
      clearInterval(rel);
      rel = null;
    }
  }, 50);
};
if (process.env.PUERTO) server.listen(+process.env.PUERTO, () => console.log("ws en", process.env.PUERTO));
var index_default = server;
/*! Bundled license information:

chess.js/dist/cjs/chess.js:
  (**
   * @license
   * Copyright (c) 2025, Jeff Hlywa (jhlywa@gmail.com)
   * All rights reserved.
   *
   * Redistribution and use in source and binary forms, with or without
   * modification, are permitted provided that the following conditions are met:
   *
   * 1. Redistributions of source code must retain the above copyright notice,
   *    this list of conditions and the following disclaimer.
   * 2. Redistributions in binary form must reproduce the above copyright notice,
   *    this list of conditions and the following disclaimer in the documentation
   *    and/or other materials provided with the distribution.
   *
   * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
   * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
   * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
   * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
   * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
   * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
   * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
   * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
   * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
   * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
   * POSSIBILITY OF SUCH DAMAGE.
   *)
*/
