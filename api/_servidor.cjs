"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf, __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e2) {
    throw mod = 0, e2;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: !0 });
}, __copyProps = (to, from, except, desc) => {
  if (from && typeof from == "object" || typeof from == "function")
    for (let key of __getOwnPropNames(from))
      !__hasOwnProp.call(to, key) && key !== except && __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: !0 }) : target,
  mod
)), __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: !0 }), mod);

// node_modules/ws/lib/constants.js
var require_constants = __commonJS({
  "node_modules/ws/lib/constants.js"(exports2, module2) {
    "use strict";
    var BINARY_TYPES = ["nodebuffer", "arraybuffer", "fragments"], hasBlob = typeof Blob < "u";
    hasBlob && BINARY_TYPES.push("blob");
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
    var { websocketMask, websocketUnmask } = require("http"), {
      types: { isAnyArrayBuffer }
    } = require("util"), { EMPTY_BUFFER } = require_constants(), FastBuffer = Buffer[Symbol.species];
    function concat(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) return list[0];
      let target = Buffer.allocUnsafe(totalLength), offset = 0;
      for (let i = 0; i < list.length; i++) {
        let buf = list[i];
        target.set(buf, offset), offset += buf.length;
      }
      return offset < totalLength ? new FastBuffer(target.buffer, target.byteOffset, offset) : target;
    }
    function concatSlow(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) {
        let buf = list[0];
        if (buf.length === buf.buffer.byteLength) return buf;
        let target2 = Buffer.allocUnsafeSlow(buf.length);
        return target2.set(buf), target2;
      }
      let target = Buffer.allocUnsafeSlow(totalLength), offset = 0;
      for (let i = 0; i < list.length; i++) {
        let buf = list[i];
        target.set(buf, offset), offset += buf.length;
      }
      return offset < totalLength ? new FastBuffer(target.buffer, target.byteOffset, offset) : target;
    }
    function _mask(source, mask, output, offset, length) {
      for (let i = 0; i < length; i++)
        output[offset + i] = source[i] ^ mask[i & 3];
    }
    function _unmask(buffer, mask) {
      for (let i = 0; i < buffer.length; i++)
        buffer[i] ^= mask[i & 3];
    }
    function toArrayBuffer(buf) {
      return buf.length === buf.buffer.byteLength ? buf.buffer : buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
    }
    function toBuffer(data) {
      if (toBuffer.readOnly = !0, Buffer.isBuffer(data)) return data;
      let buf;
      return isAnyArrayBuffer(data) ? buf = new FastBuffer(data) : ArrayBuffer.isView(data) ? buf = new FastBuffer(data.buffer, data.byteOffset, data.byteLength) : (buf = Buffer.from(data), toBuffer.readOnly = !1), buf;
    }
    module2.exports = {
      concat,
      concatSlow,
      mask: _mask,
      toArrayBuffer,
      toBuffer,
      unmask: _unmask
    };
    if (websocketMask)
      module2.exports.mask = function(source, mask, output, offset, length) {
        length < 24 ? _mask(source, mask, output, offset, length) : websocketMask(source, mask, output, offset, length);
      }, module2.exports.unmask = function(buffer, mask) {
        buffer.length < 24 ? _unmask(buffer, mask) : websocketUnmask(buffer, mask);
      };
    else if (!process.env.WS_NO_BUFFER_UTIL)
      try {
        let bufferUtil = require("bufferutil");
        module2.exports.mask = function(source, mask, output, offset, length) {
          length < 48 ? _mask(source, mask, output, offset, length) : bufferUtil.mask(source, mask, output, offset, length);
        }, module2.exports.unmask = function(buffer, mask) {
          buffer.length < 32 ? _unmask(buffer, mask) : bufferUtil.unmask(buffer, mask);
        };
      } catch {
      }
  }
});

// node_modules/ws/lib/limiter.js
var require_limiter = __commonJS({
  "node_modules/ws/lib/limiter.js"(exports2, module2) {
    "use strict";
    var kDone = /* @__PURE__ */ Symbol("kDone"), kRun = /* @__PURE__ */ Symbol("kRun"), Limiter = class {
      /**
       * Creates a new `Limiter`.
       *
       * @param {Number} [concurrency=Infinity] The maximum number of jobs allowed
       *     to run concurrently
       */
      constructor(concurrency) {
        this[kDone] = () => {
          this.pending--, this[kRun]();
        }, this.concurrency = concurrency || 1 / 0, this.jobs = [], this.pending = 0;
      }
      /**
       * Adds a job to the queue.
       *
       * @param {Function} job The job to run
       * @public
       */
      add(job) {
        this.jobs.push(job), this[kRun]();
      }
      /**
       * Removes a job from the queue and runs it if possible.
       *
       * @private
       */
      [kRun]() {
        if (this.pending !== this.concurrency && this.jobs.length) {
          let job = this.jobs.shift();
          this.pending++, job(this[kDone]);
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
    var zlib3 = require("zlib"), bufferUtil = require_buffer_util(), Limiter = require_limiter(), { kStatusCode, NOOP } = require_constants(), FastBuffer = Buffer[Symbol.species], TRAILER = Buffer.from([0, 0, 255, 255]), kPerMessageDeflate = /* @__PURE__ */ Symbol("permessage-deflate"), kTotalLength = /* @__PURE__ */ Symbol("total-length"), kCallback = /* @__PURE__ */ Symbol("callback"), kBuffers = /* @__PURE__ */ Symbol("buffers"), windowBitsRegex = /^(?:[89]|1[0-5])$/, zlibLimiter, PerMessageDeflate2 = class {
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
        if (this._options = options || {}, this._threshold = this._options.threshold !== void 0 ? this._options.threshold : 1024, this._maxPayload = this._options.maxPayload | 0, this._isServer = !!this._options.isServer, this._deflate = null, this._inflate = null, this.params = null, !zlibLimiter) {
          let concurrency = this._options.concurrencyLimit !== void 0 ? this._options.concurrencyLimit : 10;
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
        let params = {};
        return this._options.serverNoContextTakeover && (params.server_no_context_takeover = !0), this._options.clientNoContextTakeover && (params.client_no_context_takeover = !0), this._options.serverMaxWindowBits && (params.server_max_window_bits = this._options.serverMaxWindowBits), this._options.clientMaxWindowBits ? params.client_max_window_bits = this._options.clientMaxWindowBits : this._options.clientMaxWindowBits == null && (params.client_max_window_bits = !0), params;
      }
      /**
       * Accept an extension negotiation offer/response.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Object} Accepted configuration
       * @public
       */
      accept(configurations) {
        return configurations = this.normalizeParams(configurations), this.params = this._isServer ? this.acceptAsServer(configurations) : this.acceptAsClient(configurations), this.params;
      }
      /**
       * Releases all resources used by the extension.
       *
       * @public
       */
      cleanup() {
        if (this._inflate && (this._inflate.close(), this._inflate = null), this._deflate) {
          let callback = this._deflate[kCallback];
          this._deflate.close(), this._deflate = null, callback && callback(
            new Error(
              "The deflate stream was closed while data was being processed"
            )
          );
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
        let opts = this._options, accepted = offers.find((params) => !(opts.serverNoContextTakeover === !1 && params.server_no_context_takeover || params.server_max_window_bits && (opts.serverMaxWindowBits === !1 || typeof opts.serverMaxWindowBits == "number" && opts.serverMaxWindowBits > params.server_max_window_bits) || typeof opts.clientMaxWindowBits == "number" && (typeof params.client_max_window_bits == "number" ? opts.clientMaxWindowBits > params.client_max_window_bits : !params.client_max_window_bits)));
        if (!accepted)
          throw new Error("None of the extension offers can be accepted");
        return opts.serverNoContextTakeover && (accepted.server_no_context_takeover = !0), opts.clientNoContextTakeover && (accepted.client_no_context_takeover = !0), typeof opts.serverMaxWindowBits == "number" && (accepted.server_max_window_bits = opts.serverMaxWindowBits), typeof opts.clientMaxWindowBits == "number" ? accepted.client_max_window_bits = opts.clientMaxWindowBits : (accepted.client_max_window_bits === !0 || opts.clientMaxWindowBits === !1) && delete accepted.client_max_window_bits, accepted;
      }
      /**
       * Accept the extension negotiation response.
       *
       * @param {Array} response The extension negotiation response
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsClient(response) {
        if (response.length > 1)
          throw new Error("Multiple extension negotiation responses");
        let params = response[0];
        if (!params.client_no_context_takeover)
          this._options.clientNoContextTakeover && (params.client_no_context_takeover = !0);
        else if (this._options.clientNoContextTakeover === !1)
          throw new Error('Unexpected parameter "client_no_context_takeover"');
        if (this._options.serverNoContextTakeover && !params.server_no_context_takeover)
          throw new Error('Missing parameter "server_no_context_takeover"');
        if (!params.client_max_window_bits)
          typeof this._options.clientMaxWindowBits == "number" && (params.client_max_window_bits = this._options.clientMaxWindowBits);
        else if (this._options.clientMaxWindowBits === !1 || typeof this._options.clientMaxWindowBits == "number" && params.client_max_window_bits > this._options.clientMaxWindowBits)
          throw new Error(
            'Unexpected or invalid parameter "client_max_window_bits"'
          );
        if (typeof this._options.serverMaxWindowBits == "number" && (!params.server_max_window_bits || params.server_max_window_bits > this._options.serverMaxWindowBits))
          throw new Error('Missing or invalid parameter "server_max_window_bits"');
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
        return configurations.forEach((params) => {
          Object.keys(params).forEach((key) => {
            let value = params[key];
            if (value.length > 1)
              throw new Error(`Parameter "${key}" must have only a single value`);
            if (value = value[0], key === "client_max_window_bits") {
              if (value !== !0) {
                if (!windowBitsRegex.test(value))
                  throw new TypeError(
                    `Invalid value for parameter "${key}": ${value}`
                  );
                value = +value;
              } else if (!this._isServer)
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
            } else if (key === "server_max_window_bits") {
              if (!windowBitsRegex.test(value))
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              value = +value;
            } else if (key === "client_no_context_takeover" || key === "server_no_context_takeover") {
              if (value !== !0)
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
            } else
              throw new Error(`Unknown parameter "${key}"`);
            params[key] = value;
          });
        }), configurations;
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
            done(), callback(err, result);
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
            done(), callback(err, result);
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
        let endpoint = this._isServer ? "client" : "server";
        if (!this._inflate) {
          let key = `${endpoint}_max_window_bits`, windowBits = typeof this.params[key] != "number" ? zlib3.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._inflate = zlib3.createInflateRaw({
            ...this._options.zlibInflateOptions,
            windowBits
          }), this._inflate[kPerMessageDeflate] = this, this._inflate[kTotalLength] = 0, this._inflate[kBuffers] = [], this._inflate.on("error", inflateOnError), this._inflate.on("data", inflateOnData);
        }
        this._inflate[kCallback] = callback, this._inflate.write(data), fin && this._inflate.write(TRAILER), this._inflate.flush(() => {
          if (!this._inflate)
            return;
          let data2 = (fin ? bufferUtil.concat : bufferUtil.concatSlow)(this._inflate[kBuffers], this._inflate[kTotalLength]);
          this._inflate._readableState.endEmitted ? (this._inflate.close(), this._inflate = null) : (this._inflate[kTotalLength] = 0, this._inflate[kBuffers] = [], fin && this.params[`${endpoint}_no_context_takeover`] && this._inflate.reset()), callback(null, data2);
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
        let endpoint = this._isServer ? "server" : "client";
        if (!this._deflate) {
          let key = `${endpoint}_max_window_bits`, windowBits = typeof this.params[key] != "number" ? zlib3.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._deflate = zlib3.createDeflateRaw({
            ...this._options.zlibDeflateOptions,
            windowBits
          }), this._deflate[kTotalLength] = 0, this._deflate[kBuffers] = [], this._deflate.on("data", deflateOnData);
        }
        this._deflate[kCallback] = callback, this._deflate.write(data), this._deflate.flush(zlib3.Z_SYNC_FLUSH, () => {
          if (!this._deflate)
            return;
          let data2 = bufferUtil.concat(
            this._deflate[kBuffers],
            this._deflate[kTotalLength]
          );
          fin && (data2 = new FastBuffer(data2.buffer, data2.byteOffset, data2.length - 4)), this._deflate[kCallback] = null, this._deflate[kTotalLength] = 0, this._deflate[kBuffers] = [], fin && this.params[`${endpoint}_no_context_takeover`] && this._deflate.reset(), callback(null, data2);
        });
      }
    };
    module2.exports = PerMessageDeflate2;
    function deflateOnData(chunk) {
      this[kBuffers].push(chunk), this[kTotalLength] += chunk.length;
    }
    function inflateOnData(chunk) {
      if (this[kTotalLength] += chunk.length, this[kPerMessageDeflate]._maxPayload < 1 || this[kTotalLength] <= this[kPerMessageDeflate]._maxPayload) {
        this[kBuffers].push(chunk);
        return;
      }
      this.removeListener("data", inflateOnData), this.removeListener("error", inflateOnError), this.on("error", NOOP), this.close(), this[kPerMessageDeflate]._inflate = null;
      let err = new RangeError("Max payload size exceeded");
      err.code = "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH", err[kStatusCode] = 1009, this[kCallback](err);
    }
    function inflateOnError(err) {
      this[kPerMessageDeflate]._inflate = null, err[kStatusCode] = 1007, this[kCallback](err);
    }
  }
});

// node_modules/ws/lib/validation.js
var require_validation = __commonJS({
  "node_modules/ws/lib/validation.js"(exports2, module2) {
    "use strict";
    var { isUtf8 } = require("buffer"), { hasBlob } = require_constants(), tokenChars = [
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
      let len = buf.length, i = 0;
      for (; i < len; )
        if ((buf[i] & 128) === 0)
          i++;
        else if ((buf[i] & 224) === 192) {
          if (i + 1 === len || (buf[i + 1] & 192) !== 128 || (buf[i] & 254) === 192)
            return !1;
          i += 2;
        } else if ((buf[i] & 240) === 224) {
          if (i + 2 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || buf[i] === 224 && (buf[i + 1] & 224) === 128 || // Overlong
          buf[i] === 237 && (buf[i + 1] & 224) === 160)
            return !1;
          i += 3;
        } else if ((buf[i] & 248) === 240) {
          if (i + 3 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || (buf[i + 3] & 192) !== 128 || buf[i] === 240 && (buf[i + 1] & 240) === 128 || // Overlong
          buf[i] === 244 && buf[i + 1] > 143 || buf[i] > 244)
            return !1;
          i += 4;
        } else
          return !1;
      return !0;
    }
    function isBlob(value) {
      return hasBlob && typeof value == "object" && typeof value.arrayBuffer == "function" && typeof value.type == "string" && typeof value.stream == "function" && (value[Symbol.toStringTag] === "Blob" || value[Symbol.toStringTag] === "File");
    }
    module2.exports = {
      isBlob,
      isValidStatusCode,
      isValidUTF8: _isValidUTF8,
      tokenChars
    };
    if (isUtf8)
      module2.exports.isValidUTF8 = function(buf) {
        return buf.length < 24 ? _isValidUTF8(buf) : isUtf8(buf);
      };
    else if (!process.env.WS_NO_UTF_8_VALIDATE)
      try {
        let isValidUTF8 = require("utf-8-validate");
        module2.exports.isValidUTF8 = function(buf) {
          return buf.length < 32 ? _isValidUTF8(buf) : isValidUTF8(buf);
        };
      } catch {
      }
  }
});

// node_modules/ws/lib/receiver.js
var require_receiver = __commonJS({
  "node_modules/ws/lib/receiver.js"(exports2, module2) {
    "use strict";
    var { Writable } = require("stream"), PerMessageDeflate2 = require_permessage_deflate(), {
      BINARY_TYPES,
      EMPTY_BUFFER,
      kStatusCode,
      kWebSocket
    } = require_constants(), { concat, toArrayBuffer, unmask } = require_buffer_util(), { isValidStatusCode, isValidUTF8 } = require_validation(), FastBuffer = Buffer[Symbol.species], GET_INFO = 0, GET_PAYLOAD_LENGTH_16 = 1, GET_PAYLOAD_LENGTH_64 = 2, GET_MASK = 3, GET_DATA = 4, INFLATING = 5, DEFER_EVENT = 6, Receiver2 = class extends Writable {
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
        super(), this._allowSynchronousEvents = options.allowSynchronousEvents !== void 0 ? options.allowSynchronousEvents : !0, this._binaryType = options.binaryType || BINARY_TYPES[0], this._extensions = options.extensions || {}, this._isServer = !!options.isServer, this._maxBufferedChunks = options.maxBufferedChunks | 0, this._maxFragments = options.maxFragments | 0, this._maxPayload = options.maxPayload | 0, this._skipUTF8Validation = !!options.skipUTF8Validation, this[kWebSocket] = void 0, this._bufferedBytes = 0, this._buffers = [], this._headIndex = 0, this._compressed = !1, this._payloadLength = 0, this._mask = void 0, this._fragmented = 0, this._masked = !1, this._fin = !1, this._opcode = 0, this._totalPayloadLength = 0, this._messageLength = 0, this._numFragments = 0, this._fragments = [], this._errored = !1, this._loop = !1, this._state = GET_INFO;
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
              !1,
              1008,
              "WS_ERR_TOO_MANY_BUFFERED_PARTS"
            )
          );
          return;
        }
        this._bufferedBytes += chunk.length, this._buffers.push(chunk), this.startLoop(cb);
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
        let head = this._buffers[this._headIndex];
        if (n2 === head.length) {
          if (this._headIndex++, !this._fin && !this._compressed && this._state === GET_DATA && head.length !== head.buffer.byteLength) {
            let dst2 = Buffer.allocUnsafeSlow(n2);
            return dst2.set(head), dst2;
          }
          return head;
        }
        if (n2 < head.length) {
          if (this._buffers[this._headIndex] = new FastBuffer(
            head.buffer,
            head.byteOffset + n2,
            head.length - n2
          ), !this._fin && !this._compressed && this._state === GET_DATA) {
            let dst2 = Buffer.allocUnsafeSlow(n2);
            return dst2.set(new Uint8Array(head.buffer, head.byteOffset, n2)), dst2;
          }
          return new FastBuffer(head.buffer, head.byteOffset, n2);
        }
        let dst;
        !this._fin && !this._compressed && this._state === GET_DATA ? dst = Buffer.allocUnsafeSlow(n2) : dst = Buffer.allocUnsafe(n2);
        do {
          let buf = this._buffers[this._headIndex], offset = dst.length - n2;
          n2 >= buf.length ? (dst.set(buf, offset), this._headIndex++) : (dst.set(new Uint8Array(buf.buffer, buf.byteOffset, n2), offset), this._buffers[this._headIndex] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + n2,
            buf.length - n2
          )), n2 -= buf.length;
        } while (n2 > 0);
        return dst;
      }
      /**
       * Flushes already consumed buffers.
       *
       * @private
       */
      flushConsumedBuffers() {
        this._headIndex !== 0 && (this._buffers.splice(0, this._headIndex), this._headIndex = 0);
      }
      /**
       * Starts the parsing loop.
       *
       * @param {Function} cb Callback
       * @private
       */
      startLoop(cb) {
        this._loop = !0;
        do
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
              this.flushConsumedBuffers(), this._loop = !1;
              return;
          }
        while (this._loop);
        this.flushConsumedBuffers(), this._errored || cb();
      }
      /**
       * Reads the first two bytes of a frame.
       *
       * @param {Function} cb Callback
       * @private
       */
      getInfo(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = !1;
          return;
        }
        let buf = this._buffers[this._headIndex];
        if (buf.length > 2 ? (this._bufferedBytes -= 2, this._buffers[this._headIndex] = new FastBuffer(
          buf.buffer,
          buf.byteOffset + 2,
          buf.length - 2
        )) : buf = this.consume(2), (buf[0] & 48) !== 0) {
          let error = this.createError(
            RangeError,
            "RSV2 and RSV3 must be clear",
            !0,
            1002,
            "WS_ERR_UNEXPECTED_RSV_2_3"
          );
          cb(error);
          return;
        }
        let compressed = (buf[0] & 64) === 64;
        if (compressed && !this._extensions[PerMessageDeflate2.extensionName]) {
          let error = this.createError(
            RangeError,
            "RSV1 must be clear",
            !0,
            1002,
            "WS_ERR_UNEXPECTED_RSV_1"
          );
          cb(error);
          return;
        }
        if (this._fin = (buf[0] & 128) === 128, this._opcode = buf[0] & 15, this._payloadLength = buf[1] & 127, this._opcode === 0) {
          if (compressed) {
            let error = this.createError(
              RangeError,
              "RSV1 must be clear",
              !0,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (!this._fragmented) {
            let error = this.createError(
              RangeError,
              "invalid opcode 0",
              !0,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._opcode = this._fragmented;
        } else if (this._opcode === 1 || this._opcode === 2) {
          if (this._fragmented) {
            let error = this.createError(
              RangeError,
              `invalid opcode ${this._opcode}`,
              !0,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._compressed = compressed;
        } else if (this._opcode > 7 && this._opcode < 11) {
          if (!this._fin) {
            let error = this.createError(
              RangeError,
              "FIN must be set",
              !0,
              1002,
              "WS_ERR_EXPECTED_FIN"
            );
            cb(error);
            return;
          }
          if (compressed) {
            let error = this.createError(
              RangeError,
              "RSV1 must be clear",
              !0,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (this._payloadLength > 125 || this._opcode === 8 && this._payloadLength === 1) {
            let error = this.createError(
              RangeError,
              `invalid payload length ${this._payloadLength}`,
              !0,
              1002,
              "WS_ERR_INVALID_CONTROL_PAYLOAD_LENGTH"
            );
            cb(error);
            return;
          }
        } else {
          let error = this.createError(
            RangeError,
            `invalid opcode ${this._opcode}`,
            !0,
            1002,
            "WS_ERR_INVALID_OPCODE"
          );
          cb(error);
          return;
        }
        if (!this._fin && !this._fragmented && (this._fragmented = this._opcode), this._masked = (buf[1] & 128) === 128, this._isServer) {
          if (!this._masked) {
            let error = this.createError(
              RangeError,
              "MASK must be set",
              !0,
              1002,
              "WS_ERR_EXPECTED_MASK"
            );
            cb(error);
            return;
          }
        } else if (this._masked) {
          let error = this.createError(
            RangeError,
            "MASK must be clear",
            !0,
            1002,
            "WS_ERR_UNEXPECTED_MASK"
          );
          cb(error);
          return;
        }
        this._payloadLength === 126 ? this._state = GET_PAYLOAD_LENGTH_16 : this._payloadLength === 127 ? this._state = GET_PAYLOAD_LENGTH_64 : this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+16).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength16(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = !1;
          return;
        }
        this._payloadLength = this.consume(2).readUInt16BE(0), this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+64).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength64(cb) {
        if (this._bufferedBytes < 8) {
          this._loop = !1;
          return;
        }
        let buf = this.consume(8), num = buf.readUInt32BE(0);
        if (num > Math.pow(2, 21) - 1) {
          let error = this.createError(
            RangeError,
            "Unsupported WebSocket frame: payload length > 2^53 - 1",
            !1,
            1009,
            "WS_ERR_UNSUPPORTED_DATA_PAYLOAD_LENGTH"
          );
          cb(error);
          return;
        }
        this._payloadLength = num * Math.pow(2, 32) + buf.readUInt32BE(4), this.haveLength(cb);
      }
      /**
       * Payload length has been read.
       *
       * @param {Function} cb Callback
       * @private
       */
      haveLength(cb) {
        if (this._payloadLength && this._opcode < 8 && (this._totalPayloadLength += this._payloadLength, this._totalPayloadLength > this._maxPayload && this._maxPayload > 0)) {
          let error = this.createError(
            RangeError,
            "Max payload size exceeded",
            !1,
            1009,
            "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
          );
          cb(error);
          return;
        }
        this._masked ? this._state = GET_MASK : this._state = GET_DATA;
      }
      /**
       * Reads mask bytes.
       *
       * @private
       */
      getMask() {
        if (this._bufferedBytes < 4) {
          this._loop = !1;
          return;
        }
        this._mask = this.consume(4), this._state = GET_DATA;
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
            this._loop = !1;
            return;
          }
          data = this.consume(this._payloadLength), this._masked && (this._mask[0] | this._mask[1] | this._mask[2] | this._mask[3]) !== 0 && unmask(data, this._mask);
        }
        if (this._mask = void 0, this._opcode > 7) {
          this.controlMessage(data, cb);
          return;
        }
        if (this._maxFragments > 0 && ++this._numFragments > this._maxFragments) {
          let error = this.createError(
            RangeError,
            "Too many message fragments",
            !1,
            1008,
            "WS_ERR_TOO_MANY_BUFFERED_PARTS"
          );
          cb(error);
          return;
        }
        if (this._compressed) {
          this._state = INFLATING, this.decompress(data, cb);
          return;
        }
        data.length && (this._messageLength = this._totalPayloadLength, this._fragments.push(data)), this.dataMessage(cb);
      }
      /**
       * Decompresses data.
       *
       * @param {Buffer} data Compressed data
       * @param {Function} cb Callback
       * @private
       */
      decompress(data, cb) {
        this._extensions[PerMessageDeflate2.extensionName].decompress(data, this._fin, (err, buf) => {
          if (err) return cb(err);
          if (buf.length) {
            if (this._messageLength += buf.length, this._messageLength > this._maxPayload && this._maxPayload > 0) {
              let error = this.createError(
                RangeError,
                "Max payload size exceeded",
                !1,
                1009,
                "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
              );
              cb(error);
              return;
            }
            this._fragments.push(buf);
          }
          this.dataMessage(cb), this._state === GET_INFO && this.startLoop(cb);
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
        let messageLength = this._messageLength, fragments = this._fragments;
        if (this._totalPayloadLength = 0, this._messageLength = 0, this._fragmented = 0, this._numFragments = 0, this._fragments = [], this._opcode === 2) {
          let data;
          this._binaryType === "nodebuffer" ? data = concat(fragments, messageLength) : this._binaryType === "arraybuffer" ? data = toArrayBuffer(concat(fragments, messageLength)) : this._binaryType === "blob" ? data = new Blob(fragments) : data = fragments, this._allowSynchronousEvents ? (this.emit("message", data, !0), this._state = GET_INFO) : (this._state = DEFER_EVENT, setImmediate(() => {
            this.emit("message", data, !0), this._state = GET_INFO, this.startLoop(cb);
          }));
        } else {
          let buf = concat(fragments, messageLength);
          if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
            let error = this.createError(
              Error,
              "invalid UTF-8 sequence",
              !0,
              1007,
              "WS_ERR_INVALID_UTF8"
            );
            cb(error);
            return;
          }
          this._state === INFLATING || this._allowSynchronousEvents ? (this.emit("message", buf, !1), this._state = GET_INFO) : (this._state = DEFER_EVENT, setImmediate(() => {
            this.emit("message", buf, !1), this._state = GET_INFO, this.startLoop(cb);
          }));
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
          if (data.length === 0)
            this._loop = !1, this.emit("conclude", 1005, EMPTY_BUFFER), this.end();
          else {
            let code = data.readUInt16BE(0);
            if (!isValidStatusCode(code)) {
              let error = this.createError(
                RangeError,
                `invalid status code ${code}`,
                !0,
                1002,
                "WS_ERR_INVALID_CLOSE_CODE"
              );
              cb(error);
              return;
            }
            let buf = new FastBuffer(
              data.buffer,
              data.byteOffset + 2,
              data.length - 2
            );
            if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
              let error = this.createError(
                Error,
                "invalid UTF-8 sequence",
                !0,
                1007,
                "WS_ERR_INVALID_UTF8"
              );
              cb(error);
              return;
            }
            this._loop = !1, this.emit("conclude", code, buf), this.end();
          }
          this._state = GET_INFO;
          return;
        }
        this._allowSynchronousEvents ? (this.emit(this._opcode === 9 ? "ping" : "pong", data), this._state = GET_INFO) : (this._state = DEFER_EVENT, setImmediate(() => {
          this.emit(this._opcode === 9 ? "ping" : "pong", data), this._state = GET_INFO, this.startLoop(cb);
        }));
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
        this._loop = !1, this._errored = !0;
        let err = new ErrorCtor(
          prefix ? `Invalid WebSocket frame: ${message}` : message
        );
        return Error.captureStackTrace(err, this.createError), err.code = errorCode, err[kStatusCode] = statusCode, err;
      }
    };
    module2.exports = Receiver2;
  }
});

// node_modules/ws/lib/sender.js
var require_sender = __commonJS({
  "node_modules/ws/lib/sender.js"(exports2, module2) {
    "use strict";
    var { Duplex } = require("stream"), { randomFillSync } = require("crypto"), {
      types: { isUint8Array }
    } = require("util"), PerMessageDeflate2 = require_permessage_deflate(), { EMPTY_BUFFER, kWebSocket, NOOP } = require_constants(), { isBlob, isValidStatusCode } = require_validation(), { mask: applyMask, toBuffer } = require_buffer_util(), kByteLength = /* @__PURE__ */ Symbol("kByteLength"), maskBuffer = Buffer.alloc(4), RANDOM_POOL_SIZE = 8 * 1024, randomPool, randomPoolPointer = RANDOM_POOL_SIZE, DEFAULT = 0, DEFLATING = 1, GET_BLOB_DATA = 2, Sender2 = class _Sender {
      /**
       * Creates a Sender instance.
       *
       * @param {Duplex} socket The connection socket
       * @param {Object} [extensions] An object containing the negotiated extensions
       * @param {Function} [generateMask] The function used to generate the masking
       *     key
       */
      constructor(socket, extensions, generateMask) {
        this._extensions = extensions || {}, generateMask && (this._generateMask = generateMask, this._maskBuffer = Buffer.alloc(4)), this._socket = socket, this._firstFragment = !0, this._compress = !1, this._bufferedBytes = 0, this._queue = [], this._state = DEFAULT, this.onerror = NOOP, this[kWebSocket] = void 0;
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
        let mask, merge = !1, offset = 2, skipMasking = !1;
        options.mask && (mask = options.maskBuffer || maskBuffer, options.generateMask ? options.generateMask(mask) : (randomPoolPointer === RANDOM_POOL_SIZE && (randomPool === void 0 && (randomPool = Buffer.alloc(RANDOM_POOL_SIZE)), randomFillSync(randomPool, 0, RANDOM_POOL_SIZE), randomPoolPointer = 0), mask[0] = randomPool[randomPoolPointer++], mask[1] = randomPool[randomPoolPointer++], mask[2] = randomPool[randomPoolPointer++], mask[3] = randomPool[randomPoolPointer++]), skipMasking = (mask[0] | mask[1] | mask[2] | mask[3]) === 0, offset = 6);
        let dataLength;
        typeof data == "string" ? (!options.mask || skipMasking) && options[kByteLength] !== void 0 ? dataLength = options[kByteLength] : (data = Buffer.from(data), dataLength = data.length) : (dataLength = data.length, merge = options.mask && options.readOnly && !skipMasking);
        let payloadLength = dataLength;
        dataLength >= 65536 ? (offset += 8, payloadLength = 127) : dataLength > 125 && (offset += 2, payloadLength = 126);
        let target = Buffer.allocUnsafe(merge ? dataLength + offset : offset);
        return target[0] = options.fin ? options.opcode | 128 : options.opcode, options.rsv1 && (target[0] |= 64), target[1] = payloadLength, payloadLength === 126 ? target.writeUInt16BE(dataLength, 2) : payloadLength === 127 && (target[2] = target[3] = 0, target.writeUIntBE(dataLength, 4, 6)), options.mask ? (target[1] |= 128, target[offset - 4] = mask[0], target[offset - 3] = mask[1], target[offset - 2] = mask[2], target[offset - 1] = mask[3], dataLength ? skipMasking ? [target, data] : merge ? (applyMask(data, mask, target, offset, dataLength), [target]) : (applyMask(data, mask, data, 0, dataLength), [target, data]) : [target]) : dataLength ? [target, data] : [target];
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
        if (code === void 0)
          buf = EMPTY_BUFFER;
        else {
          if (typeof code != "number" || !isValidStatusCode(code))
            throw new TypeError("First argument must be a valid error code number");
          if (data === void 0 || !data.length)
            buf = Buffer.allocUnsafe(2), buf.writeUInt16BE(code, 0);
          else {
            let length = Buffer.byteLength(data);
            if (length > 123)
              throw new RangeError("The message must not be greater than 123 bytes");
            if (buf = Buffer.allocUnsafe(2 + length), buf.writeUInt16BE(code, 0), typeof data == "string")
              buf.write(data, 2);
            else if (isUint8Array(data))
              buf.set(data, 2);
            else
              throw new TypeError("Second argument must be a string or a Uint8Array");
          }
        }
        let options = {
          [kByteLength]: buf.length,
          fin: !0,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 8,
          readOnly: !1,
          rsv1: !1
        };
        this._state !== DEFAULT ? this.enqueue([this.dispatch, buf, !1, options, cb]) : this.sendFrame(_Sender.frame(buf, options), cb);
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
        let byteLength, readOnly;
        if (typeof data == "string" ? (byteLength = Buffer.byteLength(data), readOnly = !1) : isBlob(data) ? (byteLength = data.size, readOnly = !1) : (data = toBuffer(data), byteLength = data.length, readOnly = toBuffer.readOnly), byteLength > 125)
          throw new RangeError("The data size must not be greater than 125 bytes");
        let options = {
          [kByteLength]: byteLength,
          fin: !0,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 9,
          readOnly,
          rsv1: !1
        };
        isBlob(data) ? this._state !== DEFAULT ? this.enqueue([this.getBlobData, data, !1, options, cb]) : this.getBlobData(data, !1, options, cb) : this._state !== DEFAULT ? this.enqueue([this.dispatch, data, !1, options, cb]) : this.sendFrame(_Sender.frame(data, options), cb);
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
        let byteLength, readOnly;
        if (typeof data == "string" ? (byteLength = Buffer.byteLength(data), readOnly = !1) : isBlob(data) ? (byteLength = data.size, readOnly = !1) : (data = toBuffer(data), byteLength = data.length, readOnly = toBuffer.readOnly), byteLength > 125)
          throw new RangeError("The data size must not be greater than 125 bytes");
        let options = {
          [kByteLength]: byteLength,
          fin: !0,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 10,
          readOnly,
          rsv1: !1
        };
        isBlob(data) ? this._state !== DEFAULT ? this.enqueue([this.getBlobData, data, !1, options, cb]) : this.getBlobData(data, !1, options, cb) : this._state !== DEFAULT ? this.enqueue([this.dispatch, data, !1, options, cb]) : this.sendFrame(_Sender.frame(data, options), cb);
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
        let perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName], opcode = options.binary ? 2 : 1, rsv1 = options.compress, byteLength, readOnly;
        typeof data == "string" ? (byteLength = Buffer.byteLength(data), readOnly = !1) : isBlob(data) ? (byteLength = data.size, readOnly = !1) : (data = toBuffer(data), byteLength = data.length, readOnly = toBuffer.readOnly), this._firstFragment ? (this._firstFragment = !1, rsv1 && perMessageDeflate && perMessageDeflate.params[perMessageDeflate._isServer ? "server_no_context_takeover" : "client_no_context_takeover"] && (rsv1 = byteLength >= perMessageDeflate._threshold), this._compress = rsv1) : (rsv1 = !1, opcode = 0), options.fin && (this._firstFragment = !0);
        let opts = {
          [kByteLength]: byteLength,
          fin: options.fin,
          generateMask: this._generateMask,
          mask: options.mask,
          maskBuffer: this._maskBuffer,
          opcode,
          readOnly,
          rsv1
        };
        isBlob(data) ? this._state !== DEFAULT ? this.enqueue([this.getBlobData, data, this._compress, opts, cb]) : this.getBlobData(data, this._compress, opts, cb) : this._state !== DEFAULT ? this.enqueue([this.dispatch, data, this._compress, opts, cb]) : this.dispatch(data, this._compress, opts, cb);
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
        this._bufferedBytes += options[kByteLength], this._state = GET_BLOB_DATA, blob.arrayBuffer().then((arrayBuffer) => {
          if (this._socket.destroyed) {
            let err = new Error(
              "The socket was closed while the blob was being read"
            );
            process.nextTick(callCallbacks, this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          let data = toBuffer(arrayBuffer);
          compress ? this.dispatch(data, compress, options, cb) : (this._state = DEFAULT, this.sendFrame(_Sender.frame(data, options), cb), this.dequeue());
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
        let perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        this._bufferedBytes += options[kByteLength], this._state = DEFLATING, perMessageDeflate.compress(data, options.fin, (_, buf) => {
          if (this._socket.destroyed) {
            let err = new Error(
              "The socket was closed while data was being compressed"
            );
            callCallbacks(this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength], this._state = DEFAULT, options.readOnly = !1, this.sendFrame(_Sender.frame(buf, options), cb), this.dequeue();
        });
      }
      /**
       * Executes queued send operations.
       *
       * @private
       */
      dequeue() {
        for (; this._state === DEFAULT && this._queue.length; ) {
          let params = this._queue.shift();
          this._bufferedBytes -= params[3][kByteLength], Reflect.apply(params[0], this, params.slice(1));
        }
      }
      /**
       * Enqueues a send operation.
       *
       * @param {Array} params Send operation parameters.
       * @private
       */
      enqueue(params) {
        this._bufferedBytes += params[3][kByteLength], this._queue.push(params);
      }
      /**
       * Sends a frame.
       *
       * @param {(Buffer | String)[]} list The frame to send
       * @param {Function} [cb] Callback
       * @private
       */
      sendFrame(list, cb) {
        list.length === 2 ? (this._socket.cork(), this._socket.write(list[0]), this._socket.write(list[1], cb), this._socket.uncork()) : this._socket.write(list[0], cb);
      }
    };
    module2.exports = Sender2;
    function callCallbacks(sender, err, cb) {
      typeof cb == "function" && cb(err);
      for (let i = 0; i < sender._queue.length; i++) {
        let params = sender._queue[i], callback = params[params.length - 1];
        typeof callback == "function" && callback(err);
      }
    }
    function onError(sender, err, cb) {
      callCallbacks(sender, err, cb), sender.onerror(err);
    }
  }
});

// node_modules/ws/lib/event-target.js
var require_event_target = __commonJS({
  "node_modules/ws/lib/event-target.js"(exports2, module2) {
    "use strict";
    var { kForOnEventAttribute, kListener } = require_constants(), kCode = /* @__PURE__ */ Symbol("kCode"), kData = /* @__PURE__ */ Symbol("kData"), kError = /* @__PURE__ */ Symbol("kError"), kMessage = /* @__PURE__ */ Symbol("kMessage"), kReason = /* @__PURE__ */ Symbol("kReason"), kTarget = /* @__PURE__ */ Symbol("kTarget"), kType = /* @__PURE__ */ Symbol("kType"), kWasClean = /* @__PURE__ */ Symbol("kWasClean"), Event = class {
      /**
       * Create a new `Event`.
       *
       * @param {String} type The name of the event
       * @throws {TypeError} If the `type` argument is not specified
       */
      constructor(type) {
        this[kTarget] = null, this[kType] = type;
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
    Object.defineProperty(Event.prototype, "target", { enumerable: !0 });
    Object.defineProperty(Event.prototype, "type", { enumerable: !0 });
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
        super(type), this[kCode] = options.code === void 0 ? 0 : options.code, this[kReason] = options.reason === void 0 ? "" : options.reason, this[kWasClean] = options.wasClean === void 0 ? !1 : options.wasClean;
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
    Object.defineProperty(CloseEvent.prototype, "code", { enumerable: !0 });
    Object.defineProperty(CloseEvent.prototype, "reason", { enumerable: !0 });
    Object.defineProperty(CloseEvent.prototype, "wasClean", { enumerable: !0 });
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
        super(type), this[kError] = options.error === void 0 ? null : options.error, this[kMessage] = options.message === void 0 ? "" : options.message;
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
    Object.defineProperty(ErrorEvent.prototype, "error", { enumerable: !0 });
    Object.defineProperty(ErrorEvent.prototype, "message", { enumerable: !0 });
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
        super(type), this[kData] = options.data === void 0 ? null : options.data;
      }
      /**
       * @type {*}
       */
      get data() {
        return this[kData];
      }
    };
    Object.defineProperty(MessageEvent.prototype, "data", { enumerable: !0 });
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
        for (let listener of this.listeners(type))
          if (!options[kForOnEventAttribute] && listener[kListener] === handler && !listener[kForOnEventAttribute])
            return;
        let wrapper;
        if (type === "message")
          wrapper = function(data, isBinary) {
            let event = new MessageEvent("message", {
              data: isBinary ? data : data.toString()
            });
            event[kTarget] = this, callListener(handler, this, event);
          };
        else if (type === "close")
          wrapper = function(code, message) {
            let event = new CloseEvent("close", {
              code,
              reason: message.toString(),
              wasClean: this._closeFrameReceived && this._closeFrameSent
            });
            event[kTarget] = this, callListener(handler, this, event);
          };
        else if (type === "error")
          wrapper = function(error) {
            let event = new ErrorEvent("error", {
              error,
              message: error.message
            });
            event[kTarget] = this, callListener(handler, this, event);
          };
        else if (type === "open")
          wrapper = function() {
            let event = new Event("open");
            event[kTarget] = this, callListener(handler, this, event);
          };
        else
          return;
        wrapper[kForOnEventAttribute] = !!options[kForOnEventAttribute], wrapper[kListener] = handler, options.once ? this.once(type, wrapper) : this.on(type, wrapper);
      },
      /**
       * Remove an event listener.
       *
       * @param {String} type A string representing the event type to remove
       * @param {(Function|Object)} handler The listener to remove
       * @public
       */
      removeEventListener(type, handler) {
        for (let listener of this.listeners(type))
          if (listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            this.removeListener(type, listener);
            break;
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
      typeof listener == "object" && listener.handleEvent ? listener.handleEvent.call(listener, event) : listener.call(thisArg, event);
    }
  }
});

// node_modules/ws/lib/extension.js
var require_extension = __commonJS({
  "node_modules/ws/lib/extension.js"(exports2, module2) {
    "use strict";
    var { tokenChars } = require_validation();
    function push(dest, name, elem) {
      dest[name] === void 0 ? dest[name] = [elem] : dest[name].push(elem);
    }
    function parse(header) {
      let offers = /* @__PURE__ */ Object.create(null), params = /* @__PURE__ */ Object.create(null), mustUnescape = !1, isEscaping = !1, inQuotes = !1, extensionName, paramName, start = -1, code = -1, end = -1, i = 0;
      for (; i < header.length; i++)
        if (code = header.charCodeAt(i), extensionName === void 0)
          if (end === -1 && tokenChars[code] === 1)
            start === -1 && (start = i);
          else if (i !== 0 && (code === 32 || code === 9))
            end === -1 && start !== -1 && (end = i);
          else if (code === 59 || code === 44) {
            if (start === -1)
              throw new SyntaxError(`Unexpected character at index ${i}`);
            end === -1 && (end = i);
            let name = header.slice(start, end);
            code === 44 ? (push(offers, name, params), params = /* @__PURE__ */ Object.create(null)) : extensionName = name, start = end = -1;
          } else
            throw new SyntaxError(`Unexpected character at index ${i}`);
        else if (paramName === void 0)
          if (end === -1 && tokenChars[code] === 1)
            start === -1 && (start = i);
          else if (code === 32 || code === 9)
            end === -1 && start !== -1 && (end = i);
          else if (code === 59 || code === 44) {
            if (start === -1)
              throw new SyntaxError(`Unexpected character at index ${i}`);
            end === -1 && (end = i), push(params, header.slice(start, end), !0), code === 44 && (push(offers, extensionName, params), params = /* @__PURE__ */ Object.create(null), extensionName = void 0), start = end = -1;
          } else if (code === 61 && start !== -1 && end === -1)
            paramName = header.slice(start, i), start = end = -1;
          else
            throw new SyntaxError(`Unexpected character at index ${i}`);
        else if (isEscaping) {
          if (tokenChars[code] !== 1)
            throw new SyntaxError(`Unexpected character at index ${i}`);
          start === -1 ? start = i : mustUnescape || (mustUnescape = !0), isEscaping = !1;
        } else if (inQuotes)
          if (tokenChars[code] === 1)
            start === -1 && (start = i);
          else if (code === 34 && start !== -1)
            inQuotes = !1, end = i;
          else if (code === 92)
            isEscaping = !0;
          else
            throw new SyntaxError(`Unexpected character at index ${i}`);
        else if (code === 34 && header.charCodeAt(i - 1) === 61)
          inQuotes = !0;
        else if (end === -1 && tokenChars[code] === 1)
          start === -1 && (start = i);
        else if (start !== -1 && (code === 32 || code === 9))
          end === -1 && (end = i);
        else if (code === 59 || code === 44) {
          if (start === -1)
            throw new SyntaxError(`Unexpected character at index ${i}`);
          end === -1 && (end = i);
          let value = header.slice(start, end);
          mustUnescape && (value = value.replace(/\\/g, ""), mustUnescape = !1), push(params, paramName, value), code === 44 && (push(offers, extensionName, params), params = /* @__PURE__ */ Object.create(null), extensionName = void 0), paramName = void 0, start = end = -1;
        } else
          throw new SyntaxError(`Unexpected character at index ${i}`);
      if (start === -1 || inQuotes || code === 32 || code === 9)
        throw new SyntaxError("Unexpected end of input");
      end === -1 && (end = i);
      let token = header.slice(start, end);
      return extensionName === void 0 ? push(offers, token, params) : (paramName === void 0 ? push(params, token, !0) : mustUnescape ? push(params, paramName, token.replace(/\\/g, "")) : push(params, paramName, token), push(offers, extensionName, params)), offers;
    }
    function format(extensions) {
      return Object.keys(extensions).map((extension2) => {
        let configurations = extensions[extension2];
        return Array.isArray(configurations) || (configurations = [configurations]), configurations.map((params) => [extension2].concat(
          Object.keys(params).map((k) => {
            let values = params[k];
            return Array.isArray(values) || (values = [values]), values.map((v) => v === !0 ? k : `${k}=${v}`).join("; ");
          })
        ).join("; ")).join(", ");
      }).join(", ");
    }
    module2.exports = { format, parse };
  }
});

// node_modules/ws/lib/websocket.js
var require_websocket = __commonJS({
  "node_modules/ws/lib/websocket.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events"), https = require("https"), http2 = require("http"), net = require("net"), querystring = require("querystring"), tls = require("tls"), { randomBytes, createHash } = require("crypto"), { Duplex, Readable } = require("stream"), { URL: URL2 } = require("url"), PerMessageDeflate2 = require_permessage_deflate(), Receiver2 = require_receiver(), Sender2 = require_sender(), { isBlob } = require_validation(), {
      BINARY_TYPES,
      CLOSE_TIMEOUT,
      EMPTY_BUFFER,
      GUID,
      kForOnEventAttribute,
      kListener,
      kStatusCode,
      kWebSocket,
      NOOP
    } = require_constants(), {
      EventTarget: { addEventListener, removeEventListener }
    } = require_event_target(), { format, parse } = require_extension(), { toBuffer } = require_buffer_util(), kAborted = /* @__PURE__ */ Symbol("kAborted"), protocolVersions = [8, 13], readyStates = ["CONNECTING", "OPEN", "CLOSING", "CLOSED"], subprotocolRegex = /^[!#$%&'*+\-.0-9A-Z^_`|a-z~]+$/, WebSocket2 = class _WebSocket extends EventEmitter {
      /**
       * Create a new `WebSocket`.
       *
       * @param {(String|URL)} address The URL to which to connect
       * @param {(String|String[])} [protocols] The subprotocols
       * @param {Object} [options] Connection options
       */
      constructor(address, protocols, options) {
        super(), this._binaryType = BINARY_TYPES[0], this._closeCode = 1006, this._closeFrameReceived = !1, this._closeFrameSent = !1, this._closeMessage = EMPTY_BUFFER, this._closeTimer = null, this._errorEmitted = !1, this._extensions = {}, this._paused = !1, this._protocol = "", this._readyState = _WebSocket.CONNECTING, this._receiver = null, this._sender = null, this._socket = null, address !== null ? (this._bufferedAmount = 0, this._isServer = !1, this._redirects = 0, protocols === void 0 ? !options || options.protocols === void 0 ? protocols = [] : Array.isArray(options.protocols) ? protocols = options.protocols : protocols = [options.protocols] : Array.isArray(protocols) || (typeof protocols == "object" && protocols !== null ? (options = protocols, options.protocols === void 0 ? protocols = [] : Array.isArray(options.protocols) ? protocols = options.protocols : protocols = [options.protocols]) : protocols = [protocols]), options = initAsClient(this, address, protocols, options)) : this._isServer = !0, options.autoPong && (this._autoPong = !0, this._autoPongComplete = () => autoPongComplete(this), this._pendingAutoPongs = 0, this._maxPendingAutoPongs = options.maxPendingAutoPongs | 0), this._closeTimeout = options.closeTimeout;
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
        BINARY_TYPES.includes(type) && (this._binaryType = type, this._receiver && (this._receiver._binaryType = type));
      }
      /**
       * @type {Number}
       */
      get bufferedAmount() {
        return this._socket ? this._socket._writableState.length + this._sender._bufferedBytes : this._bufferedAmount;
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
        let receiver = new Receiver2({
          allowSynchronousEvents: options.allowSynchronousEvents,
          binaryType: this.binaryType,
          extensions: this._extensions,
          isServer: this._isServer,
          maxBufferedChunks: options.maxBufferedChunks,
          maxFragments: options.maxFragments,
          maxPayload: options.maxPayload,
          skipUTF8Validation: options.skipUTF8Validation
        }), sender = new Sender2(socket, this._extensions, options.generateMask);
        this._receiver = receiver, this._sender = sender, this._socket = socket, receiver[kWebSocket] = this, sender[kWebSocket] = this, socket[kWebSocket] = this, receiver.on("conclude", receiverOnConclude), receiver.on("drain", receiverOnDrain), receiver.on("error", receiverOnError), receiver.on("message", receiverOnMessage), receiver.on("ping", receiverOnPing), receiver.on("pong", receiverOnPong), sender.onerror = senderOnError, socket.setTimeout && socket.setTimeout(0), socket.setNoDelay && socket.setNoDelay(), head.length > 0 && socket.unshift(head), socket.on("close", socketOnClose), socket.on("data", socketOnData), socket.on("end", socketOnEnd), socket.on("error", socketOnError), this._readyState = _WebSocket.OPEN, this.emit("open");
      }
      /**
       * Emit the `'close'` event.
       *
       * @private
       */
      emitClose() {
        if (!this._socket) {
          this._readyState = _WebSocket.CLOSED, this.emit("close", this._closeCode, this._closeMessage);
          return;
        }
        this._extensions[PerMessageDeflate2.extensionName] && this._extensions[PerMessageDeflate2.extensionName].cleanup(), this._receiver.removeAllListeners(), this._readyState = _WebSocket.CLOSED, this.emit("close", this._closeCode, this._closeMessage);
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
        if (this.readyState !== _WebSocket.CLOSED) {
          if (this.readyState === _WebSocket.CONNECTING) {
            abortHandshake(this, this._req, "WebSocket was closed before the connection was established");
            return;
          }
          if (this.readyState === _WebSocket.CLOSING) {
            this._closeFrameSent && (this._closeFrameReceived || this._receiver._writableState.errorEmitted) && this._socket.end();
            return;
          }
          this._sender.close(code, data, !this._isServer, (err) => {
            err || (this._closeFrameSent = !0, (this._closeFrameReceived || this._receiver._writableState.errorEmitted) && this._socket.end());
          }), this._readyState = _WebSocket.CLOSING, setCloseTimer(this);
        }
      }
      /**
       * Pause the socket.
       *
       * @public
       */
      pause() {
        this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED || (this._paused = !0, this._socket.pause());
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
        if (this.readyState === _WebSocket.CONNECTING)
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        if (typeof data == "function" ? (cb = data, data = mask = void 0) : typeof mask == "function" && (cb = mask, mask = void 0), typeof data == "number" && (data = data.toString()), this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        mask === void 0 && (mask = !this._isServer), this._sender.ping(data || EMPTY_BUFFER, mask, cb);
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
        if (this.readyState === _WebSocket.CONNECTING)
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        if (typeof data == "function" ? (cb = data, data = mask = void 0) : typeof mask == "function" && (cb = mask, mask = void 0), typeof data == "number" && (data = data.toString()), this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        mask === void 0 && (mask = !this._isServer), this._sender.pong(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Resume the socket.
       *
       * @public
       */
      resume() {
        this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED || (this._paused = !1, this._receiver._writableState.needDrain || this._socket.resume());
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
        if (this.readyState === _WebSocket.CONNECTING)
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        if (typeof options == "function" && (cb = options, options = {}), typeof data == "number" && (data = data.toString()), this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        let opts = {
          binary: typeof data != "string",
          mask: !this._isServer,
          compress: !0,
          fin: !0,
          ...options
        };
        this._extensions[PerMessageDeflate2.extensionName] || (opts.compress = !1), this._sender.send(data || EMPTY_BUFFER, opts, cb);
      }
      /**
       * Forcibly close the connection.
       *
       * @public
       */
      terminate() {
        if (this.readyState !== _WebSocket.CLOSED) {
          if (this.readyState === _WebSocket.CONNECTING) {
            abortHandshake(this, this._req, "WebSocket was closed before the connection was established");
            return;
          }
          this._socket && (this._readyState = _WebSocket.CLOSING, this._socket.destroy());
        }
      }
    };
    Object.defineProperty(WebSocket2, "CONNECTING", {
      enumerable: !0,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2.prototype, "CONNECTING", {
      enumerable: !0,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2, "OPEN", {
      enumerable: !0,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2.prototype, "OPEN", {
      enumerable: !0,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2, "CLOSING", {
      enumerable: !0,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSING", {
      enumerable: !0,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2, "CLOSED", {
      enumerable: !0,
      value: readyStates.indexOf("CLOSED")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSED", {
      enumerable: !0,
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
      Object.defineProperty(WebSocket2.prototype, property, { enumerable: !0 });
    });
    ["open", "error", "close", "message"].forEach((method) => {
      Object.defineProperty(WebSocket2.prototype, `on${method}`, {
        enumerable: !0,
        get() {
          for (let listener of this.listeners(method))
            if (listener[kForOnEventAttribute]) return listener[kListener];
          return null;
        },
        set(handler) {
          for (let listener of this.listeners(method))
            if (listener[kForOnEventAttribute]) {
              this.removeListener(method, listener);
              break;
            }
          typeof handler == "function" && this.addEventListener(method, handler, {
            [kForOnEventAttribute]: !0
          });
        }
      });
    });
    WebSocket2.prototype.addEventListener = addEventListener;
    WebSocket2.prototype.removeEventListener = removeEventListener;
    module2.exports = WebSocket2;
    function initAsClient(websocket, address, protocols, options) {
      let opts = {
        allowSynchronousEvents: !0,
        autoPong: !0,
        closeTimeout: CLOSE_TIMEOUT,
        protocolVersion: protocolVersions[1],
        maxBufferedChunks: 262144,
        maxFragments: 16384,
        maxPayload: 104857600,
        maxPendingAutoPongs: 60,
        skipUTF8Validation: !1,
        perMessageDeflate: !0,
        followRedirects: !1,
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
      if (!protocolVersions.includes(opts.protocolVersion))
        throw new RangeError(
          `Unsupported protocol version: ${opts.protocolVersion} (supported versions: ${protocolVersions.join(", ")})`
        );
      let parsedUrl;
      if (address instanceof URL2)
        parsedUrl = address;
      else
        try {
          parsedUrl = new URL2(address);
        } catch {
          throw new SyntaxError(`Invalid URL: ${address}`);
        }
      (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") && (parsedUrl = new URL2(parsedUrl), parsedUrl.protocol = parsedUrl.protocol === "http:" ? "ws:" : "wss:"), websocket._url = parsedUrl.href;
      let isSecure = parsedUrl.protocol === "wss:", isIpcUrl = parsedUrl.protocol === "ws+unix:", invalidUrlMessage;
      if (parsedUrl.protocol !== "ws:" && !isSecure && !isIpcUrl ? invalidUrlMessage = `The URL's protocol must be one of "ws:", "wss:", "http:", "https:", or "ws+unix:"` : isIpcUrl && !parsedUrl.pathname ? invalidUrlMessage = "The URL's pathname is empty" : parsedUrl.hash && (invalidUrlMessage = "The URL contains a fragment identifier"), invalidUrlMessage) {
        let err = new SyntaxError(invalidUrlMessage);
        if (websocket._redirects === 0)
          throw err;
        emitErrorAndClose(websocket, err);
        return;
      }
      let defaultPort = isSecure ? 443 : 80, key = randomBytes(16).toString("base64"), request = isSecure ? https.request : http2.request, protocolSet = /* @__PURE__ */ new Set(), perMessageDeflate;
      if (opts.createConnection = opts.createConnection || (isSecure ? tlsConnect : netConnect), opts.defaultPort = opts.defaultPort || defaultPort, opts.port = parsedUrl.port || defaultPort, opts.host = parsedUrl.hostname.startsWith("[") ? parsedUrl.hostname.slice(1, -1) : parsedUrl.hostname, opts.headers = {
        ...opts.headers,
        "Sec-WebSocket-Version": opts.protocolVersion,
        "Sec-WebSocket-Key": key,
        Connection: "Upgrade",
        Upgrade: "websocket"
      }, opts.path = parsedUrl.pathname + parsedUrl.search, opts.timeout = opts.handshakeTimeout, opts.perMessageDeflate && (perMessageDeflate = new PerMessageDeflate2({
        ...opts.perMessageDeflate,
        isServer: !1,
        maxPayload: opts.maxPayload
      }), opts.headers["Sec-WebSocket-Extensions"] = format({
        [PerMessageDeflate2.extensionName]: perMessageDeflate.offer()
      })), protocols.length) {
        for (let protocol of protocols) {
          if (typeof protocol != "string" || !subprotocolRegex.test(protocol) || protocolSet.has(protocol))
            throw new SyntaxError(
              "An invalid or duplicated subprotocol was specified"
            );
          protocolSet.add(protocol);
        }
        opts.headers["Sec-WebSocket-Protocol"] = protocols.join(",");
      }
      if (opts.origin && (opts.protocolVersion < 13 ? opts.headers["Sec-WebSocket-Origin"] = opts.origin : opts.headers.Origin = opts.origin), parsedUrl.username || parsedUrl.password) {
        let username = querystring.unescape(parsedUrl.username), password = querystring.unescape(parsedUrl.password);
        opts.auth = `${username}:${password}`;
      }
      if (isIpcUrl) {
        let i = opts.path.indexOf(":");
        i === -1 ? (opts.socketPath = opts.path, opts.path = "") : (opts.socketPath = opts.path.slice(0, i), opts.path = opts.path.slice(i + 1));
      }
      let req;
      if (opts.followRedirects) {
        if (websocket._redirects === 0) {
          websocket._originalIpc = isIpcUrl, websocket._originalSecure = isSecure, websocket._originalHostOrSocketPath = isIpcUrl ? opts.socketPath : parsedUrl.host;
          let headers = options && options.headers;
          if (options = { ...options, headers: {} }, headers)
            for (let [key2, value] of Object.entries(headers))
              options.headers[key2.toLowerCase()] = value;
        } else if (websocket.listenerCount("redirect") === 0) {
          let isSameHost = isIpcUrl ? websocket._originalIpc ? opts.socketPath === websocket._originalHostOrSocketPath : !1 : websocket._originalIpc ? !1 : parsedUrl.host === websocket._originalHostOrSocketPath;
          (!isSameHost || websocket._originalSecure && !isSecure) && (delete opts.headers.authorization, delete opts.headers.cookie, isSameHost || delete opts.headers.host, opts.auth = void 0);
        }
        opts.auth && !options.headers.authorization && (options.headers.authorization = "Basic " + Buffer.from(opts.auth).toString("base64"));
        try {
          req = websocket._req = request(opts);
        } catch (err) {
          if (websocket._redirects === 0) throw err;
          emitErrorAndClose(websocket, err);
          return;
        }
        websocket._redirects && websocket.emit("redirect", websocket.url, req);
      } else
        req = websocket._req = request(opts);
      return opts.timeout && req.on("timeout", () => {
        abortHandshake(websocket, req, "Opening handshake has timed out");
      }), req.on("error", (err) => {
        req === null || req[kAborted] || (req = websocket._req = null, emitErrorAndClose(websocket, err));
      }), req.on("information", (info) => {
        req[kAborted] || abortHandshake(
          websocket,
          req,
          `Unexpected server response: ${info.statusCode}`
        );
      }), req.on("response", (res) => {
        if (req[kAborted]) return;
        let location = res.headers.location, statusCode = res.statusCode;
        if (location && opts.followRedirects && statusCode >= 300 && statusCode < 400) {
          if (++websocket._redirects > opts.maxRedirects) {
            abortHandshake(websocket, req, "Maximum redirects exceeded");
            return;
          }
          req.abort();
          let addr;
          try {
            addr = new URL2(location, address);
          } catch {
            let err = new SyntaxError(`Invalid URL: ${location}`);
            emitErrorAndClose(websocket, err);
            return;
          }
          initAsClient(websocket, addr, protocols, options);
        } else websocket.emit("unexpected-response", req, res) || abortHandshake(
          websocket,
          req,
          `Unexpected server response: ${res.statusCode}`
        );
      }), req.on("upgrade", (res, socket, head) => {
        if (req[kAborted] || (websocket.emit("upgrade", res), websocket.readyState !== WebSocket2.CONNECTING)) return;
        req = websocket._req = null;
        let upgrade = res.headers.upgrade;
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          abortHandshake(websocket, socket, "Invalid Upgrade header");
          return;
        }
        let digest = createHash("sha1").update(key + GUID).digest("base64");
        if (res.headers["sec-websocket-accept"] !== digest) {
          abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Accept header");
          return;
        }
        let serverProt = res.headers["sec-websocket-protocol"], protError;
        if (serverProt !== void 0 ? protocolSet.size ? protocolSet.has(serverProt) || (protError = "Server sent an invalid subprotocol") : protError = "Server sent a subprotocol but none was requested" : protocolSet.size && (protError = "Server sent no subprotocol"), protError) {
          abortHandshake(websocket, socket, protError);
          return;
        }
        serverProt && (websocket._protocol = serverProt);
        let secWebSocketExtensions = res.headers["sec-websocket-extensions"];
        if (secWebSocketExtensions !== void 0) {
          if (!perMessageDeflate) {
            abortHandshake(websocket, socket, "Server sent a Sec-WebSocket-Extensions header but no extension was requested");
            return;
          }
          let extensions;
          try {
            extensions = parse(secWebSocketExtensions);
          } catch {
            abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Extensions header");
            return;
          }
          let extensionNames = Object.keys(extensions);
          if (extensionNames.length !== 1 || extensionNames[0] !== PerMessageDeflate2.extensionName) {
            abortHandshake(websocket, socket, "Server indicated an extension that was not requested");
            return;
          }
          try {
            perMessageDeflate.accept(extensions[PerMessageDeflate2.extensionName]);
          } catch {
            abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Extensions header");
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
      }), opts.finishRequest ? opts.finishRequest(req, websocket) : req.end(), opts;
    }
    function emitErrorAndClose(websocket, err) {
      websocket._readyState = WebSocket2.CLOSING, websocket._errorEmitted = !0, websocket.emit("error", err), websocket.emitClose();
    }
    function netConnect(options) {
      return options.path = options.socketPath, net.connect(options);
    }
    function tlsConnect(options) {
      return options.path = void 0, !options.servername && options.servername !== "" && (options.servername = net.isIP(options.host) ? "" : options.host), tls.connect(options);
    }
    function abortHandshake(websocket, stream, message) {
      websocket._readyState = WebSocket2.CLOSING;
      let err = new Error(message);
      Error.captureStackTrace(err, abortHandshake), stream.setHeader ? (stream[kAborted] = !0, stream.abort(), stream.socket && !stream.socket.destroyed && stream.socket.destroy(), process.nextTick(emitErrorAndClose, websocket, err)) : (stream.destroy(err), stream.once("error", websocket.emit.bind(websocket, "error")), stream.once("close", websocket.emitClose.bind(websocket)));
    }
    function sendAfterClose(websocket, data, cb) {
      if (data) {
        let length = isBlob(data) ? data.size : toBuffer(data).length;
        websocket._socket ? websocket._sender._bufferedBytes += length : websocket._bufferedAmount += length;
      }
      if (cb) {
        let err = new Error(
          `WebSocket is not open: readyState ${websocket.readyState} (${readyStates[websocket.readyState]})`
        );
        process.nextTick(cb, err);
      }
    }
    function receiverOnConclude(code, reason) {
      let websocket = this[kWebSocket];
      websocket._closeFrameReceived = !0, websocket._closeCode = code, reason.length === 0 ? websocket._closeMessage = EMPTY_BUFFER : (websocket._closeMessage = Buffer.allocUnsafeSlow(reason.length), websocket._closeMessage.set(reason)), websocket._socket[kWebSocket] !== void 0 && (websocket._socket.removeListener("data", socketOnData), process.nextTick(resume, websocket._socket), code === 1005 ? websocket.close() : websocket.close(code, reason));
    }
    function receiverOnDrain() {
      let websocket = this[kWebSocket];
      websocket.isPaused || websocket._socket.resume();
    }
    function receiverOnError(err) {
      let websocket = this[kWebSocket];
      websocket._socket[kWebSocket] !== void 0 && (websocket._socket.removeListener("data", socketOnData), process.nextTick(resume, websocket._socket), websocket.close(err[kStatusCode])), websocket._errorEmitted || (websocket._errorEmitted = !0, websocket.emit("error", err));
    }
    function receiverOnFinish() {
      this[kWebSocket].emitClose();
    }
    function receiverOnMessage(data, isBinary) {
      this[kWebSocket].emit("message", data, isBinary);
    }
    function receiverOnPing(data) {
      let websocket = this[kWebSocket];
      websocket._autoPong && websocket.readyState === WebSocket2.OPEN && (websocket._maxPendingAutoPongs > 0 && websocket._pendingAutoPongs >= websocket._maxPendingAutoPongs ? websocket.terminate() : (websocket._pendingAutoPongs++, websocket.pong(data, !this._isServer, websocket._autoPongComplete))), websocket.emit("ping", data);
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
      let websocket = this[kWebSocket];
      websocket.readyState !== WebSocket2.CLOSED && (websocket.readyState === WebSocket2.OPEN && (websocket._readyState = WebSocket2.CLOSING, setCloseTimer(websocket)), this._socket.end(), websocket._errorEmitted || (websocket._errorEmitted = !0, websocket.emit("error", err)));
    }
    function setCloseTimer(websocket) {
      websocket._closeTimer = setTimeout(
        websocket._socket.destroy.bind(websocket._socket),
        websocket._closeTimeout
      );
    }
    function socketOnClose() {
      let websocket = this[kWebSocket];
      if (this.removeListener("close", socketOnClose), this.removeListener("data", socketOnData), this.removeListener("end", socketOnEnd), websocket._readyState = WebSocket2.CLOSING, !this._readableState.endEmitted && !websocket._closeFrameReceived && !websocket._receiver._writableState.errorEmitted && this._readableState.length !== 0) {
        let chunk = this.read(this._readableState.length);
        websocket._receiver.write(chunk);
      }
      websocket._receiver.end(), this[kWebSocket] = void 0, clearTimeout(websocket._closeTimer), websocket._receiver._writableState.finished || websocket._receiver._writableState.errorEmitted ? websocket.emitClose() : (websocket._receiver.on("error", receiverOnFinish), websocket._receiver.on("finish", receiverOnFinish));
    }
    function socketOnData(chunk) {
      this[kWebSocket]._receiver.write(chunk) || this.pause();
    }
    function socketOnEnd() {
      let websocket = this[kWebSocket];
      websocket._readyState = WebSocket2.CLOSING, websocket._receiver.end(), this.end();
    }
    function socketOnError() {
      let websocket = this[kWebSocket];
      this.removeListener("error", socketOnError), this.on("error", NOOP), websocket && (websocket._readyState = WebSocket2.CLOSING, this.destroy());
    }
  }
});

// node_modules/ws/lib/stream.js
var require_stream = __commonJS({
  "node_modules/ws/lib/stream.js"(exports2, module2) {
    "use strict";
    var WebSocket2 = require_websocket(), { Duplex } = require("stream");
    function emitClose(stream) {
      stream.emit("close");
    }
    function duplexOnEnd() {
      !this.destroyed && this._writableState.finished && this.destroy();
    }
    function duplexOnError(err) {
      this.removeListener("error", duplexOnError), this.destroy(), this.listenerCount("error") === 0 && this.emit("error", err);
    }
    function createWebSocketStream2(ws, options) {
      let terminateOnDestroy = !0, duplex = new Duplex({
        ...options,
        autoDestroy: !1,
        emitClose: !1,
        objectMode: !1,
        writableObjectMode: !1
      });
      return ws.on("message", function(msg, isBinary) {
        let data = !isBinary && duplex._readableState.objectMode ? msg.toString() : msg;
        duplex.push(data) || ws.pause();
      }), ws.once("error", function(err) {
        duplex.destroyed || (terminateOnDestroy = !1, duplex.destroy(err));
      }), ws.once("close", function() {
        duplex.destroyed || duplex.push(null);
      }), duplex._destroy = function(err, callback) {
        if (ws.readyState === ws.CLOSED) {
          callback(err), process.nextTick(emitClose, duplex);
          return;
        }
        let called = !1;
        ws.once("error", function(err2) {
          called = !0, callback(err2);
        }), ws.once("close", function() {
          called || callback(err), process.nextTick(emitClose, duplex);
        }), terminateOnDestroy && ws.terminate();
      }, duplex._final = function(callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function() {
            duplex._final(callback);
          });
          return;
        }
        ws._socket !== null && (ws._socket._writableState.finished ? (callback(), duplex._readableState.endEmitted && duplex.destroy()) : (ws._socket.once("finish", function() {
          callback();
        }), ws.close()));
      }, duplex._read = function() {
        ws.isPaused && ws.resume();
      }, duplex._write = function(chunk, encoding, callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function() {
            duplex._write(chunk, encoding, callback);
          });
          return;
        }
        ws.send(chunk, callback);
      }, duplex.on("end", duplexOnEnd), duplex.on("error", duplexOnError), duplex;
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
      let protocols = /* @__PURE__ */ new Set(), start = -1, end = -1, i = 0;
      for (i; i < header.length; i++) {
        let code = header.charCodeAt(i);
        if (end === -1 && tokenChars[code] === 1)
          start === -1 && (start = i);
        else if (i !== 0 && (code === 32 || code === 9))
          end === -1 && start !== -1 && (end = i);
        else if (code === 44) {
          if (start === -1)
            throw new SyntaxError(`Unexpected character at index ${i}`);
          end === -1 && (end = i);
          let protocol2 = header.slice(start, end);
          if (protocols.has(protocol2))
            throw new SyntaxError(`The "${protocol2}" subprotocol is duplicated`);
          protocols.add(protocol2), start = end = -1;
        } else
          throw new SyntaxError(`Unexpected character at index ${i}`);
      }
      if (start === -1 || end !== -1)
        throw new SyntaxError("Unexpected end of input");
      let protocol = header.slice(start, i);
      if (protocols.has(protocol))
        throw new SyntaxError(`The "${protocol}" subprotocol is duplicated`);
      return protocols.add(protocol), protocols;
    }
    module2.exports = { parse };
  }
});

// node_modules/ws/lib/websocket-server.js
var require_websocket_server = __commonJS({
  "node_modules/ws/lib/websocket-server.js"(exports2, module2) {
    "use strict";
    var EventEmitter = require("events"), http2 = require("http"), { Duplex } = require("stream"), { createHash } = require("crypto"), extension2 = require_extension(), PerMessageDeflate2 = require_permessage_deflate(), subprotocol2 = require_subprotocol(), WebSocket2 = require_websocket(), { CLOSE_TIMEOUT, GUID, kWebSocket } = require_constants(), keyRegex = /^[+/0-9A-Za-z]{22}==$/, RUNNING = 0, CLOSING = 1, CLOSED = 2, WebSocketServer2 = class extends EventEmitter {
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
        if (super(), options = {
          allowSynchronousEvents: !0,
          autoPong: !0,
          maxBufferedChunks: 256 * 1024,
          maxFragments: 16 * 1024,
          maxPayload: 100 * 1024 * 1024,
          maxPendingAutoPongs: 60,
          skipUTF8Validation: !1,
          perMessageDeflate: !1,
          handleProtocols: null,
          clientTracking: !0,
          closeTimeout: CLOSE_TIMEOUT,
          verifyClient: null,
          noServer: !1,
          backlog: null,
          // use default (511 as implemented in net.js)
          server: null,
          host: null,
          path: null,
          port: null,
          WebSocket: WebSocket2,
          ...options
        }, options.port == null && !options.server && !options.noServer || options.port != null && (options.server || options.noServer) || options.server && options.noServer)
          throw new TypeError(
            'One and only one of the "port", "server", or "noServer" options must be specified'
          );
        if (options.port != null ? (this._server = http2.createServer((req, res) => {
          let body = http2.STATUS_CODES[426];
          res.writeHead(426, {
            Connection: "Upgrade",
            "Content-Length": body.length,
            "Content-Type": "text/plain",
            Upgrade: "websocket"
          }), res.end(body);
        }), this._server.listen(
          options.port,
          options.host,
          options.backlog,
          callback
        )) : options.server && (this._server = options.server), this._server) {
          let emitConnection = this.emit.bind(this, "connection");
          this._removeListeners = addListeners(this._server, {
            listening: this.emit.bind(this, "listening"),
            error: this.emit.bind(this, "error"),
            upgrade: (req, socket, head) => {
              this.handleUpgrade(req, socket, head, emitConnection);
            }
          });
        }
        options.perMessageDeflate === !0 && (options.perMessageDeflate = {}), options.clientTracking && (this.clients = /* @__PURE__ */ new Set(), this._shouldEmitClose = !1), this.options = options, this._state = RUNNING;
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
        if (this.options.noServer)
          throw new Error('The server is operating in "noServer" mode');
        return this._server ? this._server.address() : null;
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
          cb && this.once("close", () => {
            cb(new Error("The server is not running"));
          }), process.nextTick(emitClose, this);
          return;
        }
        if (cb && this.once("close", cb), this._state !== CLOSING)
          if (this._state = CLOSING, this.options.noServer || this.options.server)
            this._server && (this._removeListeners(), this._removeListeners = this._server = null), this.clients ? this.clients.size ? this._shouldEmitClose = !0 : process.nextTick(emitClose, this) : process.nextTick(emitClose, this);
          else {
            let server2 = this._server;
            this._removeListeners(), this._removeListeners = this._server = null, server2.close(() => {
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
          let index = req.url.indexOf("?");
          if ((index !== -1 ? req.url.slice(0, index) : req.url) !== this.options.path) return !1;
        }
        return !0;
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
        let key = req.headers["sec-websocket-key"], upgrade = req.headers.upgrade, version = req.headers["sec-websocket-version"];
        if (req.method !== "GET") {
          abortHandshakeOrEmitwsClientError(this, req, socket, 405, "Invalid HTTP method", {
            Allow: "GET"
          });
          return;
        }
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, "Invalid Upgrade header");
          return;
        }
        if (key === void 0 || !keyRegex.test(key)) {
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, "Missing or invalid Sec-WebSocket-Key header");
          return;
        }
        if (version !== "13" && version !== "8") {
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, "Missing or invalid Sec-WebSocket-Version header", {
            "Sec-WebSocket-Version": "13, 8"
          });
          return;
        }
        if (!this.shouldHandle(req)) {
          abortHandshake(socket, 400);
          return;
        }
        let secWebSocketProtocol = req.headers["sec-websocket-protocol"], protocols = /* @__PURE__ */ new Set();
        if (secWebSocketProtocol !== void 0)
          try {
            protocols = subprotocol2.parse(secWebSocketProtocol);
          } catch {
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, "Invalid Sec-WebSocket-Protocol header");
            return;
          }
        let secWebSocketExtensions = req.headers["sec-websocket-extensions"], extensions = {};
        if (this.options.perMessageDeflate && secWebSocketExtensions !== void 0) {
          let perMessageDeflate = new PerMessageDeflate2({
            ...this.options.perMessageDeflate,
            isServer: !0,
            maxPayload: this.options.maxPayload
          });
          try {
            let offers = extension2.parse(secWebSocketExtensions);
            offers[PerMessageDeflate2.extensionName] && (perMessageDeflate.accept(offers[PerMessageDeflate2.extensionName]), extensions[PerMessageDeflate2.extensionName] = perMessageDeflate);
          } catch {
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, "Invalid or unacceptable Sec-WebSocket-Extensions header");
            return;
          }
        }
        if (this.options.verifyClient) {
          let info = {
            origin: req.headers[`${version === "8" ? "sec-websocket-origin" : "origin"}`],
            secure: !!(req.socket.authorized || req.socket.encrypted),
            req
          };
          if (this.options.verifyClient.length === 2) {
            this.options.verifyClient(info, (verified, code, message, headers) => {
              if (!verified)
                return abortHandshake(socket, code || 401, message, headers);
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
        if (socket[kWebSocket])
          throw new Error(
            "server.handleUpgrade() was called more than once with the same socket, possibly due to a misconfiguration"
          );
        if (this._state > RUNNING) return abortHandshake(socket, 503);
        let headers = [
          "HTTP/1.1 101 Switching Protocols",
          "Upgrade: websocket",
          "Connection: Upgrade",
          `Sec-WebSocket-Accept: ${createHash("sha1").update(key + GUID).digest("base64")}`
        ], ws = new this.options.WebSocket(null, void 0, this.options);
        if (protocols.size) {
          let protocol = this.options.handleProtocols ? this.options.handleProtocols(protocols, req) : protocols.values().next().value;
          protocol && (headers.push(`Sec-WebSocket-Protocol: ${protocol}`), ws._protocol = protocol);
        }
        if (extensions[PerMessageDeflate2.extensionName]) {
          let params = extensions[PerMessageDeflate2.extensionName].params, value = extension2.format({
            [PerMessageDeflate2.extensionName]: [params]
          });
          headers.push(`Sec-WebSocket-Extensions: ${value}`), ws._extensions = extensions;
        }
        this.emit("headers", headers, req), socket.write(headers.concat(`\r
`).join(`\r
`)), socket.removeListener("error", socketOnError), ws.setSocket(socket, head, {
          allowSynchronousEvents: this.options.allowSynchronousEvents,
          maxBufferedChunks: this.options.maxBufferedChunks,
          maxFragments: this.options.maxFragments,
          maxPayload: this.options.maxPayload,
          skipUTF8Validation: this.options.skipUTF8Validation
        }), this.clients && (this.clients.add(ws), ws.on("close", () => {
          this.clients.delete(ws), this._shouldEmitClose && !this.clients.size && process.nextTick(emitClose, this);
        })), cb(ws, req);
      }
    };
    module2.exports = WebSocketServer2;
    function addListeners(server2, map) {
      for (let event of Object.keys(map)) server2.on(event, map[event]);
      return function() {
        for (let event of Object.keys(map))
          server2.removeListener(event, map[event]);
      };
    }
    function emitClose(server2) {
      server2._state = CLOSED, server2.emit("close");
    }
    function socketOnError() {
      this.destroy();
    }
    function abortHandshake(socket, code, message, headers) {
      message = message || http2.STATUS_CODES[code], headers = {
        Connection: "close",
        "Content-Type": "text/html",
        "Content-Length": Buffer.byteLength(message),
        ...headers
      }, socket.once("finish", socket.destroy), socket.end(
        `HTTP/1.1 ${code} ${http2.STATUS_CODES[code]}\r
` + Object.keys(headers).map((h) => `${h}: ${headers[h]}`).join(`\r
`) + `\r
\r
` + message
      );
    }
    function abortHandshakeOrEmitwsClientError(server2, req, socket, code, message, headers) {
      if (server2.listenerCount("wsClientError")) {
        let err = new Error(message);
        Error.captureStackTrace(err, abortHandshakeOrEmitwsClientError), server2.emit("wsClientError", err, socket, req);
      } else
        abortHandshake(socket, code, message, headers);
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
      return mod && mod.__esModule ? mod : { default: mod };
    };
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.list = void 0;
    exports2.exists = exists;
    exports2.hasFlag = hasFlag;
    exports2.getKeyIndexes = getKeyIndexes;
    var commands_json_1 = __importDefault(require_commands()), commandMetadata = commands_json_1.default;
    exports2.list = Object.keys(commandMetadata);
    var flags = {};
    exports2.list.forEach((commandName) => {
      flags[commandName] = commandMetadata[commandName].flags.reduce(function(flags2, flag) {
        return flags2[flag] = !0, flags2;
      }, {});
    });
    function exists(commandName, options) {
      return commandName = options?.caseInsensitive ? String(commandName).toLowerCase() : commandName, !!commandMetadata[commandName];
    }
    function hasFlag(commandName, flag, options) {
      if (commandName = options?.nameCaseInsensitive ? String(commandName).toLowerCase() : commandName, !flags[commandName])
        throw new Error("Unknown command " + commandName);
      return !!flags[commandName][flag];
    }
    function getKeyIndexes(commandName, args, options) {
      commandName = options?.nameCaseInsensitive ? String(commandName).toLowerCase() : commandName;
      let command = commandMetadata[commandName];
      if (!command)
        throw new Error("Unknown command " + commandName);
      if (!Array.isArray(args))
        throw new Error("Expect args to be an array");
      let resolvedCommand = command;
      for (let i = 0; i < args.length && resolvedCommand.subcommands; i++) {
        let subcommand = resolvedCommand.subcommands[String(args[i]).toLowerCase()];
        if (!subcommand)
          break;
        resolvedCommand = subcommand;
      }
      let keys = [], parseExternalKey = !!(options && options.parseExternalKey), takeDynamicKeys = (args2, startIndex) => {
        let keys2 = [], keyStop = Number(args2[startIndex]);
        for (let i = 0; i < keyStop; i++)
          keys2.push(i + startIndex + 1);
        return keys2;
      }, takeKeyAfterToken = (args2, startIndex, token) => {
        for (let i = startIndex; i < args2.length - 1; i += 1)
          if (String(args2[i]).toLowerCase() === token.toLowerCase())
            return i + 1;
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
          let numKeys = Number(args[0]);
          for (let i = 0; i < numKeys; i++)
            keys.push(1 + i * 2);
          break;
        }
        case "georadius": {
          keys.push(0);
          let storeKey = takeKeyAfterToken(args, 5, "STORE");
          storeKey && keys.push(storeKey);
          let distKey = takeKeyAfterToken(args, 5, "STOREDIST");
          distKey && keys.push(distKey);
          break;
        }
        case "georadiusbymember": {
          keys.push(0);
          let storeKey = takeKeyAfterToken(args, 4, "STORE");
          storeKey && keys.push(storeKey);
          let distKey = takeKeyAfterToken(args, 4, "STOREDIST");
          distKey && keys.push(distKey);
          break;
        }
        case "sort":
        case "sort_ro":
          keys.push(0);
          for (let i = 1; i < args.length - 1; i++) {
            let arg = args[i];
            if (typeof arg != "string")
              continue;
            let directive = arg.toUpperCase();
            directive === "GET" ? (i += 1, arg = args[i], arg !== "#" && (parseExternalKey ? keys.push([i, getExternalKeyNameLength(arg)]) : keys.push(i))) : directive === "BY" ? (i += 1, parseExternalKey ? keys.push([i, getExternalKeyNameLength(args[i])]) : keys.push(i)) : directive === "STORE" && (i += 1, keys.push(i));
          }
          break;
        case "migrate":
          if (args[2] === "")
            for (let i = 5; i < args.length - 1; i++) {
              let arg = args[i];
              if (typeof arg == "string" && arg.toUpperCase() === "KEYS") {
                for (let j = i + 1; j < args.length; j++)
                  keys.push(j);
                break;
              }
            }
          else
            keys.push(2);
          break;
        case "xreadgroup":
        case "xread":
          for (let i = commandName === "xread" ? 0 : 3; i < args.length - 1; i++)
            if (String(args[i]).toUpperCase() === "STREAMS") {
              for (let j = i + 1; j <= i + (args.length - 1 - i) / 2; j++)
                keys.push(j);
              break;
            }
          break;
        default:
          if (resolvedCommand.step > 0) {
            let keyStart = resolvedCommand.keyStart - 1, keyStop = resolvedCommand.keyStop > 0 ? resolvedCommand.keyStop : args.length + resolvedCommand.keyStop + 1;
            for (let i = keyStart; i < keyStop; i += resolvedCommand.step)
              keys.push(i);
          }
          break;
      }
      return keys;
    }
    function getExternalKeyNameLength(key) {
      typeof key != "string" && (key = String(key));
      let hashPos = key.indexOf("->");
      return hashPos === -1 ? key.length : hashPos;
    }
  }
});

// node_modules/redis-errors/lib/old.js
var require_old = __commonJS({
  "node_modules/redis-errors/lib/old.js"(exports2, module2) {
    "use strict";
    var assert = require("assert"), util = require("util");
    function RedisError(message) {
      Object.defineProperty(this, "message", {
        value: message || "",
        configurable: !0,
        writable: !0
      }), Error.captureStackTrace(this, this.constructor);
    }
    util.inherits(RedisError, Error);
    Object.defineProperty(RedisError.prototype, "name", {
      value: "RedisError",
      configurable: !0,
      writable: !0
    });
    function ParserError(message, buffer, offset) {
      assert(buffer), assert.strictEqual(typeof offset, "number"), Object.defineProperty(this, "message", {
        value: message || "",
        configurable: !0,
        writable: !0
      });
      let tmp = Error.stackTraceLimit;
      Error.stackTraceLimit = 2, Error.captureStackTrace(this, this.constructor), Error.stackTraceLimit = tmp, this.offset = offset, this.buffer = buffer;
    }
    util.inherits(ParserError, RedisError);
    Object.defineProperty(ParserError.prototype, "name", {
      value: "ParserError",
      configurable: !0,
      writable: !0
    });
    function ReplyError(message) {
      Object.defineProperty(this, "message", {
        value: message || "",
        configurable: !0,
        writable: !0
      });
      let tmp = Error.stackTraceLimit;
      Error.stackTraceLimit = 2, Error.captureStackTrace(this, this.constructor), Error.stackTraceLimit = tmp;
    }
    util.inherits(ReplyError, RedisError);
    Object.defineProperty(ReplyError.prototype, "name", {
      value: "ReplyError",
      configurable: !0,
      writable: !0
    });
    function AbortError(message) {
      Object.defineProperty(this, "message", {
        value: message || "",
        configurable: !0,
        writable: !0
      }), Error.captureStackTrace(this, this.constructor);
    }
    util.inherits(AbortError, RedisError);
    Object.defineProperty(AbortError.prototype, "name", {
      value: "AbortError",
      configurable: !0,
      writable: !0
    });
    function InterruptError(message) {
      Object.defineProperty(this, "message", {
        value: message || "",
        configurable: !0,
        writable: !0
      }), Error.captureStackTrace(this, this.constructor);
    }
    util.inherits(InterruptError, AbortError);
    Object.defineProperty(InterruptError.prototype, "name", {
      value: "InterruptError",
      configurable: !0,
      writable: !0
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
    var assert = require("assert"), RedisError = class extends Error {
      get name() {
        return this.constructor.name;
      }
    }, ParserError = class extends RedisError {
      constructor(message, buffer, offset) {
        assert(buffer), assert.strictEqual(typeof offset, "number");
        let tmp = Error.stackTraceLimit;
        Error.stackTraceLimit = 2, super(message), Error.stackTraceLimit = tmp, this.offset = offset, this.buffer = buffer;
      }
      get name() {
        return this.constructor.name;
      }
    }, ReplyError = class extends RedisError {
      constructor(message) {
        let tmp = Error.stackTraceLimit;
        Error.stackTraceLimit = 2, super(message), Error.stackTraceLimit = tmp;
      }
      get name() {
        return this.constructor.name;
      }
    }, AbortError = class extends RedisError {
      get name() {
        return this.constructor.name;
      }
    }, InterruptError = class extends AbortError {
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.tryCatch = exports2.errorObj = void 0;
    exports2.errorObj = { e: {} };
    var tryCatchTarget;
    function tryCatcher(err, val) {
      try {
        let target = tryCatchTarget;
        return tryCatchTarget = null, target.apply(this, arguments);
      } catch (e2) {
        return exports2.errorObj.e = e2, exports2.errorObj;
      }
    }
    function tryCatch(fn) {
      return tryCatchTarget = fn, tryCatcher;
    }
    exports2.tryCatch = tryCatch;
  }
});

// node_modules/standard-as-callback/built/index.js
var require_built2 = __commonJS({
  "node_modules/standard-as-callback/built/index.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var utils_1 = require_utils();
    function throwLater(e2) {
      setTimeout(function() {
        throw e2;
      }, 0);
    }
    function asCallback(promise, nodeback, options) {
      return typeof nodeback == "function" && promise.then((val) => {
        let ret;
        options !== void 0 && Object(options).spread && Array.isArray(val) ? ret = utils_1.tryCatch(nodeback).apply(void 0, [null].concat(val)) : ret = val === void 0 ? utils_1.tryCatch(nodeback)(null) : utils_1.tryCatch(nodeback)(null, val), ret === utils_1.errorObj && throwLater(ret.e);
      }, (cause) => {
        if (!cause) {
          let newReason = new Error(cause + "");
          Object.assign(newReason, { cause }), cause = newReason;
        }
        let ret = utils_1.tryCatch(nodeback)(cause);
        ret === utils_1.errorObj && throwLater(ret.e);
      }), promise;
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
      let char, i = 0, p = 0, utf8 = [], len = str.length;
      for (; i < len; i++)
        char = str.charCodeAt(i), char < 128 ? utf8[p++] = char : char < 2048 ? (utf8[p++] = char >> 6 | 192, utf8[p++] = char & 63 | 128) : (char & 64512) === 55296 && i + 1 < str.length && (str.charCodeAt(i + 1) & 64512) === 56320 ? (char = 65536 + ((char & 1023) << 10) + (str.charCodeAt(++i) & 1023), utf8[p++] = char >> 18 | 240, utf8[p++] = char >> 12 & 63 | 128, utf8[p++] = char >> 6 & 63 | 128, utf8[p++] = char & 63 | 128) : ((char & 63488) === 55296 && (char = 65533), utf8[p++] = char >> 12 | 224, utf8[p++] = char >> 6 & 63 | 128, utf8[p++] = char & 63 | 128);
      return utf8;
    }
    function generate(str) {
      let char, i = 0, start = -1, done = !1, result = 0, resultHash = 0, utf8 = typeof str == "string" ? toUTF8Array(str) : str, len = utf8.length;
      for (; i < len; ) {
        if (char = utf8[i++], done || start === -1)
          !done && char === 123 && (start = i);
        else if (char !== 125)
          resultHash = lookup[(char ^ resultHash >> 8) & 255] ^ resultHash << 8;
        else {
          if (i - 1 !== start)
            return resultHash & 16383;
          done = !0;
        }
        result = lookup[(char ^ result >> 8) & 255] ^ result << 8;
      }
      return result & 16383;
    }
    var calculateSlot = generate;
    calculateSlot.generateMulti = function(keys) {
      let i = 1, len = keys.length, base = generate(keys[0]);
      for (; i < len; )
        if (generate(keys[i++]) !== base)
          return -1;
      return base;
    };
    module2.exports = calculateSlot;
  }
});

// node_modules/ioredis/built/utils/defaults.js
var require_defaults = __commonJS({
  "node_modules/ioredis/built/utils/defaults.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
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
      return value != null && typeof value != "function" && isLength(value.length);
    }
    function isObject(value) {
      return value !== null && (typeof value == "object" || typeof value == "function");
    }
    function isIndex(value, length = Number.MAX_SAFE_INTEGER) {
      switch (typeof value) {
        case "number":
          return Number.isInteger(value) && value >= 0 && value < length;
        case "symbol":
          return !1;
        case "string":
          return IS_UNSIGNED_INTEGER.test(value);
      }
    }
    function isIterateeCall(value, index, object) {
      return isObject(object) && (typeof index == "number" && isArrayLike(object) && isIndex(index) && index < object.length || typeof index == "string" && index in object) ? eq(object[index], value) : !1;
    }
    function defaults(object, ...sources) {
      object = Object(object);
      let objectProto = Object.prototype, length = sources.length, guard = length > 2 ? sources[2] : void 0;
      guard && isIterateeCall(sources[0], sources[1], guard) && (length = 1);
      for (let i = 0; i < length; i++) {
        if (isNil(sources[i]))
          continue;
        let source = sources[i];
        for (let key in source) {
          let value = object[key];
          (value === void 0 || !objectProto.hasOwnProperty.call(object, key) && eq(value, objectProto[key])) && (object[key] = source[key]);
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.isArguments = void 0;
    function getTag(value) {
      return value == null ? value === void 0 ? "[object Undefined]" : "[object Null]" : Object.prototype.toString.call(value);
    }
    function isArguments(value) {
      return value !== null && typeof value == "object" && getTag(value) === "[object Arguments]";
    }
    exports2.isArguments = isArguments;
  }
});

// node_modules/ioredis/built/utils/lodash.js
var require_lodash = __commonJS({
  "node_modules/ioredis/built/utils/lodash.js"(exports2) {
    "use strict";
    var __createBinding = exports2 && exports2.__createBinding || (Object.create ? (function(o, m, k, k2) {
      k2 === void 0 && (k2 = k);
      var desc = Object.getOwnPropertyDescriptor(m, k);
      (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) && (desc = { enumerable: !0, get: function() {
        return m[k];
      } }), Object.defineProperty(o, k2, desc);
    }) : (function(o, m, k, k2) {
      k2 === void 0 && (k2 = k), o[k2] = m[k];
    })), __exportStar = exports2 && exports2.__exportStar || function(m, exports3) {
      for (var p in m) p !== "default" && !Object.prototype.hasOwnProperty.call(exports3, p) && __createBinding(exports3, m, p);
    };
    Object.defineProperty(exports2, "__esModule", { value: !0 });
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
    var s = 1e3, m = s * 60, h = m * 60, d = h * 24, w = d * 7, y = d * 365.25;
    module2.exports = function(val, options) {
      options = options || {};
      var type = typeof val;
      if (type === "string" && val.length > 0)
        return parse(val);
      if (type === "number" && isFinite(val))
        return options.long ? fmtLong(val) : fmtShort(val);
      throw new Error(
        "val is not a non-empty string or a valid number. val=" + JSON.stringify(val)
      );
    };
    function parse(str) {
      if (str = String(str), !(str.length > 100)) {
        var match = /^(-?(?:\d+)?\.?\d+) *(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)?$/i.exec(
          str
        );
        if (match) {
          var n2 = parseFloat(match[1]), type = (match[2] || "ms").toLowerCase();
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
              return;
          }
        }
      }
    }
    function fmtShort(ms) {
      var msAbs = Math.abs(ms);
      return msAbs >= d ? Math.round(ms / d) + "d" : msAbs >= h ? Math.round(ms / h) + "h" : msAbs >= m ? Math.round(ms / m) + "m" : msAbs >= s ? Math.round(ms / s) + "s" : ms + "ms";
    }
    function fmtLong(ms) {
      var msAbs = Math.abs(ms);
      return msAbs >= d ? plural(ms, msAbs, d, "day") : msAbs >= h ? plural(ms, msAbs, h, "hour") : msAbs >= m ? plural(ms, msAbs, m, "minute") : msAbs >= s ? plural(ms, msAbs, s, "second") : ms + " ms";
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
      createDebug.debug = createDebug, createDebug.default = createDebug, createDebug.coerce = coerce, createDebug.disable = disable, createDebug.enable = enable, createDebug.enabled = enabled, createDebug.humanize = require_ms(), createDebug.destroy = destroy, Object.keys(env).forEach((key) => {
        createDebug[key] = env[key];
      }), createDebug.names = [], createDebug.skips = [], createDebug.formatters = {};
      function selectColor(namespace) {
        let hash2 = 0;
        for (let i = 0; i < namespace.length; i++)
          hash2 = (hash2 << 5) - hash2 + namespace.charCodeAt(i), hash2 |= 0;
        return createDebug.colors[Math.abs(hash2) % createDebug.colors.length];
      }
      createDebug.selectColor = selectColor;
      function createDebug(namespace) {
        let prevTime, enableOverride = null, namespacesCache, enabledCache;
        function debug(...args) {
          if (!debug.enabled)
            return;
          let self = debug, curr = Number(/* @__PURE__ */ new Date()), ms = curr - (prevTime || curr);
          self.diff = ms, self.prev = prevTime, self.curr = curr, prevTime = curr, args[0] = createDebug.coerce(args[0]), typeof args[0] != "string" && args.unshift("%O");
          let index = 0;
          args[0] = args[0].replace(/%([a-zA-Z%])/g, (match, format) => {
            if (match === "%%")
              return "%";
            index++;
            let formatter = createDebug.formatters[format];
            if (typeof formatter == "function") {
              let val = args[index];
              match = formatter.call(self, val), args.splice(index, 1), index--;
            }
            return match;
          }), createDebug.formatArgs.call(self, args), (self.log || createDebug.log).apply(self, args);
        }
        return debug.namespace = namespace, debug.useColors = createDebug.useColors(), debug.color = createDebug.selectColor(namespace), debug.extend = extend, debug.destroy = createDebug.destroy, Object.defineProperty(debug, "enabled", {
          enumerable: !0,
          configurable: !1,
          get: () => enableOverride !== null ? enableOverride : (namespacesCache !== createDebug.namespaces && (namespacesCache = createDebug.namespaces, enabledCache = createDebug.enabled(namespace)), enabledCache),
          set: (v) => {
            enableOverride = v;
          }
        }), typeof createDebug.init == "function" && createDebug.init(debug), debug;
      }
      function extend(namespace, delimiter) {
        let newDebug = createDebug(this.namespace + (typeof delimiter > "u" ? ":" : delimiter) + namespace);
        return newDebug.log = this.log, newDebug;
      }
      function enable(namespaces) {
        createDebug.save(namespaces), createDebug.namespaces = namespaces, createDebug.names = [], createDebug.skips = [];
        let split = (typeof namespaces == "string" ? namespaces : "").trim().replace(/\s+/g, ",").split(",").filter(Boolean);
        for (let ns of split)
          ns[0] === "-" ? createDebug.skips.push(ns.slice(1)) : createDebug.names.push(ns);
      }
      function matchesTemplate(search, template) {
        let searchIndex = 0, templateIndex = 0, starIndex = -1, matchIndex = 0;
        for (; searchIndex < search.length; )
          if (templateIndex < template.length && (template[templateIndex] === search[searchIndex] || template[templateIndex] === "*"))
            template[templateIndex] === "*" ? (starIndex = templateIndex, matchIndex = searchIndex, templateIndex++) : (searchIndex++, templateIndex++);
          else if (starIndex !== -1)
            templateIndex = starIndex + 1, matchIndex++, searchIndex = matchIndex;
          else
            return !1;
        for (; templateIndex < template.length && template[templateIndex] === "*"; )
          templateIndex++;
        return templateIndex === template.length;
      }
      function disable() {
        let namespaces = [
          ...createDebug.names,
          ...createDebug.skips.map((namespace) => "-" + namespace)
        ].join(",");
        return createDebug.enable(""), namespaces;
      }
      function enabled(name) {
        for (let skip of createDebug.skips)
          if (matchesTemplate(name, skip))
            return !1;
        for (let ns of createDebug.names)
          if (matchesTemplate(name, ns))
            return !0;
        return !1;
      }
      function coerce(val) {
        return val instanceof Error ? val.stack || val.message : val;
      }
      function destroy() {
        console.warn("Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`.");
      }
      return createDebug.enable(createDebug.load()), createDebug;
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
      let warned = !1;
      return () => {
        warned || (warned = !0, console.warn("Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`."));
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
      if (typeof window < "u" && window.process && (window.process.type === "renderer" || window.process.__nwjs))
        return !0;
      if (typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().match(/(edge|trident)\/(\d+)/))
        return !1;
      let m;
      return typeof document < "u" && document.documentElement && document.documentElement.style && document.documentElement.style.WebkitAppearance || // Is firebug? http://stackoverflow.com/a/398120/376773
      typeof window < "u" && window.console && (window.console.firebug || window.console.exception && window.console.table) || // Is firefox >= v31?
      // https://developer.mozilla.org/en-US/docs/Tools/Web_Console#Styling_messages
      typeof navigator < "u" && navigator.userAgent && (m = navigator.userAgent.toLowerCase().match(/firefox\/(\d+)/)) && parseInt(m[1], 10) >= 31 || // Double check webkit in userAgent just in case we are in a worker
      typeof navigator < "u" && navigator.userAgent && navigator.userAgent.toLowerCase().match(/applewebkit\/(\d+)/);
    }
    function formatArgs(args) {
      if (args[0] = (this.useColors ? "%c" : "") + this.namespace + (this.useColors ? " %c" : " ") + args[0] + (this.useColors ? "%c " : " ") + "+" + module2.exports.humanize(this.diff), !this.useColors)
        return;
      let c = "color: " + this.color;
      args.splice(1, 0, c, "color: inherit");
      let index = 0, lastC = 0;
      args[0].replace(/%[a-zA-Z%]/g, (match) => {
        match !== "%%" && (index++, match === "%c" && (lastC = index));
      }), args.splice(lastC, 0, c);
    }
    exports2.log = console.debug || console.log || (() => {
    });
    function save(namespaces) {
      try {
        namespaces ? exports2.storage.setItem("debug", namespaces) : exports2.storage.removeItem("debug");
      } catch {
      }
    }
    function load() {
      let r;
      try {
        r = exports2.storage.getItem("debug") || exports2.storage.getItem("DEBUG");
      } catch {
      }
      return !r && typeof process < "u" && "env" in process && (r = process.env.DEBUG), r;
    }
    function localstorage() {
      try {
        return localStorage;
      } catch {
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
      let prefix = flag.startsWith("-") ? "" : flag.length === 1 ? "-" : "--", position = argv.indexOf(prefix + flag), terminatorPosition = argv.indexOf("--");
      return position !== -1 && (terminatorPosition === -1 || position < terminatorPosition);
    };
  }
});

// node_modules/supports-color/index.js
var require_supports_color = __commonJS({
  "node_modules/supports-color/index.js"(exports2, module2) {
    "use strict";
    var os = require("os"), tty = require("tty"), hasFlag = require_has_flag(), { env } = process, forceColor;
    hasFlag("no-color") || hasFlag("no-colors") || hasFlag("color=false") || hasFlag("color=never") ? forceColor = 0 : (hasFlag("color") || hasFlag("colors") || hasFlag("color=true") || hasFlag("color=always")) && (forceColor = 1);
    "FORCE_COLOR" in env && (env.FORCE_COLOR === "true" ? forceColor = 1 : env.FORCE_COLOR === "false" ? forceColor = 0 : forceColor = env.FORCE_COLOR.length === 0 ? 1 : Math.min(parseInt(env.FORCE_COLOR, 10), 3));
    function translateLevel(level) {
      return level === 0 ? !1 : {
        level,
        hasBasic: !0,
        has256: level >= 2,
        has16m: level >= 3
      };
    }
    function supportsColor(haveStream, streamIsTTY) {
      if (forceColor === 0)
        return 0;
      if (hasFlag("color=16m") || hasFlag("color=full") || hasFlag("color=truecolor"))
        return 3;
      if (hasFlag("color=256"))
        return 2;
      if (haveStream && !streamIsTTY && forceColor === void 0)
        return 0;
      let min = forceColor || 0;
      if (env.TERM === "dumb")
        return min;
      if (process.platform === "win32") {
        let osRelease = os.release().split(".");
        return Number(osRelease[0]) >= 10 && Number(osRelease[2]) >= 10586 ? Number(osRelease[2]) >= 14931 ? 3 : 2 : 1;
      }
      if ("CI" in env)
        return ["TRAVIS", "CIRCLECI", "APPVEYOR", "GITLAB_CI", "GITHUB_ACTIONS", "BUILDKITE"].some((sign) => sign in env) || env.CI_NAME === "codeship" ? 1 : min;
      if ("TEAMCITY_VERSION" in env)
        return /^(9\.(0*[1-9]\d*)\.|\d{2,}\.)/.test(env.TEAMCITY_VERSION) ? 1 : 0;
      if (env.COLORTERM === "truecolor")
        return 3;
      if ("TERM_PROGRAM" in env) {
        let version = parseInt((env.TERM_PROGRAM_VERSION || "").split(".")[0], 10);
        switch (env.TERM_PROGRAM) {
          case "iTerm.app":
            return version >= 3 ? 3 : 2;
          case "Apple_Terminal":
            return 2;
        }
      }
      return /-256(color)?$/i.test(env.TERM) ? 2 : /^screen|^xterm|^vt100|^vt220|^rxvt|color|ansi|cygwin|linux/i.test(env.TERM) || "COLORTERM" in env ? 1 : min;
    }
    function getSupportLevel(stream) {
      let level = supportsColor(stream, stream && stream.isTTY);
      return translateLevel(level);
    }
    module2.exports = {
      supportsColor: getSupportLevel,
      stdout: translateLevel(supportsColor(!0, tty.isatty(1))),
      stderr: translateLevel(supportsColor(!0, tty.isatty(2)))
    };
  }
});

// node_modules/debug/src/node.js
var require_node = __commonJS({
  "node_modules/debug/src/node.js"(exports2, module2) {
    var tty = require("tty"), util = require("util");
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
      let supportsColor = require_supports_color();
      supportsColor && (supportsColor.stderr || supportsColor).level >= 2 && (exports2.colors = [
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
      ]);
    } catch {
    }
    exports2.inspectOpts = Object.keys(process.env).filter((key) => /^debug_/i.test(key)).reduce((obj, key) => {
      let prop = key.substring(6).toLowerCase().replace(/_([a-z])/g, (_, k) => k.toUpperCase()), val = process.env[key];
      return /^(yes|on|true|enabled)$/i.test(val) ? val = !0 : /^(no|off|false|disabled)$/i.test(val) ? val = !1 : val === "null" ? val = null : val = Number(val), obj[prop] = val, obj;
    }, {});
    function useColors() {
      return "colors" in exports2.inspectOpts ? !!exports2.inspectOpts.colors : tty.isatty(process.stderr.fd);
    }
    function formatArgs(args) {
      let { namespace: name, useColors: useColors2 } = this;
      if (useColors2) {
        let c = this.color, colorCode = "\x1B[3" + (c < 8 ? c : "8;5;" + c), prefix = `  ${colorCode};1m${name} \x1B[0m`;
        args[0] = prefix + args[0].split(`
`).join(`
` + prefix), args.push(colorCode + "m+" + module2.exports.humanize(this.diff) + "\x1B[0m");
      } else
        args[0] = getDate() + name + " " + args[0];
    }
    function getDate() {
      return exports2.inspectOpts.hideDate ? "" : (/* @__PURE__ */ new Date()).toISOString() + " ";
    }
    function log(...args) {
      return process.stderr.write(util.formatWithOptions(exports2.inspectOpts, ...args) + `
`);
    }
    function save(namespaces) {
      namespaces ? process.env.DEBUG = namespaces : delete process.env.DEBUG;
    }
    function load() {
      return process.env.DEBUG;
    }
    function init(debug) {
      debug.inspectOpts = {};
      let keys = Object.keys(exports2.inspectOpts);
      for (let i = 0; i < keys.length; i++)
        debug.inspectOpts[keys[i]] = exports2.inspectOpts[keys[i]];
    }
    module2.exports = require_common()(exports2);
    var { formatters } = module2.exports;
    formatters.o = function(v) {
      return this.inspectOpts.colors = this.useColors, util.inspect(v, this.inspectOpts).split(`
`).map((str) => str.trim()).join(" ");
    };
    formatters.O = function(v) {
      return this.inspectOpts.colors = this.useColors, util.inspect(v, this.inspectOpts);
    };
  }
});

// node_modules/debug/src/index.js
var require_src = __commonJS({
  "node_modules/debug/src/index.js"(exports2, module2) {
    typeof process > "u" || process.type === "renderer" || process.browser === !0 || process.__nwjs ? module2.exports = require_browser() : module2.exports = require_node();
  }
});

// node_modules/ioredis/built/utils/debug.js
var require_debug = __commonJS({
  "node_modules/ioredis/built/utils/debug.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.genRedactedString = exports2.getStringValue = exports2.MAX_ARGUMENT_LENGTH = void 0;
    var debug_1 = require_src(), MAX_ARGUMENT_LENGTH = 200;
    exports2.MAX_ARGUMENT_LENGTH = MAX_ARGUMENT_LENGTH;
    var NAMESPACE_PREFIX = "ioredis";
    function getStringValue(v) {
      if (v !== null)
        switch (typeof v) {
          case "boolean":
            return;
          case "number":
            return;
          case "object":
            if (Buffer.isBuffer(v))
              return v.toString("hex");
            if (Array.isArray(v))
              return v.join(",");
            try {
              return JSON.stringify(v);
            } catch {
              return;
            }
          case "string":
            return v;
        }
    }
    exports2.getStringValue = getStringValue;
    function genRedactedString(str, maxLen) {
      let { length } = str;
      return length <= maxLen ? str : str.slice(0, maxLen) + ' ... <REDACTED full-length="' + length + '">';
    }
    exports2.genRedactedString = genRedactedString;
    function genDebugFunction(namespace) {
      let fn = (0, debug_1.default)(`${NAMESPACE_PREFIX}:${namespace}`);
      function wrappedDebug(...args) {
        if (fn.enabled) {
          for (let i = 1; i < args.length; i++) {
            let str = getStringValue(args[i]);
            typeof str == "string" && str.length > MAX_ARGUMENT_LENGTH && (args[i] = genRedactedString(str, MAX_ARGUMENT_LENGTH));
          }
          return fn.apply(null, args);
        }
      }
      return Object.defineProperties(wrappedDebug, {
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
          set(l2) {
            fn.log = l2;
          }
        }
      }), wrappedDebug;
    }
    exports2.default = genDebugFunction;
  }
});

// node_modules/ioredis/built/constants/TLSProfiles.js
var require_TLSProfiles = __commonJS({
  "node_modules/ioredis/built/constants/TLSProfiles.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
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
-----END CERTIFICATE-----`, TLSProfiles = {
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.noop = exports2.isArguments = exports2.defaults = exports2.Debug = exports2.zipMap = exports2.isResp2SubscriberMode = exports2.CONNECTION_CLOSED_ERROR_MSG = exports2.shuffle = exports2.sample = exports2.resolveTLSProfile = exports2.parseURL = exports2.optimizeErrorStack = exports2.toError = exports2.toArg = exports2.convertMapToArray = exports2.convertObjectToArray = exports2.timeout = exports2.packObject = exports2.isInt = exports2.wrapMultiResult = exports2.convertBufferToString = void 0;
    var lodash_1 = require_lodash();
    Object.defineProperty(exports2, "defaults", { enumerable: !0, get: function() {
      return lodash_1.defaults;
    } });
    Object.defineProperty(exports2, "isArguments", { enumerable: !0, get: function() {
      return lodash_1.isArguments;
    } });
    Object.defineProperty(exports2, "noop", { enumerable: !0, get: function() {
      return lodash_1.noop;
    } });
    var debug_1 = require_debug();
    exports2.Debug = debug_1.default;
    var TLSProfiles_1 = require_TLSProfiles();
    function convertBufferToString(value, encoding) {
      if (value instanceof Buffer)
        return value.toString(encoding);
      if (Array.isArray(value)) {
        let length = value.length, res = Array(length);
        for (let i = 0; i < length; ++i)
          res[i] = value[i] instanceof Buffer && encoding === "utf8" ? value[i].toString() : convertBufferToString(value[i], encoding);
        return res;
      }
      if (isPlainObject(value)) {
        let keys = Object.keys(value), res = {};
        for (let element of keys) {
          let item = value[element], converted = item instanceof Buffer && encoding === "utf8" ? item.toString() : convertBufferToString(item, encoding);
          element === "__proto__" || element === "constructor" ? Object.defineProperty(res, element, {
            value: converted,
            configurable: !0,
            enumerable: !0,
            writable: !0
          }) : res[element] = converted;
        }
        return res;
      }
      return value;
    }
    exports2.convertBufferToString = convertBufferToString;
    function isPlainObject(value) {
      if (value === null || typeof value != "object")
        return !1;
      let proto = Object.getPrototypeOf(value);
      return proto === Object.prototype || proto === null;
    }
    function wrapMultiResult(arr) {
      if (!arr)
        return null;
      let result = [], length = arr.length;
      for (let i = 0; i < length; ++i) {
        let item = arr[i];
        item instanceof Error ? result.push([item]) : result.push([null, item]);
      }
      return result;
    }
    exports2.wrapMultiResult = wrapMultiResult;
    function isInt(value) {
      let x = parseFloat(value);
      return !isNaN(value) && (x | 0) === x;
    }
    exports2.isInt = isInt;
    function packObject(array) {
      let result = {}, length = array.length;
      for (let i = 1; i < length; i += 2)
        result[array[i - 1]] = array[i];
      return result;
    }
    exports2.packObject = packObject;
    function timeout(callback, timeout2) {
      let timer = null, run = function() {
        timer && (clearTimeout(timer), timer = null, callback.apply(this, arguments));
      };
      return timer = setTimeout(run, timeout2, new Error("timeout")), run;
    }
    exports2.timeout = timeout;
    function convertObjectToArray(obj) {
      let result = [], keys = Object.keys(obj);
      for (let i = 0, l2 = keys.length; i < l2; i++)
        result.push(keys[i], obj[keys[i]]);
      return result;
    }
    exports2.convertObjectToArray = convertObjectToArray;
    function convertMapToArray(map) {
      let result = [], pos = 0;
      return map.forEach(function(value, key) {
        result[pos] = key, result[pos + 1] = value, pos += 2;
      }), result;
    }
    exports2.convertMapToArray = convertMapToArray;
    function toArg(arg) {
      return arg === null || typeof arg > "u" ? "" : typeof arg == "number" && Number.isInteger(arg) && !Number.isSafeInteger(arg) ? BigInt(arg).toString() : String(arg);
    }
    exports2.toArg = toArg;
    function toError(value) {
      return value instanceof Error ? value : new Error(String(value));
    }
    exports2.toError = toError;
    function optimizeErrorStack(error, friendlyStack, filterPath) {
      let stacks = friendlyStack.split(`
`), lines = "", i;
      for (i = 1; i < stacks.length && stacks[i].indexOf(filterPath) !== -1; ++i)
        ;
      for (let j = i; j < stacks.length; ++j)
        lines += `
` + stacks[j];
      if (error.stack) {
        let pos = error.stack.indexOf(`
`);
        error.stack = error.stack.slice(0, pos) + lines;
      }
      return error;
    }
    exports2.optimizeErrorStack = optimizeErrorStack;
    function parseURL(url) {
      if (isInt(url))
        return { port: url };
      let rawUrl = url, hasProtocol = /^rediss?:\/\//i.test(rawUrl), isProtocolRelative = rawUrl.startsWith("//");
      if (rawUrl[0] === "/" && !isProtocolRelative) {
        let qIdx = rawUrl.indexOf("?"), result2 = {
          path: qIdx === -1 ? rawUrl : rawUrl.slice(0, qIdx)
        };
        if (qIdx !== -1) {
          let options2 = {};
          new URLSearchParams(rawUrl.slice(qIdx + 1)).forEach((value, key) => {
            options2[key] = parseURLQueryItem(key, value);
          }), (0, lodash_1.defaults)(result2, options2);
        }
        return result2;
      }
      let parsed;
      hasProtocol ? parsed = new URL(rawUrl) : isProtocolRelative ? parsed = new URL("redis:" + rawUrl) : parsed = new URL("redis://" + rawUrl);
      let options = {};
      parsed.searchParams.forEach((value, key) => {
        options[key] = parseURLQueryItem(key, value);
      });
      let result = {};
      return (parsed.username || parsed.password) && (result.username = decodeURIComponent(parsed.username), result.password = decodeURIComponent(parsed.password)), parsed.pathname && parsed.pathname !== "/" && (hasProtocol || isProtocolRelative ? parsed.pathname.length > 1 && (result.db = parsed.pathname.slice(1)) : result.path = parsed.pathname), parsed.hostname && (result.host = parsed.hostname.replace(/^\[|\]$/g, "")), parsed.port && (result.port = parsed.port), (0, lodash_1.defaults)(result, options), result;
    }
    exports2.parseURL = parseURL;
    function parseURLQueryItem(key, value) {
      if (key === "family") {
        let intFamily = Number.parseInt(value, 10);
        if (!Number.isNaN(intFamily))
          return intFamily;
      }
      return value;
    }
    function resolveTLSProfile(options) {
      let tls = options?.tls;
      typeof tls == "string" && (tls = { profile: tls });
      let profile = TLSProfiles_1.default[tls?.profile];
      return profile && (tls = Object.assign({}, profile, tls), delete tls.profile, options = Object.assign({}, options, { tls })), options;
    }
    exports2.resolveTLSProfile = resolveTLSProfile;
    function sample(array, from = 0) {
      let length = array.length;
      return from >= length ? null : array[from + Math.floor(Math.random() * (length - from))];
    }
    exports2.sample = sample;
    function shuffle(array) {
      let counter = array.length;
      for (; counter > 0; ) {
        let index = Math.floor(Math.random() * counter);
        counter--, [array[counter], array[index]] = [array[index], array[counter]];
      }
      return array;
    }
    exports2.shuffle = shuffle;
    exports2.CONNECTION_CLOSED_ERROR_MSG = "Connection is closed.";
    function isResp2SubscriberMode(condition) {
      return !!condition?.subscriber && condition?.protocol !== 3;
    }
    exports2.isResp2SubscriberMode = isResp2SubscriberMode;
    function zipMap(keys, values) {
      let map = /* @__PURE__ */ new Map();
      return keys.forEach((key, index) => {
        map.set(key, values[index]);
      }), map;
    }
    exports2.zipMap = zipMap;
  }
});

// node_modules/ioredis/built/utils/argumentParsers.js
var require_argumentParsers = __commonJS({
  "node_modules/ioredis/built/utils/argumentParsers.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.parseBlockOption = exports2.parseSecondsArgument = void 0;
    var parseNumberArgument = (arg) => {
      if (typeof arg == "number")
        return arg;
      if (Buffer.isBuffer(arg))
        return parseNumberArgument(arg.toString());
      if (typeof arg == "string") {
        let value = Number(arg);
        return Number.isFinite(value) ? value : void 0;
      }
    }, parseStringArgument = (arg) => {
      if (typeof arg == "string")
        return arg;
      if (Buffer.isBuffer(arg))
        return arg.toString();
    }, parseSecondsArgument = (arg) => {
      let value = parseNumberArgument(arg);
      if (value !== void 0)
        return value <= 0 ? 0 : value * 1e3;
    };
    exports2.parseSecondsArgument = parseSecondsArgument;
    var parseBlockOption = (args) => {
      for (let i = 0; i < args.length; i++) {
        let token = parseStringArgument(args[i]);
        if (token && token.toLowerCase() === "block") {
          let duration = parseNumberArgument(args[i + 1]);
          return duration === void 0 ? void 0 : duration <= 0 ? 0 : duration;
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.sortedSetWithScorePairCommands = exports2.transformStreamReadReply = exports2.transformPairReply = exports2.transformVsimReply = exports2.wrapStreamMapPairs = exports2.flattenNestedArrayItems = exports2.passthroughReplyTransformer = void 0;
    var passthroughReplyTransformer = function(result) {
      return result;
    };
    exports2.passthroughReplyTransformer = passthroughReplyTransformer;
    var flattenNestedArrayItems = function(result) {
      if (!Array.isArray(result))
        return result;
      let flat = null;
      for (let i = 0; i < result.length; i++) {
        let item = result[i];
        Array.isArray(item) ? (flat || (flat = result.slice(0, i)), flat.push(...item)) : flat && flat.push(item);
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
    }, vsimTransformers = {
      2: {
        legacy: exports2.flattenNestedArrayItems,
        resp3: exports2.passthroughReplyTransformer
      },
      3: {
        legacy: exports2.flattenNestedArrayItems,
        resp3: exports2.passthroughReplyTransformer
      }
    }, wrapStreamMapPairs = function(result) {
      if (!Array.isArray(result))
        return result;
      let wrapped = [];
      for (let i = 0; i < result.length; i += 2)
        wrapped.push([result[i], result[i + 1]]);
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
    }, transformVsimReply = function(result, context) {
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var commands_1 = require_built(), calculateSlot = require_calculateSlot(), standard_as_callback_1 = require_built2(), utils_1 = require_utils2(), argumentParsers_1 = require_argumentParsers(), replyTransformers_1 = require_replyTransformers(), caseInsensitiveReplyTransformers = /* @__PURE__ */ new Set([
      replyTransformers_1.transformPairReply,
      replyTransformers_1.transformStreamReadReply,
      replyTransformers_1.transformVsimReply
    ]), Command = class _Command {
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
        return commandName = commandName.toLowerCase(), !!this.getFlagMap()[flagName][commandName];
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
        if (!_Command.checkFlag("SENSITIVE_ARGS_COMMANDS", commandName))
          return args;
        let token = (index) => index < args.length ? String(args[index]).toLowerCase() : void 0, redacted = args.slice(), redact = (index) => {
          index < redacted.length && (redacted[index] = "[REDACTED]");
        }, redactParameterValues = (start) => {
          let malformed = (args.length - start) % 2 !== 0;
          for (let i = start; i < args.length; i++)
            (malformed || (i - start) % 2 === 1) && redact(i);
        };
        switch (commandName.toLowerCase()) {
          case "auth":
            return args.map(() => "[REDACTED]");
          case "hello":
            for (let i = 0; i < args.length; i++)
              token(i) === "auth" ? (redact(i + 1), redact(i + 2), i += 2) : token(i) === "setname" && (i += 1);
            return redacted;
          case "migrate":
            for (let i = 3; i < args.length; i++)
              if (token(i) === "auth")
                redact(i + 1), i += 1;
              else if (token(i) === "auth2")
                redact(i + 1), redact(i + 2), i += 2;
              else if (token(i) === "keys")
                break;
            return redacted;
          case "acl":
            if (token(0) === "setuser")
              for (let i = 2; i < args.length; i++)
                /^[><#!]/.test(String(args[i])) && redact(i);
            return redacted;
          case "config":
            return token(0) === "set" && redactParameterValues(1), redacted;
          case "sentinel":
            if (token(0) === "set")
              for (let i = 2; i < args.length; i++)
                (token(i) === "auth-pass" || token(i) === "auth-user") && (redact(i + 1), i += 1);
            else token(0) === "config" && token(1) === "set" && redactParameterValues(2);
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
        return this.flagMap || (this.flagMap = Object.keys(_Command.FLAGS).reduce((map, flagName) => (map[flagName] = {}, _Command.FLAGS[flagName].forEach((commandName) => {
          map[flagName][commandName] = !0;
        }), map), {})), this.flagMap;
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
        if (this.name = name, this.inTransaction = !1, this.isTraced = !1, this.isResolved = !1, this.isSettled = !1, this.transformed = !1, this.replyEncoding = options.replyEncoding, this.protocol = 2, this.replyMapping = "legacy", this.errorStack = options.errorStack, this.args = args.flat(), this.callback = callback, this.initPromise(), options.keyPrefix) {
          let isBufferKeyPrefix = options.keyPrefix instanceof Buffer, keyPrefixBuffer = isBufferKeyPrefix ? options.keyPrefix : null;
          this._iterateKeys((key) => key instanceof Buffer ? (keyPrefixBuffer === null && (keyPrefixBuffer = Buffer.from(options.keyPrefix)), Buffer.concat([keyPrefixBuffer, key])) : isBufferKeyPrefix ? Buffer.concat([options.keyPrefix, Buffer.from(String(key))]) : options.keyPrefix + key);
        }
        options.readOnly && (this.isReadOnly = !0);
      }
      getSlot() {
        if (typeof this.slot > "u") {
          let key = this.getKeys()[0];
          this.slot = key == null ? null : calculateSlot(key);
        }
        return this.slot;
      }
      getKeys() {
        return this._iterateKeys();
      }
      setReplyContext(context) {
        this.protocol = context?.protocol ?? 2, this.replyMapping = context?.replyMapping ?? "legacy";
      }
      /**
       * Convert command to writable buffer or string
       */
      toWritable(_socket) {
        let result, commandStr = "*" + (this.args.length + 1) + `\r
$` + Buffer.byteLength(this.name) + `\r
` + this.name + `\r
`;
        if (this.bufferMode) {
          let buffers = new MixedBuffers();
          buffers.push(commandStr);
          for (let i = 0; i < this.args.length; ++i) {
            let arg = this.args[i];
            arg instanceof Buffer ? arg.length === 0 ? buffers.push(`$0\r
\r
`) : (buffers.push("$" + arg.length + `\r
`), buffers.push(arg), buffers.push(`\r
`)) : buffers.push("$" + Buffer.byteLength(arg) + `\r
` + arg + `\r
`);
          }
          result = buffers.toBuffer();
        } else {
          result = commandStr;
          for (let i = 0; i < this.args.length; ++i) {
            let arg = this.args[i];
            result += "$" + Buffer.byteLength(arg) + `\r
` + arg + `\r
`;
          }
        }
        return result;
      }
      stringifyArguments() {
        for (let i = 0; i < this.args.length; ++i) {
          let arg = this.args[i];
          typeof arg == "string" || (arg instanceof Buffer ? this.bufferMode = !0 : this.args[i] = (0, utils_1.toArg)(arg));
        }
      }
      /**
       * Convert buffer/buffer[] to string/string[],
       * and apply reply transformer.
       */
      transformReply(result) {
        this.replyEncoding && (result = (0, utils_1.convertBufferToString)(result, this.replyEncoding));
        let transformer = _Command._transformer.reply[this.name];
        if (!transformer) {
          let lowercaseTransformer = _Command._transformer.reply[this.name.toLowerCase()];
          caseInsensitiveReplyTransformers.has(lowercaseTransformer) && (transformer = lowercaseTransformer);
        }
        return transformer && (result = transformer(result, {
          commandName: this.name,
          protocol: this.protocol,
          replyMapping: this.replyMapping
        })), result;
      }
      /**
       * Set the wait time before terminating the attempt to execute a command
       * and generating an error.
       */
      setTimeout(ms, createTimeoutError) {
        this._commandTimeoutTimer || (this._commandDeadline = Date.now() + ms, this._commandTimeoutTimer = setTimeout(() => {
          this.isSettled || this.reject(createTimeoutError ? createTimeoutError() : new Error("Command timed out"));
        }, ms));
      }
      /**
       * Extend a running command timeout so that it expires no earlier than
       * `ms` from now. The deadline is only ever extended, never shortened, and
       * a command without a running timeout is left untouched. The timeout error
       * is always replaced, even when the deadline stays unchanged.
       */
      extendTimeout(ms, createTimeoutError) {
        if (!this._commandTimeoutTimer || this.isSettled)
          return;
        let proposed = Date.now() + ms, deadline = this._commandDeadline === void 0 ? proposed : Math.max(this._commandDeadline, proposed);
        clearTimeout(this._commandTimeoutTimer), this._commandDeadline = deadline, this._commandTimeoutTimer = setTimeout(() => {
          this.isSettled || this.reject(createTimeoutError ? createTimeoutError() : new Error("Command timed out"));
        }, deadline - Date.now());
      }
      /**
       * Set a timeout for blocking commands.
       * When the timeout expires, the command resolves with null (matching Redis behavior).
       * This handles the case of undetectable network failures (e.g., docker network disconnect)
       * where the TCP connection becomes a zombie and no close event fires.
       */
      setBlockingTimeout(ms) {
        if (ms <= 0)
          return;
        this._blockingTimeoutTimer && (clearTimeout(this._blockingTimeoutTimer), this._blockingTimeoutTimer = void 0);
        let now = Date.now();
        this._blockingDeadline === void 0 && (this._blockingDeadline = now + ms);
        let remaining = this._blockingDeadline - now;
        if (remaining <= 0) {
          this.resolve(null);
          return;
        }
        this._blockingTimeoutTimer = setTimeout(() => {
          if (this.isSettled) {
            this._blockingTimeoutTimer = void 0;
            return;
          }
          this._blockingTimeoutTimer = void 0, this.resolve(null);
        }, remaining);
      }
      /**
       * Extract the blocking timeout from the command arguments.
       *
       * @returns The timeout in seconds, null for indefinite blocking (timeout of 0),
       *          or undefined if this is not a blocking command
       */
      extractBlockingTimeout() {
        let args = this.args;
        if (!args || args.length === 0)
          return;
        let name = this.name.toLowerCase();
        if (name === "blmovem")
          return (0, argumentParsers_1.parseSecondsArgument)(args[4]);
        if (name === "bzmove")
          return (0, argumentParsers_1.parseSecondsArgument)(args[3]);
        if (_Command.checkFlag("LAST_ARG_TIMEOUT_COMMANDS", name))
          return (0, argumentParsers_1.parseSecondsArgument)(args[args.length - 1]);
        if (_Command.checkFlag("FIRST_ARG_TIMEOUT_COMMANDS", name))
          return (0, argumentParsers_1.parseSecondsArgument)(args[0]);
        if (_Command.checkFlag("BLOCK_OPTION_COMMANDS", name))
          return (0, argumentParsers_1.parseBlockOption)(args);
      }
      _clearTimers() {
        let existingTimer = this._commandTimeoutTimer;
        existingTimer && (clearTimeout(existingTimer), delete this._commandTimeoutTimer);
        let blockingTimer = this._blockingTimeoutTimer;
        blockingTimer && (clearTimeout(blockingTimer), delete this._blockingTimeoutTimer);
      }
      initPromise() {
        this.isResolved = !1, this.isSettled = !1;
        let promise = new Promise((resolve, reject) => {
          if (!this.transformed) {
            this.transformed = !0;
            let transformer = _Command._transformer.argument[this.name];
            transformer && (this.args = transformer(this.args)), this.stringifyArguments();
          }
          this.resolve = this._convertValue(resolve), this.reject = (err) => {
            this._clearTimers(), this.isSettled = !0, this.errorStack ? reject((0, utils_1.optimizeErrorStack)(err, this.errorStack.stack, __dirname)) : reject(err);
          };
        });
        this.promise = (0, standard_as_callback_1.default)(promise, this.callback);
      }
      /**
       * Iterate through the command arguments that are considered keys.
       */
      _iterateKeys(transform = (key) => key) {
        if (typeof this.keys > "u" && (this.keys = [], (0, commands_1.exists)(this.name, { caseInsensitive: !0 }))) {
          let keyIndexes = (0, commands_1.getKeyIndexes)(this.name, this.args, {
            nameCaseInsensitive: !0
          });
          for (let index of keyIndexes)
            this.args[index] = transform(this.args[index]), this.keys.push(this.args[index]);
        }
        return this.keys;
      }
      /**
       * Convert the value from buffer to the target encoding.
       */
      _convertValue(resolve) {
        return (value) => {
          try {
            this._clearTimers(), resolve(this.transformReply(value)), this.isResolved = !0, this.isSettled = !0;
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
        if (args[0] instanceof Map)
          return (0, utils_1.convertMapToArray)(args[0]);
        if (typeof args[0] == "object" && args[0] !== null)
          return (0, utils_1.convertObjectToArray)(args[0]);
      }
      return args;
    }, hsetArgumentTransformer = function(args) {
      if (args.length === 2) {
        if (args[1] instanceof Map)
          return [args[0]].concat((0, utils_1.convertMapToArray)(args[1]));
        if (typeof args[1] == "object" && args[1] !== null)
          return [args[0]].concat((0, utils_1.convertObjectToArray)(args[1]));
      }
      return args;
    };
    Command.setArgumentTransformer("mset", msetArgumentTransformer);
    Command.setArgumentTransformer("msetnx", msetArgumentTransformer);
    Command.setArgumentTransformer("hset", hsetArgumentTransformer);
    Command.setArgumentTransformer("hmset", hsetArgumentTransformer);
    Command.setReplyTransformer("hgetall", function(result) {
      if (Array.isArray(result)) {
        let obj = {};
        for (let i = 0; i < result.length; i += 2) {
          let key = result[i], value = result[i + 1];
          key in obj ? Object.defineProperty(obj, key, {
            value,
            configurable: !0,
            enumerable: !0,
            writable: !0
          }) : obj[key] = value;
        }
        return obj;
      }
      return result;
    });
    Command.setReplyTransformer("vsim", replyTransformers_1.transformVsimReply);
    Command.setReplyTransformer("hrandfield", replyTransformers_1.transformPairReply);
    Command.setReplyTransformer("xread", replyTransformers_1.transformStreamReadReply);
    Command.setReplyTransformer("xreadgroup", replyTransformers_1.transformStreamReadReply);
    for (let command of replyTransformers_1.sortedSetWithScorePairCommands)
      Command.setReplyTransformer(command, replyTransformers_1.transformPairReply);
    var MixedBuffers = class {
      constructor() {
        this.length = 0, this.items = [];
      }
      push(x) {
        this.length += Buffer.byteLength(x), this.items.push(x);
      }
      toBuffer() {
        let result = Buffer.allocUnsafe(this.length), offset = 0;
        for (let item of this.items) {
          let length = Buffer.byteLength(item);
          Buffer.isBuffer(item) ? item.copy(result, offset) : result.write(item, offset, length), offset += length;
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var redis_errors_1 = require_redis_errors(), ClusterAllFailedError = class extends redis_errors_1.RedisError {
      static {
        this.defaultMessage = "Failed to refresh slots cache.";
      }
      constructor(message, lastNodeError) {
        super(message), this.lastNodeError = lastNodeError, Error.captureStackTrace(this, this.constructor);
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var stream_1 = require("stream"), ScanStream = class extends stream_1.Readable {
      constructor(opt) {
        super(opt), this.opt = opt, this._redisCursor = "0", this._redisDrained = !1;
      }
      _read() {
        if (this._redisDrained) {
          this.push(null);
          return;
        }
        let args = [this._redisCursor];
        this.opt.key !== void 0 && args.unshift(this.opt.key), this.opt.match !== void 0 && args.push("MATCH", this.opt.match), this.opt.type && args.push("TYPE", this.opt.type), this.opt.count && args.push("COUNT", String(this.opt.count)), this.opt.noValues && args.push("NOVALUES"), this.opt.redis[this.opt.command](args, (err, res) => {
          if (err) {
            this.emit("error", err);
            return;
          }
          this._redisCursor = res[0] instanceof Buffer ? res[0].toString() : res[0], this._redisCursor === "0" && (this._redisDrained = !0), this.push(res[1]);
        });
      }
      close() {
        this._redisDrained = !0;
      }
    };
    exports2.default = ScanStream;
  }
});

// node_modules/ioredis/built/cluster/util.js
var require_util = __commonJS({
  "node_modules/ioredis/built/cluster/util.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.getConnectionName = exports2.weightSrvRecords = exports2.groupSrvRecords = exports2.getUniqueHostnamesFromOptions = exports2.normalizeNodeOptions = exports2.nodeKeyToRedisOptions = exports2.getNodeKey = exports2.waitForRedisReady = void 0;
    var utils_1 = require_utils2(), net_1 = require("net");
    function waitForRedisReady(redis2) {
      return redis2.status === "ready" ? Promise.resolve() : redis2.status === "wait" ? redis2.connect() : redis2.status === "end" ? Promise.reject(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG)) : new Promise((resolve, reject) => {
        let onReady = () => {
          redis2.removeListener("end", onEnd), resolve();
        }, onEnd = () => {
          redis2.removeListener("ready", onReady), reject(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG));
        };
        redis2.once("ready", onReady), redis2.once("end", onEnd);
      });
    }
    exports2.waitForRedisReady = waitForRedisReady;
    function getNodeKey(node) {
      return node.port = node.port || 6379, node.host = node.host || "127.0.0.1", node.host + ":" + node.port;
    }
    exports2.getNodeKey = getNodeKey;
    function nodeKeyToRedisOptions(nodeKey) {
      let portIndex = nodeKey.lastIndexOf(":");
      if (portIndex === -1)
        throw new Error(`Invalid node key ${nodeKey}`);
      return {
        host: nodeKey.slice(0, portIndex),
        port: Number(nodeKey.slice(portIndex + 1))
      };
    }
    exports2.nodeKeyToRedisOptions = nodeKeyToRedisOptions;
    function normalizeNodeOptions(nodes) {
      return nodes.map((node) => {
        let options = {};
        if (typeof node == "object")
          Object.assign(options, node);
        else if (typeof node == "string")
          Object.assign(options, (0, utils_1.parseURL)(node));
        else if (typeof node == "number")
          options.port = node;
        else
          throw new Error("Invalid argument " + node);
        return typeof options.port == "string" && (options.port = parseInt(options.port, 10)), delete options.db, options.port || (options.port = 6379), options.host || (options.host = "127.0.0.1"), (0, utils_1.resolveTLSProfile)(options);
      });
    }
    exports2.normalizeNodeOptions = normalizeNodeOptions;
    function getUniqueHostnamesFromOptions(nodes) {
      let uniqueHostsMap = {};
      return nodes.forEach((node) => {
        uniqueHostsMap[node.host] = !0;
      }), Object.keys(uniqueHostsMap).filter((host) => !(0, net_1.isIP)(host));
    }
    exports2.getUniqueHostnamesFromOptions = getUniqueHostnamesFromOptions;
    function groupSrvRecords(records) {
      let recordsByPriority = {};
      for (let record of records)
        recordsByPriority.hasOwnProperty(record.priority) ? (recordsByPriority[record.priority].totalWeight += record.weight, recordsByPriority[record.priority].records.push(record)) : recordsByPriority[record.priority] = {
          totalWeight: record.weight,
          records: [record]
        };
      return recordsByPriority;
    }
    exports2.groupSrvRecords = groupSrvRecords;
    function weightSrvRecords(recordsGroup) {
      if (recordsGroup.records.length === 1)
        return recordsGroup.totalWeight = 0, recordsGroup.records.shift();
      let random = Math.floor(Math.random() * (recordsGroup.totalWeight + recordsGroup.records.length)), total = 0;
      for (let [i, record] of recordsGroup.records.entries())
        if (total += 1 + record.weight, total > random)
          return recordsGroup.totalWeight -= record.weight, recordsGroup.records.splice(i, 1), record;
    }
    exports2.weightSrvRecords = weightSrvRecords;
    function getConnectionName(component, nodeConnectionName) {
      let prefix = `ioredis-cluster(${component})`;
      return nodeConnectionName ? `${prefix}:${nodeConnectionName}` : prefix;
    }
    exports2.getConnectionName = getConnectionName;
  }
});

// node_modules/ioredis/built/autoPipelining.js
var require_autoPipelining = __commonJS({
  "node_modules/ioredis/built/autoPipelining.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.executeWithAutoPipelining = exports2.getFirstValueInFlattenedArray = exports2.shouldUseAutoPipelining = exports2.notAllowedAutoPipelineCommands = exports2.kCallbacks = exports2.kExec = void 0;
    var lodash_1 = require_lodash(), calculateSlot = require_calculateSlot(), standard_as_callback_1 = require_built2(), commands_1 = require_built();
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
      if (client._runningAutoPipelines.has(slotKey) || !client._autoPipelines.has(slotKey))
        return;
      client._runningAutoPipelines.add(slotKey);
      let pipeline = client._autoPipelines.get(slotKey);
      client._autoPipelines.delete(slotKey);
      let callbacks = pipeline[exports2.kCallbacks];
      pipeline[exports2.kCallbacks] = null, pipeline.exec(function(err, results) {
        if (client._runningAutoPipelines.delete(slotKey), err)
          for (let i = 0; i < callbacks.length; i++)
            process.nextTick(callbacks[i], err);
        else
          for (let i = 0; i < callbacks.length; i++)
            process.nextTick(callbacks[i], ...results[i]);
        client._autoPipelines.has(slotKey) && executeAutoPipeline(client, slotKey);
      });
    }
    function shouldUseAutoPipelining(client, functionName, commandName) {
      return functionName && client.options.enableAutoPipelining && !client.isPipeline && !exports2.notAllowedAutoPipelineCommands.includes(commandName) && !client.options.autoPipeliningIgnoredCommands.includes(commandName);
    }
    exports2.shouldUseAutoPipelining = shouldUseAutoPipelining;
    function getFirstValueInFlattenedArray(args) {
      for (let i = 0; i < args.length; i++) {
        let arg = args[i];
        if (typeof arg == "string")
          return arg;
        if (Array.isArray(arg) || (0, lodash_1.isArguments)(arg)) {
          if (arg.length === 0)
            continue;
          return arg[0];
        }
        let flattened = [arg].flat();
        if (flattened.length > 0)
          return flattened[0];
      }
    }
    exports2.getFirstValueInFlattenedArray = getFirstValueInFlattenedArray;
    function getFirstKeyForCommand(commandName, args) {
      if ((0, commands_1.exists)(commandName, { caseInsensitive: !0 })) {
        let flattenedArgs = args.flat(), keyIndexes = (0, commands_1.getKeyIndexes)(commandName, flattenedArgs, {
          nameCaseInsensitive: !0
        });
        if (keyIndexes.length) {
          let key = flattenedArgs[keyIndexes[0]];
          return key instanceof Map ? key.keys().next().value : typeof key == "object" && key !== null && !Buffer.isBuffer(key) ? Object.keys(key)[0] : key;
        }
      }
      return getFirstValueInFlattenedArray(args);
    }
    function executeWithAutoPipelining(client, functionName, commandName, args, callback) {
      if (client.isCluster && !client.slots.length)
        return client.status === "wait" && client.connect().catch(lodash_1.noop), (0, standard_as_callback_1.default)(new Promise(function(resolve, reject) {
          client.delayUntilReady((err) => {
            if (err) {
              reject(err);
              return;
            }
            executeWithAutoPipelining(client, functionName, commandName, args, null).then(resolve, reject);
          });
        }), callback);
      let slotKey = "main";
      if (client.isCluster) {
        let prefix = client.options.keyPrefix || "", key = getFirstKeyForCommand(commandName, args), slot = Buffer.isBuffer(key) ? calculateSlot(Buffer.concat([Buffer.from(prefix), key])) : calculateSlot(`${prefix}${key}`), nodeKeys = client.slots[slot];
        slotKey = nodeKeys ? nodeKeys.join(",") : `#slot:${slot}`;
      }
      if (client.isCluster && client.options.scaleReads !== "master") {
        let isReadOnly = (0, commands_1.exists)(commandName) && (0, commands_1.hasFlag)(commandName, "readonly");
        slotKey += isReadOnly ? ":read" : ":write";
      }
      if (!client._autoPipelines.has(slotKey)) {
        let pipeline2 = client.pipeline();
        pipeline2[exports2.kExec] = !1, pipeline2[exports2.kCallbacks] = [], client._autoPipelines.set(slotKey, pipeline2);
      }
      let pipeline = client._autoPipelines.get(slotKey);
      pipeline[exports2.kExec] || (pipeline[exports2.kExec] = !0, setImmediate(executeAutoPipeline, client, slotKey));
      let autoPipelinePromise = new Promise(function(resolve, reject) {
        (functionName === "call" || functionName === "callBuffer") && args.unshift(commandName), (Object.prototype.hasOwnProperty.call(client.scriptsSet, commandName) || client.addedBuiltinSet.has(commandName) ? client[functionName] : pipeline[functionName]).call(pipeline, ...args), pipeline[exports2.kCallbacks].push(function(err, value) {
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var crypto_1 = require("crypto"), Command_1 = require_Command(), standard_as_callback_1 = require_built2(), Script = class {
      constructor(lua, numberOfKeys = null, keyPrefix = "", readOnly = !1) {
        this.lua = lua, this.numberOfKeys = numberOfKeys, this.keyPrefix = keyPrefix, this.readOnly = readOnly, this.sha = (0, crypto_1.createHash)("sha1").update(lua).digest("hex");
        let sha = this.sha, socketHasScriptLoaded = /* @__PURE__ */ new WeakSet();
        this.Command = class extends Command_1.default {
          toWritable(socket) {
            let origReject = this.reject;
            return this.reject = (err) => {
              err.message.indexOf("NOSCRIPT") !== -1 && socketHasScriptLoaded.delete(socket), origReject.call(this, err);
            }, socketHasScriptLoaded.has(socket) ? this.name === "eval" && (this.name = "evalsha", this.args[0] = sha) : (socketHasScriptLoaded.add(socket), this.name = "eval", this.args[0] = lua), super.toWritable(socket);
          }
        };
      }
      execute(container, args, options, callback) {
        typeof this.numberOfKeys == "number" && args.unshift(this.numberOfKeys), this.keyPrefix && (options.keyPrefix = this.keyPrefix), this.readOnly && (options.readOnly = !0);
        let evalsha = new this.Command("evalsha", [this.sha, ...args], options);
        return evalsha.promise = evalsha.promise.catch((err) => {
          if (err.message.indexOf("NOSCRIPT") === -1)
            throw err;
          let resend = new this.Command("evalsha", [this.sha, ...args], options);
          return (container.isPipeline ? container.redis : container).sendCommand(resend);
        }), (0, standard_as_callback_1.default)(evalsha.promise, callback), container.sendCommand(evalsha);
      }
    };
    exports2.default = Script;
  }
});

// node_modules/ioredis/built/utils/Commander.js
var require_Commander = __commonJS({
  "node_modules/ioredis/built/utils/Commander.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var commands_1 = require_built(), autoPipelining_1 = require_autoPipelining(), Command_1 = require_Command(), Script_1 = require_Script(), Commander = class {
      constructor() {
        this.options = {}, this.scriptsSet = {}, this.addedBuiltinSet = /* @__PURE__ */ new Set();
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
        this.addedBuiltinSet.add(commandName), this[commandName] = generateFunction(commandName, commandName, "utf8"), this[commandName + "Buffer"] = generateFunction(commandName + "Buffer", commandName, null);
      }
      /**
       * Define a custom command using lua script
       */
      defineCommand(name, definition) {
        let script = new Script_1.default(definition.lua, definition.numberOfKeys, this.options.keyPrefix, definition.readOnly);
        this.scriptsSet[name] = script, this[name] = generateScriptingFunction(name, name, script, "utf8"), this[name + "Buffer"] = generateScriptingFunction(name + "Buffer", name, script, null);
      }
      /**
       * @ignore
       */
      sendCommand(command, stream, node) {
        throw new Error('"sendCommand" is not implemented');
      }
    }, commands = commands_1.list.filter((command) => command !== "monitor");
    commands.push("sentinel");
    commands.forEach(function(commandName) {
      Commander.prototype[commandName] = generateFunction(commandName, commandName, "utf8"), Commander.prototype[commandName + "Buffer"] = generateFunction(commandName + "Buffer", commandName, null);
    });
    Commander.prototype.call = generateFunction("call", "utf8");
    Commander.prototype.callBuffer = generateFunction("callBuffer", null);
    Commander.prototype.send_command = Commander.prototype.call;
    function generateFunction(functionName, _commandName, _encoding) {
      return typeof _encoding > "u" && (_encoding = _commandName, _commandName = null), function(...args) {
        let commandName = _commandName || args.shift(), callback = args[args.length - 1];
        typeof callback == "function" ? args.pop() : callback = void 0;
        let options = {
          errorStack: this.options.showFriendlyErrorStack ? new Error() : void 0,
          keyPrefix: this.options.keyPrefix,
          replyEncoding: _encoding
        };
        return (0, autoPipelining_1.shouldUseAutoPipelining)(this, functionName, commandName) ? (0, autoPipelining_1.executeWithAutoPipelining)(
          this,
          functionName,
          commandName,
          // @ts-expect-error
          args,
          callback
        ) : this.sendCommand(
          // @ts-expect-error
          new Command_1.default(commandName, args, options, callback)
        );
      };
    }
    function generateScriptingFunction(functionName, commandName, script, encoding) {
      return function(...args) {
        let callback = typeof args[args.length - 1] == "function" ? args.pop() : void 0, options = {
          replyEncoding: encoding
        };
        return this.options.showFriendlyErrorStack && (options.errorStack = new Error()), (0, autoPipelining_1.shouldUseAutoPipelining)(this, functionName, commandName) ? (0, autoPipelining_1.executeWithAutoPipelining)(this, functionName, commandName, args, callback) : script.execute(this, args, options, callback);
      };
    }
    exports2.default = Commander;
  }
});

// node_modules/ioredis/built/himport/HimportCoordinator.js
var require_HimportCoordinator = __commonJS({
  "node_modules/ioredis/built/himport/HimportCoordinator.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.interceptHimportControlCommand = exports2.isHimportControlCommand = exports2.isInternalHimportCommand = exports2.unbindHimportCoordinator = exports2.setHimportRole = exports2.interceptHimportPipeline = exports2.interceptHimportCommand = exports2.getHimportBinding = exports2.bindHimportCoordinator = exports2.cloneHimportFieldsets = exports2.hasHimportCoordinator = void 0;
    var Command_1 = require_Command(), utils_1 = require_utils2();
    exports2.hasHimportCoordinator = /* @__PURE__ */ Symbol("hasHimportCoordinator");
    var bindings = /* @__PURE__ */ new WeakMap(), internalCommands = /* @__PURE__ */ new WeakSet(), debug = (0, utils_1.Debug)("himport");
    function copyValue(value) {
      return value instanceof Buffer ? Buffer.from(value) : value;
    }
    function canonicalize(value) {
      return Buffer.from(value).toString("base64");
    }
    function commandToken(value) {
      return value === void 0 ? "" : Buffer.isBuffer(value) ? value.toString("utf8").toUpperCase() : String(value).toUpperCase();
    }
    function cloneHimportFieldsets(fieldsets) {
      if (fieldsets === void 0)
        return;
      if (!Array.isArray(fieldsets))
        throw new TypeError("himportFieldsets must be an array");
      let names = /* @__PURE__ */ new Set(), copied = fieldsets.map((fieldset) => {
        if (!fieldset || typeof fieldset != "object")
          throw new TypeError("Each HIMPORT fieldset must be an object");
        if (typeof fieldset.name != "string" && !Buffer.isBuffer(fieldset.name))
          throw new TypeError("Each HIMPORT fieldset name must be a string or Buffer");
        if (!Array.isArray(fieldset.fields))
          throw new TypeError("Each HIMPORT fieldset fields value must be an array");
        let name = copyValue(fieldset.name), canonicalName = canonicalize(name);
        if (names.has(canonicalName))
          throw new TypeError("Duplicate HIMPORT fieldset name");
        names.add(canonicalName);
        let fields = fieldset.fields.map((field) => {
          if (typeof field != "string" && !Buffer.isBuffer(field))
            throw new TypeError("Each HIMPORT field must be a string or Buffer");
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
        this.definitionsByName = /* @__PURE__ */ new Map(), this.sessions = /* @__PURE__ */ new WeakMap(), this.managedSets = /* @__PURE__ */ new WeakMap(), this.definitions = fieldsets.map((fieldset) => {
          let definition = {
            canonicalName: canonicalize(fieldset.name),
            name: fieldset.name,
            fields: fieldset.fields
          };
          return this.definitionsByName.set(definition.canonicalName, definition), definition;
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
        let session = this.sessions.get(connection);
        session && session.fieldsets.clear();
      }
      getDefinitions() {
        return this.definitions;
      }
      classify(command) {
        let existing = this.managedSets.get(command);
        if (existing)
          return existing;
        if (command.name.toLowerCase() !== "himport" || commandToken(command.args[0]) !== "SET")
          return;
        let fieldsetName = command.args[2];
        if (typeof fieldsetName != "string" && !Buffer.isBuffer(fieldsetName))
          return;
        let definition = this.definitionsByName.get(canonicalize(fieldsetName));
        if (!definition)
          return;
        let context = {
          definition,
          recoveryAttempts: 0,
          recoveryInstalled: !1
        };
        return this.managedSets.set(command, context), context;
      }
      prepareCommand(connection, command) {
        let context = this.classify(command);
        if (context)
          return this.ensurePrepared(connection, context.definition);
      }
      hasManagedSet(commands) {
        return commands.some((command) => this.classify(command) !== void 0);
      }
      prepareCommands(connection, commands) {
        let preparations = /* @__PURE__ */ new Set();
        for (let command of commands) {
          let preparation = this.prepareCommand(connection, command);
          preparation && preparations.add(preparation);
        }
        if (preparations.size !== 0)
          return Promise.all(preparations).then(() => {
          });
      }
      interceptCommand(connection, command, ready, resumeSend) {
        if (command.isSettled)
          return !0;
        if (command.name.toLowerCase() === "reset" && this.invalidate(connection), !this.classify(command))
          return !1;
        this.installRecovery(connection, command, resumeSend);
        let maySend = this.consumeAllowedSend(connection, command);
        if (!ready || maySend)
          return !1;
        let preparation = this.prepareCommand(connection, command);
        return preparation ? (preparation.then(() => {
          if (!command.isSettled)
            try {
              this.allowNextSend(connection, command), resumeSend();
            } catch (error) {
              command.reject(error);
            }
        }, (error) => {
          command.isSettled || command.reject(error);
        }), !0) : !1;
      }
      allowNextSend(connection, command) {
        let context = this.classify(command);
        context && (context.sendWithoutPreparationOn = connection);
      }
      consumeAllowedSend(connection, command) {
        let context = this.managedSets.get(command);
        return context?.sendWithoutPreparationOn !== connection ? !1 : (context.sendWithoutPreparationOn = void 0, !0);
      }
      installRecovery(connection, command, resumeSend) {
        let context = this.classify(command);
        if (!context || (context.lastConnection = connection, context.resumeSend = resumeSend, context.recoveryInstalled))
          return;
        context.recoveryInstalled = !0;
        let reject = command.reject;
        command.reject = (error) => {
          if (command.isSettled)
            return;
          let recoveryConnection = context.lastConnection, recoverySend = context.resumeSend;
          if (context.recoveryAttempts > 0 || !recoveryConnection || !recoverySend || !isMissingFieldsetError(error)) {
            reject.call(command, error);
            return;
          }
          context.recoveryAttempts += 1, this.markUnprepared(recoveryConnection, context.definition);
          let preparation = this.ensurePrepared(recoveryConnection, context.definition);
          Promise.resolve(preparation).then(() => {
            if (!command.isSettled)
              try {
                this.allowNextSend(recoveryConnection, command), recoverySend();
              } catch (sendError) {
                reject.call(command, sendError);
              }
          }, (preparationError) => {
            command.isSettled || reject.call(command, preparationError);
          });
        };
      }
      ensurePrepared(connection, definition) {
        let session = this.getSession(connection), current = session.fieldsets.get(definition.canonicalName);
        if (current?.status === "prepared")
          return;
        if (current?.status === "preparing")
          return current.promise;
        let command = new Command_1.default("himport", [
          "PREPARE",
          definition.name,
          ...definition.fields
        ]);
        internalCommands.add(command);
        let promise = Promise.resolve(connection.sendCommand(command)).then(() => {
          if (this.sessions.get(connection) !== session)
            return this.ensurePrepared(connection, definition) ?? Promise.resolve();
          let latest = session.fieldsets.get(definition.canonicalName);
          latest?.status === "preparing" && latest.promise === promise && session.fieldsets.set(definition.canonicalName, {
            status: "prepared"
          });
        }, (error) => {
          if (this.sessions.get(connection) !== session)
            return this.ensurePrepared(connection, definition) ?? Promise.resolve();
          let latest = session.fieldsets.get(definition.canonicalName);
          throw latest?.status === "preparing" && latest.promise === promise && session.fieldsets.delete(definition.canonicalName), error;
        });
        return session.fieldsets.set(definition.canonicalName, {
          status: "preparing",
          promise
        }), promise;
      }
      getSession(connection) {
        let session = this.sessions.get(connection);
        return session || (session = {
          fieldsets: /* @__PURE__ */ new Map()
        }, this.sessions.set(connection, session)), session;
      }
      markUnprepared(connection, definition) {
        let fieldsets = this.getSession(connection).fieldsets;
        fieldsets.get(definition.canonicalName)?.status === "prepared" && fieldsets.delete(definition.canonicalName);
      }
    };
    exports2.default = HimportCoordinator;
    function bindHimportCoordinator(owner, coordinator, role) {
      bindings.set(owner, { coordinator, role }), owner[exports2.hasHimportCoordinator] = !0;
    }
    exports2.bindHimportCoordinator = bindHimportCoordinator;
    function getHimportBinding(owner) {
      return bindings.get(owner);
    }
    exports2.getHimportBinding = getHimportBinding;
    function interceptHimportCommand(connection, command, ready, resumeSend) {
      let binding = bindings.get(connection);
      return !binding || binding.role === "replica" || isInternalHimportCommand(command) ? !1 : binding.coordinator.interceptCommand(connection, command, ready, resumeSend);
    }
    exports2.interceptHimportCommand = interceptHimportCommand;
    function interceptHimportPipeline({ owner, commands, slot, preferredNodeKey, setDestination, resume, reject }) {
      let binding = bindings.get(owner);
      if (!binding || !binding.coordinator.hasManagedSet(commands))
        return !1;
      let connection = owner;
      if (binding.role === "cluster") {
        let nodeKey = preferredNodeKey ?? owner.slots?.[slot]?.[0], connectionPool = owner.connectionPool, clusterConnection = nodeKey && connectionPool?.getInstanceByKey(nodeKey) || connectionPool?.getSampleInstance("master");
        if (!clusterConnection)
          return reject(new Error("No master node is available for the pipeline")), !0;
        connection = clusterConnection, setDestination(connection);
      }
      let preparation = binding.coordinator.prepareCommands(connection, commands);
      return preparation ? (preparation.then(() => {
        try {
          resume();
        } catch (error) {
          reject(error);
        }
      }, (error) => {
        reject(error);
      }), !0) : !1;
    }
    exports2.interceptHimportPipeline = interceptHimportPipeline;
    function setHimportRole(owner, role) {
      let binding = bindings.get(owner);
      binding && (binding.role = role);
    }
    exports2.setHimportRole = setHimportRole;
    function unbindHimportCoordinator(owner) {
      let binding = bindings.get(owner);
      binding && (binding.coordinator.detach(owner), bindings.delete(owner)), owner[exports2.hasHimportCoordinator] = !1;
    }
    exports2.unbindHimportCoordinator = unbindHimportCoordinator;
    function isInternalHimportCommand(command) {
      return internalCommands.has(command);
    }
    exports2.isInternalHimportCommand = isInternalHimportCommand;
    function isHimportControlCommand(command) {
      return command.name.toLowerCase() !== "himport" ? !1 : ["PREPARE", "DISCARD", "DISCARDALL"].includes(commandToken(command.args[0]));
    }
    exports2.isHimportControlCommand = isHimportControlCommand;
    function interceptHimportControlCommand(connections, command) {
      if (!isHimportControlCommand(command) || connections.length === 0)
        return !1;
      let replies = connections.map((connection) => {
        let clone = new Command_1.default(command.name, command.args);
        return connection.sendCommand(clone), clone.promise;
      });
      return Promise.allSettled(replies).then((results) => {
        let firstReply, hasFirstReply = !1;
        for (let result of results) {
          if (result.status === "rejected") {
            command.reject(result.reason);
            return;
          }
          hasFirstReply ? String(result.value) !== String(firstReply) && debug("divergent HIMPORT reply across masters (%s != %s)", result.value, firstReply) : (firstReply = result.value, hasFirstReply = !0);
        }
        command.resolve(firstReply);
      }), !0;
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var calculateSlot = require_calculateSlot(), commands_1 = require_built(), standard_as_callback_1 = require_built2(), util_1 = require("util"), Command_1 = require_Command(), buffer_1 = require("buffer"), utils_1 = require_utils2(), util_2 = require_util(), Commander_1 = require_Commander(), HimportCoordinator_1 = require_HimportCoordinator();
    function generateMultiWithNodes(redis2, keys) {
      let slot = calculateSlot(keys[0]), target = redis2._groupsBySlot[slot];
      for (let i = 1; i < keys.length; i++)
        if (redis2._groupsBySlot[calculateSlot(keys[i])] !== target)
          return -1;
      return slot;
    }
    function isRedirectionError(err) {
      let code = typeof err?.message == "string" && err.message.split(" ")[0];
      return code === "MOVED" || code === "ASK" || code === "TRYAGAIN";
    }
    function isReadOnly(command) {
      return (0, commands_1.exists)(command.name, { caseInsensitive: !0 }) && (0, commands_1.hasFlag)(command.name, "readonly", { nameCaseInsensitive: !0 });
    }
    function resendOnRedirection(cluster, command, node) {
      let reject = command.reject;
      command.reject = function(err) {
        if (command.reject = reject, !isRedirectionError(err)) {
          reject.call(command, err);
          return;
        }
        command.pipelineIndex = void 0, command.redirection = { error: err, from: node.redis }, cluster.sendCommand(command);
      };
    }
    var Pipeline = class extends Commander_1.default {
      constructor(redis2) {
        super(), this.redis = redis2, this.isPipeline = !0, this.replyPending = 0, this._queue = [], this._result = [], this._transactions = 0, this._shaToScript = {}, this.isCluster = this.redis.constructor.name === "Cluster" || this.redis.isCluster, this.options = redis2.options, Object.keys(redis2.scriptsSet).forEach((name) => {
          let script = redis2.scriptsSet[name];
          this._shaToScript[script.sha] = script, this[name] = redis2[name], this[name + "Buffer"] = redis2[name + "Buffer"];
        }), redis2.addedBuiltinSet.forEach((name) => {
          this[name] = redis2[name], this[name + "Buffer"] = redis2[name + "Buffer"];
        }), this.promise = new Promise((resolve, reject) => {
          this.resolve = resolve, this.reject = reject;
        });
        let _this = this;
        Object.defineProperty(this, "length", {
          get: function() {
            return _this._queue.length;
          }
        });
      }
      fillResult(value, position) {
        if (this._queue[position].name === "exec" && Array.isArray(value[1])) {
          let execLength = value[1].length;
          for (let i = 0; i < execLength; i++) {
            if (value[1][i] instanceof Error)
              continue;
            let cmd = this._queue[position - (execLength - i)];
            try {
              value[1][i] = cmd.transformReply(value[1][i]);
            } catch (err) {
              value[1][i] = err;
            }
          }
        }
        if (this._result[position] = value, --this.replyPending)
          return;
        if (this.isCluster) {
          let retriable = !0, commonError;
          for (let i = 0; i < this._result.length; ++i) {
            let error = this._result[i][0], command = this._queue[i];
            if (error) {
              if (command.name === "exec" && error.message === "EXECABORT Transaction discarded because of previous errors.")
                continue;
              if (!commonError)
                commonError = {
                  name: error.name,
                  message: error.message
                };
              else if (commonError.name !== error.name || commonError.message !== error.message) {
                retriable = !1;
                break;
              }
            } else if (!command.inTransaction && !isReadOnly(command)) {
              retriable = !1;
              break;
            }
          }
          if (commonError && retriable) {
            let _this = this, errv = commonError.message.split(" "), queue = this._queue, inTransaction = !1;
            this._queue = [];
            for (let i = 0; i < queue.length; ++i) {
              if (errv[0] === "ASK" && !inTransaction && queue[i].name !== "asking" && (!queue[i - 1] || queue[i - 1].name !== "asking")) {
                let asking = new Command_1.default("asking");
                asking.ignore = !0, this.sendCommand(asking);
              }
              queue[i].initPromise(), this.sendCommand(queue[i]), inTransaction = queue[i].inTransaction;
            }
            let matched = !0;
            typeof this.leftRedirections > "u" && (this.leftRedirections = {});
            let exec = function() {
              _this.exec();
            }, cluster = this.redis;
            if (cluster.handleError(commonError, this.leftRedirections, {
              moved: function(slot, key) {
                let mapped = cluster.natMapper(key), mappedKey = (0, util_2.getNodeKey)(mapped);
                cluster.connectionPool.findOrCreate(mapped), _this.preferKey = mappedKey, cluster.slots[slot] ? cluster.slots[slot][0] !== mappedKey && (cluster.slots[slot] = [mappedKey]) : cluster.slots[slot] = [mappedKey], cluster._groupsBySlot[slot] = cluster._groupsIds[cluster.slots[slot].join(";")], cluster.refreshSlotsCache(), _this.exec();
              },
              ask: function(_slot, key) {
                let mapped = cluster.natMapper(key);
                cluster.connectionPool.findOrCreate(mapped), _this.preferKey = (0, util_2.getNodeKey)(mapped), _this.exec();
              },
              tryagain: exec,
              clusterDown: exec,
              connectionClosed: exec,
              maxRedirections: () => {
                matched = !1;
              },
              defaults: () => {
                matched = !1;
              }
            }), matched)
              return;
          }
        }
        let ignoredCount = 0;
        for (let i = 0; i < this._queue.length - ignoredCount; ++i)
          this._queue[i + ignoredCount].ignore && (ignoredCount += 1), this._result[i] = this._result[i + ignoredCount];
        this.resolve(this._result.slice(0, this._result.length - ignoredCount));
      }
      sendCommand(command) {
        this._transactions > 0 && (command.inTransaction = !0);
        let position = this._queue.length;
        return command.pipelineIndex = position, command.promise.then((result) => {
          this.fillResult([null, result], position);
        }).catch((error) => {
          this.fillResult([error], position);
        }), this._queue.push(command), this;
      }
      addBatch(commands) {
        let command, commandName, args;
        for (let i = 0; i < commands.length; ++i)
          command = commands[i], commandName = command[0], args = command.slice(1), this[commandName].apply(this, args);
        return this;
      }
    };
    exports2.default = Pipeline;
    var multi = Pipeline.prototype.multi;
    Pipeline.prototype.multi = function() {
      return this._transactions += 1, multi.apply(this, arguments);
    };
    var execBuffer = Pipeline.prototype.execBuffer;
    Pipeline.prototype.execBuffer = (0, util_1.deprecate)(function() {
      return this._transactions > 0 && (this._transactions -= 1), execBuffer.apply(this, arguments);
    }, "Pipeline#execBuffer: Use Pipeline#exec instead");
    Pipeline.prototype.exec = function(callback) {
      if (this.isCluster && !this.redis.slots.length)
        return this.redis.status === "wait" && this.redis.connect().catch(utils_1.noop), callback && !this.nodeifiedPromise && (this.nodeifiedPromise = !0, (0, standard_as_callback_1.default)(this.promise, callback)), this.redis.delayUntilReady((err) => {
          if (err) {
            this.reject(err);
            return;
          }
          this.exec(callback);
        }), this.promise;
      if (this._transactions > 0)
        return this._transactions -= 1, execBuffer.apply(this, arguments);
      this.nodeifiedPromise || (this.nodeifiedPromise = !0, (0, standard_as_callback_1.default)(this.promise, callback)), this._queue.length || this.resolve([]);
      let pipelineSlot;
      if (this.isCluster) {
        let sampleKeys = [];
        for (let i = 0; i < this._queue.length; i++) {
          let keys = this._queue[i].getKeys();
          if (keys.length && sampleKeys.push(keys[0]), keys.length && calculateSlot.generateMulti(keys) < 0)
            return this.reject(new Error("All the keys in a pipeline command should belong to the same slot")), this.promise;
        }
        if (sampleKeys.length) {
          if (pipelineSlot = generateMultiWithNodes(this.redis, sampleKeys), pipelineSlot < 0)
            return this.reject(new Error("All keys in the pipeline should belong to the same slots allocation group")), this.promise;
        } else
          pipelineSlot = Math.random() * 16384 | 0;
      }
      let _this = this, node;
      return (0, HimportCoordinator_1.interceptHimportPipeline)({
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
      }) || execPipeline(), this.promise;
      function execPipeline() {
        let writePending = _this.replyPending = _this._queue.length;
        _this.isCluster && !node && (node = {
          slot: pipelineSlot,
          redis: _this.redis.connectionPool.nodes.all[_this.preferKey]
        });
        let data = "", buffers, stream = {
          isPipeline: !0,
          containsMulti: _this._queue.some((command) => command.name === "multi"),
          destination: _this.isCluster ? node : { redis: _this.redis },
          write(writable) {
            typeof writable != "string" ? (buffers || (buffers = []), data && (buffers.push(Buffer.from(data, "utf8")), data = ""), buffers.push(writable)) : (data.length + writable.length >= buffer_1.constants.MAX_STRING_LENGTH && (buffers || (buffers = []), data && (buffers.push(Buffer.from(data, "utf8")), data = "")), data += writable), --writePending || (buffers ? (data && buffers.push(Buffer.from(data, "utf8")), stream.destination.redis.stream.write(Buffer.concat(buffers))) : stream.destination.redis.stream.write(data), writePending = _this._queue.length, data = "", buffers = void 0);
          }
        }, resendRedirected = _this.isCluster && _this.redis.options.maxRedirections > 0;
        for (let i = 0; i < _this._queue.length; ++i) {
          let command = _this._queue[i];
          resendRedirected && !command.ignore && !command.inTransaction && command.name !== "exec" && (!stream.containsMulti || isReadOnly(command)) && resendOnRedirection(_this.redis, command, node), _this.redis.sendCommand(command, stream, node);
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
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
      for (let subset of SERIALIZATION_SUBSETS)
        if (subset.regex.test(commandName)) {
          allowedArgCount = subset.args;
          break;
        }
      if (allowedArgCount === -1)
        return args.map((a) => String(a));
      let result = [];
      for (let i = 0; i < args.length; i++)
        i < allowedArgCount ? result.push(String(args[i])) : result.push("?");
      return result;
    }
    exports2.sanitizeArgs = sanitizeArgs;
    var dc = (() => {
      try {
        return "getBuiltinModule" in process ? process.getBuiltinModule("node:diagnostics_channel") : require("node:diagnostics_channel");
      } catch {
        return;
      }
    })(), hasTracingChannel = dc && typeof dc.tracingChannel == "function", commandChannel = hasTracingChannel ? dc.tracingChannel("ioredis:command") : void 0, batchChannel = hasTracingChannel ? dc.tracingChannel("ioredis:batch") : void 0, connectChannel = hasTracingChannel ? dc.tracingChannel("ioredis:connect") : void 0;
    function shouldTrace(channel) {
      return !!channel && channel.hasSubscribers !== !1;
    }
    var noop = () => {
    };
    function traceCommand(fn, contextFactory) {
      if (!shouldTrace(commandChannel))
        return fn();
      let traced = commandChannel.tracePromise(fn, contextFactory());
      return traced.catch(noop), traced;
    }
    exports2.traceCommand = traceCommand;
    function traceBatch(fn, contextFactory) {
      if (!shouldTrace(batchChannel))
        return fn();
      let traced = batchChannel.tracePromise(fn, contextFactory());
      return traced.catch(noop), traced;
    }
    exports2.traceBatch = traceBatch;
    function traceConnect(fn, contextFactory) {
      return shouldTrace(connectChannel) ? connectChannel.tracePromise(fn, contextFactory()) : fn();
    }
    exports2.traceConnect = traceConnect;
  }
});

// node_modules/ioredis/built/transaction.js
var require_transaction = __commonJS({
  "node_modules/ioredis/built/transaction.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.addTransactionSupport = void 0;
    var utils_1 = require_utils2(), standard_as_callback_1 = require_built2(), Pipeline_1 = require_Pipeline(), tracing_1 = require_tracing();
    function addTransactionSupport(redis2) {
      redis2.pipeline = function(commands) {
        let pipeline = new Pipeline_1.default(this);
        return Array.isArray(commands) && pipeline.addBatch(commands), pipeline;
      };
      let { multi } = redis2;
      redis2.multi = function(commands, options) {
        if (typeof options > "u" && !Array.isArray(commands) && (options = commands, commands = null), options && options.pipeline === !1)
          return multi.call(this);
        let pipeline = new Pipeline_1.default(this);
        pipeline.multi(), Array.isArray(commands) && pipeline.addBatch(commands);
        let exec2 = pipeline.exec;
        pipeline.exec = function(callback) {
          if (this.isCluster && !this.redis.slots.length)
            return this.redis.status === "wait" && this.redis.connect().catch(utils_1.noop), (0, standard_as_callback_1.default)(new Promise((resolve, reject) => {
              this.redis.delayUntilReady((err) => {
                if (err) {
                  reject(err);
                  return;
                }
                this.exec(pipeline).then(resolve, reject);
              });
            }), callback);
          if (this._transactions > 0 && exec2.call(pipeline), this.nodeifiedPromise)
            return exec2.call(pipeline);
          let batchSize = Math.max(pipeline.length - 2, 0), execAndUnwrap = () => exec2.call(pipeline).then(function(result) {
            let execResult = result[result.length - 1];
            if (typeof execResult > "u")
              throw new Error("Pipeline cannot be used to send any commands when the `exec()` has been called on it.");
            if (execResult[0]) {
              execResult[0].previousErrors = [];
              for (let i = 0; i < result.length - 1; ++i)
                result[i][0] && result[i][0] !== execResult[0] && execResult[0].previousErrors.push(result[i][0]);
              throw execResult[0];
            }
            return (0, utils_1.wrapMultiResult)(execResult[1]);
          }), promise = "_buildBatchContext" in this.redis ? (0, tracing_1.traceBatch)(execAndUnwrap, () => this.redis._buildBatchContext(batchSize)) : execAndUnwrap();
          return (0, standard_as_callback_1.default)(promise, callback);
        };
        let { execBuffer } = pipeline;
        return pipeline.execBuffer = function(callback) {
          return this._transactions > 0 && execBuffer.call(pipeline), pipeline.exec(callback);
        }, pipeline;
      };
      let { exec } = redis2;
      redis2.exec = function(callback) {
        return (0, standard_as_callback_1.default)(exec.call(this).then(function(results) {
          return Array.isArray(results) && (results = (0, utils_1.wrapMultiResult)(results)), results;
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.DEFAULT_CLUSTER_OPTIONS = void 0;
    var dns_1 = require("dns");
    exports2.DEFAULT_CLUSTER_OPTIONS = {
      clusterRetryStrategy: (times) => Math.min(100 + times * 2, 2e3),
      clusterNodeRetryStrategy: null,
      enableOfflineQueue: !0,
      commandTimeoutIncludesOfflineQueue: !1,
      enableReadyCheck: !0,
      scaleReads: "master",
      subscriberNodeRole: "all",
      maxRedirections: 16,
      retryDelayOnMoved: 0,
      retryDelayOnFailover: 100,
      retryDelayOnClusterDown: 100,
      retryDelayOnTryAgain: 100,
      slotsRefreshTimeout: 1e3,
      useSRVRecords: !1,
      resolveSrv: dns_1.resolveSrv,
      dnsLookup: dns_1.lookup,
      enableAutoPipelining: !1,
      autoPipeliningIgnoredCommands: [],
      shardedSubscribers: !1,
      shardedSubscriberHealthCheckInterval: 1e4
    };
  }
});

// node_modules/ioredis/built/cluster/ClusterSubscriber.js
var require_ClusterSubscriber = __commonJS({
  "node_modules/ioredis/built/cluster/ClusterSubscriber.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var util_1 = require_util(), utils_1 = require_utils2(), Redis_1 = require_Redis(), debug = (0, utils_1.Debug)("cluster:subscriber"), ClusterSubscriber = class {
      constructor(connectionPool, emitter, subscriberNodeRole = "all", isSharded = !1) {
        this.connectionPool = connectionPool, this.emitter = emitter, this.subscriberNodeRole = subscriberNodeRole, this.isSharded = isSharded, this.started = !1, this.subscriber = null, this.slotRange = [], this.onSubscriberEnd = () => {
          if (!this.started) {
            debug("subscriber has disconnected, but ClusterSubscriber is not started, so not reconnecting.");
            return;
          }
          debug("subscriber has disconnected, selecting a new one..."), this.selectSubscriber();
        }, this.connectionPool.on("-node", (_, key) => {
          !this.started || !this.subscriber || (0, util_1.getNodeKey)(this.subscriber.options) === key && (debug("subscriber has left, selecting a new one..."), this.selectSubscriber());
        }), this.connectionPool.on("+node", () => {
          !this.started || this.subscriber || this.subscriberNodeRole !== "all" || (debug("a new node is discovered and there is no subscriber, selecting a new one..."), this.selectSubscriber());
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
        return this.isSharded && (this.slotRange = range), this.slotRange;
      }
      start() {
        this.started = !0, this.selectSubscriber(), debug("started");
      }
      stop() {
        this.started = !1, this.subscriber && (this.subscriber.disconnect(), this.subscriber = null);
      }
      isStarted() {
        return this.started;
      }
      selectSubscriberIfNeeded() {
        !this.started || this.subscriber || this.selectSubscriber();
      }
      selectSubscriber() {
        let lastActiveSubscriber = this.lastActiveSubscriber;
        lastActiveSubscriber && (lastActiveSubscriber.off("end", this.onSubscriberEnd), lastActiveSubscriber.disconnect()), this.subscriber && (this.subscriber.off("end", this.onSubscriberEnd), this.subscriber.disconnect());
        let sampleNode = (0, utils_1.sample)(this.connectionPool.getNodes(this.subscriberNodeRole));
        if (!sampleNode) {
          debug("selecting subscriber failed since there is no node discovered in the cluster yet"), this.subscriber = null;
          return;
        }
        let { options } = sampleNode;
        debug("selected a subscriber %s:%s", options.host, options.port);
        let connectionPrefix = "subscriber";
        this.isSharded && (connectionPrefix = "ssubscriber"), this.subscriber = new Redis_1.default({
          port: options.port,
          host: options.host,
          username: options.username,
          password: options.password,
          connectTimeout: options.connectTimeout,
          socketTimeout: options.socketTimeout,
          keepAlive: options.keepAlive,
          noDelay: options.noDelay,
          family: options.family,
          enableReadyCheck: !0,
          connectionName: (0, util_1.getConnectionName)(connectionPrefix, options.connectionName),
          lazyConnect: !0,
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
        }), this.subscriber.on("error", utils_1.noop), this.subscriber.on("moved", () => {
          this.emitter.emit("forceRefresh");
        }), this.subscriber.once("end", this.onSubscriberEnd);
        let previousChannels = { subscribe: [], psubscribe: [], ssubscribe: [] };
        if (lastActiveSubscriber) {
          let condition = lastActiveSubscriber.condition || lastActiveSubscriber.prevCondition;
          condition && condition.subscriber && (previousChannels.subscribe = condition.subscriber.channels("subscribe"), previousChannels.psubscribe = condition.subscriber.channels("psubscribe"), previousChannels.ssubscribe = condition.subscriber.channels("ssubscribe"));
        }
        if (previousChannels.subscribe.length || previousChannels.psubscribe.length || previousChannels.ssubscribe.length) {
          let pending = 0;
          for (let type of ["subscribe", "psubscribe", "ssubscribe"]) {
            let channels = previousChannels[type];
            if (channels.length != 0)
              if (debug("%s %d channels", type, channels.length), type === "ssubscribe")
                for (let channel of channels)
                  pending += 1, this.subscriber[type](channel).then(() => {
                    --pending || (this.lastActiveSubscriber = this.subscriber);
                  }).catch(() => {
                    debug("failed to ssubscribe to channel: %s", channel);
                  });
              else
                pending += 1, this.subscriber[type](channels).then(() => {
                  --pending || (this.lastActiveSubscriber = this.subscriber);
                }).catch(() => {
                  debug("failed to %s %d channels", type, channels.length);
                });
          }
        } else
          this.lastActiveSubscriber = this.subscriber;
        for (let event of [
          "message",
          "messageBuffer"
        ])
          this.subscriber.on(event, (arg1, arg2) => {
            this.emitter.emit(event, arg1, arg2);
          });
        for (let event of ["pmessage", "pmessageBuffer"])
          this.subscriber.on(event, (arg1, arg2, arg3) => {
            this.emitter.emit(event, arg1, arg2, arg3);
          });
        if (this.isSharded == !0)
          for (let event of [
            "smessage",
            "smessageBuffer"
          ])
            this.subscriber.on(event, (arg1, arg2) => {
              this.emitter.emit(event, arg1, arg2);
            });
      }
    };
    exports2.default = ClusterSubscriber;
  }
});

// node_modules/ioredis/built/cluster/ConnectionPool.js
var require_ConnectionPool = __commonJS({
  "node_modules/ioredis/built/cluster/ConnectionPool.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var events_1 = require("events"), utils_1 = require_utils2(), util_1 = require_util(), Redis_1 = require_Redis(), debug = (0, utils_1.Debug)("cluster:connectionPool"), ConnectionPool = class extends events_1.EventEmitter {
      constructor(redisOptions, clusterNodeRetryStrategy = null, hooks = {}) {
        super(), this.redisOptions = redisOptions, this.clusterNodeRetryStrategy = clusterNodeRetryStrategy, this.hooks = hooks, this.nodes = {
          all: {},
          master: {},
          slave: {}
        }, this.specifiedOptions = {}, this.drained = !0;
      }
      getNodes(role = "all") {
        let nodes = this.nodes[role];
        return Object.keys(nodes).map((key) => nodes[key]);
      }
      getInstanceByKey(key) {
        return this.nodes.all[key];
      }
      getSampleInstance(role) {
        let keys = Object.keys(this.nodes[role]), sampleKey = (0, utils_1.sample)(keys);
        return this.nodes[role][sampleKey];
      }
      /**
       * Add a master node to the pool
       * @param node
       */
      addMasterNode(node) {
        let key = (0, util_1.getNodeKey)(node.options), redis2 = this.createRedisFromOptions(node, node.options.readOnly);
        return node.options.readOnly ? !1 : (this.nodes.all[key] = redis2, this.nodes.master[key] = redis2, this.drained = !1, !0);
      }
      /**
       * Creates a Redis connection instance from the node options
       * @param node
       * @param readOnly
       */
      createRedisFromOptions(node, readOnly) {
        let redis2 = new Redis_1.default((0, utils_1.defaults)({
          // By default, never try to reconnect when a node is lost,
          // instead, waiting for a `MOVED` error and fetching slots again.
          // When `clusterNodeRetryStrategy` is set, use it to allow
          // reconnection (e.g. for replica nodes that restart without
          // any slot changes).
          retryStrategy: typeof this.clusterNodeRetryStrategy == "function" ? this.clusterNodeRetryStrategy : null,
          // Offline queue should be enabled so that
          // we don't need to wait for the `ready` event
          // before sending commands to the node.
          enableOfflineQueue: !0,
          readOnly,
          // Maintenance notifications are currently only supported on
          // standalone clients.
          maintNotifications: "disabled"
        }, node, this.redisOptions, { lazyConnect: !0 }));
        return this.hooks.onCreate?.(redis2, readOnly), redis2;
      }
      /**
       * Find or create a connection to the node
       */
      findOrCreate(node, readOnly = !1) {
        let key = (0, util_1.getNodeKey)(node);
        readOnly = !!readOnly, this.specifiedOptions[key] ? Object.assign(node, this.specifiedOptions[key]) : this.specifiedOptions[key] = node;
        let redis2;
        return this.nodes.all[key] ? (redis2 = this.nodes.all[key], redis2.options.readOnly !== readOnly && (redis2.options.readOnly = readOnly, debug("Change role of %s to %s", key, readOnly ? "slave" : "master"), redis2[readOnly ? "readonly" : "readwrite"]().catch(utils_1.noop), readOnly ? (delete this.nodes.master[key], this.nodes.slave[key] = redis2) : (delete this.nodes.slave[key], this.nodes.master[key] = redis2), this.hooks.onRoleChange?.(redis2, key, readOnly))) : (debug("Connecting to %s as %s", key, readOnly ? "slave" : "master"), redis2 = this.createRedisFromOptions(node, readOnly), this.nodes.all[key] = redis2, this.nodes[readOnly ? "slave" : "master"][key] = redis2, this.drained = !1, redis2.once("end", () => {
          this.nodes.all[key] && this.nodes.all[key] !== redis2 || (this.removeNode(key), this.emit("-node", redis2, key), !this.drained && !Object.keys(this.nodes.all).length && (this.drained = !0, this.emit("drain")));
        }), this.emit("+node", redis2, key), redis2.on("error", (error) => {
          this.emit("nodeError", error, key);
        })), redis2;
      }
      /**
       * Replace the connection to the node with a fresh one. Used when the
       * existing connection is known to be stale, e.g. after a MOVED redirect
       * that points back at the node it came from.
       */
      recreate(node, readOnly = !1) {
        let key = (0, util_1.getNodeKey)(node), existing = this.nodes.all[key];
        existing && (debug("Recreating connection to %s", key), this.removeNode(key), existing.disconnect());
        let redis2 = this.findOrCreate(node, readOnly);
        return existing && this.emit("-node", existing, key), redis2;
      }
      /**
       * Reset the pool with a set of nodes.
       * The old node will be removed.
       */
      reset(nodes) {
        debug("Reset with %O", nodes);
        let newNodes = {};
        nodes.forEach((node) => {
          let key = (0, util_1.getNodeKey)(node);
          node.readOnly && newNodes[key] || (newNodes[key] = node);
        }), Object.keys(this.nodes.all).forEach((key) => {
          newNodes[key] || (debug("Disconnect %s because the node does not hold any slot", key), this.nodes.all[key].disconnect(), this.removeNode(key));
        }), Object.keys(newNodes).forEach((key) => {
          let node = newNodes[key];
          this.findOrCreate(node, node.readOnly);
        });
      }
      /**
       * Remove a node from the pool.
       */
      removeNode(key) {
        let { nodes } = this;
        nodes.all[key] && (debug("Remove %s from the pool", key), this.hooks.onRemove?.(nodes.all[key]), delete nodes.all[key]), delete nodes.master[key], delete nodes.slave[key];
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
      this._capacity = options.capacity, this._head = 0, this._tail = 0, Array.isArray(array) ? this._fromArray(array) : (this._capacityMask = 3, this._list = new Array(4));
    }
    Denque.prototype.peekAt = function(index) {
      var i = index;
      if (i === (i | 0)) {
        var len = this.size();
        if (!(i >= len || i < -len))
          return i < 0 && (i += len), i = this._head + i & this._capacityMask, this._list[i];
      }
    };
    Denque.prototype.get = function(i) {
      return this.peekAt(i);
    };
    Denque.prototype.peek = function() {
      if (this._head !== this._tail)
        return this._list[this._head];
    };
    Denque.prototype.peekFront = function() {
      return this.peek();
    };
    Denque.prototype.peekBack = function() {
      return this.peekAt(-1);
    };
    Object.defineProperty(Denque.prototype, "length", {
      get: function() {
        return this.size();
      }
    });
    Denque.prototype.size = function() {
      return this._head === this._tail ? 0 : this._head < this._tail ? this._tail - this._head : this._capacityMask + 1 - (this._head - this._tail);
    };
    Denque.prototype.unshift = function(item) {
      if (arguments.length === 0) return this.size();
      var len = this._list.length;
      return this._head = this._head - 1 + len & this._capacityMask, this._list[this._head] = item, this._tail === this._head && this._growArray(), this._capacity && this.size() > this._capacity && this.pop(), this._head < this._tail ? this._tail - this._head : this._capacityMask + 1 - (this._head - this._tail);
    };
    Denque.prototype.shift = function() {
      var head = this._head;
      if (head !== this._tail) {
        var item = this._list[head];
        return this._list[head] = void 0, this._head = head + 1 & this._capacityMask, head < 2 && this._tail > 1e4 && this._tail <= this._list.length >>> 2 && this._shrinkArray(), item;
      }
    };
    Denque.prototype.push = function(item) {
      if (arguments.length === 0) return this.size();
      var tail = this._tail;
      return this._list[tail] = item, this._tail = tail + 1 & this._capacityMask, this._tail === this._head && this._growArray(), this._capacity && this.size() > this._capacity && this.shift(), this._head < this._tail ? this._tail - this._head : this._capacityMask + 1 - (this._head - this._tail);
    };
    Denque.prototype.pop = function() {
      var tail = this._tail;
      if (tail !== this._head) {
        var len = this._list.length;
        this._tail = tail - 1 + len & this._capacityMask;
        var item = this._list[this._tail];
        return this._list[this._tail] = void 0, this._head < 2 && tail > 1e4 && tail <= len >>> 2 && this._shrinkArray(), item;
      }
    };
    Denque.prototype.removeOne = function(index) {
      var i = index;
      if (i === (i | 0) && this._head !== this._tail) {
        var size = this.size(), len = this._list.length;
        if (!(i >= size || i < -size)) {
          i < 0 && (i += size), i = this._head + i & this._capacityMask;
          var item = this._list[i], k;
          if (index < size / 2) {
            for (k = index; k > 0; k--)
              this._list[i] = this._list[i = i - 1 + len & this._capacityMask];
            this._list[i] = void 0, this._head = this._head + 1 + len & this._capacityMask;
          } else {
            for (k = size - 1 - index; k > 0; k--)
              this._list[i] = this._list[i = i + 1 + len & this._capacityMask];
            this._list[i] = void 0, this._tail = this._tail - 1 + len & this._capacityMask;
          }
          return item;
        }
      }
    };
    Denque.prototype.remove = function(index, count) {
      var i = index, removed, del_count = count;
      if (i === (i | 0) && this._head !== this._tail) {
        var size = this.size(), len = this._list.length;
        if (!(i >= size || i < -size || count < 1)) {
          if (i < 0 && (i += size), count === 1 || !count)
            return removed = new Array(1), removed[0] = this.removeOne(i), removed;
          if (i === 0 && i + count >= size)
            return removed = this.toArray(), this.clear(), removed;
          i + count > size && (count = size - i);
          var k;
          for (removed = new Array(count), k = 0; k < count; k++)
            removed[k] = this._list[this._head + i + k & this._capacityMask];
          if (i = this._head + i & this._capacityMask, index + count === size) {
            for (this._tail = this._tail - count + len & this._capacityMask, k = count; k > 0; k--)
              this._list[i = i + 1 + len & this._capacityMask] = void 0;
            return removed;
          }
          if (index === 0) {
            for (this._head = this._head + count + len & this._capacityMask, k = count - 1; k > 0; k--)
              this._list[i = i + 1 + len & this._capacityMask] = void 0;
            return removed;
          }
          if (i < size / 2) {
            for (this._head = this._head + index + count + len & this._capacityMask, k = index; k > 0; k--)
              this.unshift(this._list[i = i - 1 + len & this._capacityMask]);
            for (i = this._head - 1 + len & this._capacityMask; del_count > 0; )
              this._list[i = i - 1 + len & this._capacityMask] = void 0, del_count--;
            index < 0 && (this._tail = i);
          } else {
            for (this._tail = i, i = i + count + len & this._capacityMask, k = size - (count + index); k > 0; k--)
              this.push(this._list[i++]);
            for (i = this._tail; del_count > 0; )
              this._list[i = i + 1 + len & this._capacityMask] = void 0, del_count--;
          }
          return this._head < 2 && this._tail > 1e4 && this._tail <= len >>> 2 && this._shrinkArray(), removed;
        }
      }
    };
    Denque.prototype.splice = function(index, count) {
      var i = index;
      if (i === (i | 0)) {
        var size = this.size();
        if (i < 0 && (i += size), !(i > size))
          if (arguments.length > 2) {
            var k, temp, removed, arg_len = arguments.length, len = this._list.length, arguments_index = 2;
            if (!size || i < size / 2) {
              for (temp = new Array(i), k = 0; k < i; k++)
                temp[k] = this._list[this._head + k & this._capacityMask];
              for (count === 0 ? (removed = [], i > 0 && (this._head = this._head + i + len & this._capacityMask)) : (removed = this.remove(i, count), this._head = this._head + i + len & this._capacityMask); arg_len > arguments_index; )
                this.unshift(arguments[--arg_len]);
              for (k = i; k > 0; k--)
                this.unshift(temp[k - 1]);
            } else {
              temp = new Array(size - (i + count));
              var leng = temp.length;
              for (k = 0; k < leng; k++)
                temp[k] = this._list[this._head + i + count + k & this._capacityMask];
              for (count === 0 ? (removed = [], i != size && (this._tail = this._head + i + len & this._capacityMask)) : (removed = this.remove(i, count), this._tail = this._tail - leng + len & this._capacityMask); arguments_index < arg_len; )
                this.push(arguments[arguments_index++]);
              for (k = 0; k < leng; k++)
                this.push(temp[k]);
            }
            return removed;
          } else
            return this.remove(i, count);
      }
    };
    Denque.prototype.clear = function() {
      this._list = new Array(this._list.length), this._head = 0, this._tail = 0;
    };
    Denque.prototype.isEmpty = function() {
      return this._head === this._tail;
    };
    Denque.prototype.toArray = function() {
      return this._copyArray(!1);
    };
    Denque.prototype._fromArray = function(array) {
      var length = array.length, capacity = this._nextPowerOf2(length);
      this._list = new Array(capacity), this._capacityMask = capacity - 1, this._tail = length;
      for (var i = 0; i < length; i++) this._list[i] = array[i];
    };
    Denque.prototype._copyArray = function(fullCopy, size) {
      var src = this._list, capacity = src.length, length = this.length;
      if (size = size | length, size == length && this._head < this._tail)
        return this._list.slice(this._head, this._tail);
      var dest = new Array(size), k = 0, i;
      if (fullCopy || this._head > this._tail) {
        for (i = this._head; i < capacity; i++) dest[k++] = src[i];
        for (i = 0; i < this._tail; i++) dest[k++] = src[i];
      } else
        for (i = this._head; i < this._tail; i++) dest[k++] = src[i];
      return dest;
    };
    Denque.prototype._growArray = function() {
      if (this._head != 0) {
        var newList = this._copyArray(!0, this._list.length << 1);
        this._tail = this._list.length, this._head = 0, this._list = newList;
      } else
        this._tail = this._list.length, this._list.length <<= 1;
      this._capacityMask = this._capacityMask << 1 | 1;
    };
    Denque.prototype._shrinkArray = function() {
      this._list.length >>>= 1, this._capacityMask >>>= 1;
    };
    Denque.prototype._nextPowerOf2 = function(num) {
      var log2 = Math.log(num) / Math.log(2), nextPow2 = 1 << log2 + 1;
      return Math.max(nextPow2, 4);
    };
    module2.exports = Denque;
  }
});

// node_modules/ioredis/built/cluster/DelayQueue.js
var require_DelayQueue = __commonJS({
  "node_modules/ioredis/built/cluster/DelayQueue.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var utils_1 = require_utils2(), Deque = require_denque(), debug = (0, utils_1.Debug)("delayqueue"), DelayQueue = class {
      constructor() {
        this.queues = {}, this.timeouts = {};
      }
      /**
       * Add a new item to the queue
       *
       * @param bucket bucket name
       * @param item function that will run later
       * @param options
       */
      push(bucket, item, options) {
        let callback = options.callback || process.nextTick;
        this.queues[bucket] || (this.queues[bucket] = new Deque()), this.queues[bucket].push(item), this.timeouts[bucket] || (this.timeouts[bucket] = setTimeout(() => {
          callback(() => {
            this.timeouts[bucket] = null, this.execute(bucket);
          });
        }, options.timeout));
      }
      execute(bucket) {
        let queue = this.queues[bucket];
        if (!queue)
          return;
        let { length } = queue;
        if (length)
          for (debug("send %d commands in %s queue", length, bucket), this.queues[bucket] = null; queue.length > 0; )
            queue.shift()();
      }
    };
    exports2.default = DelayQueue;
  }
});

// node_modules/ioredis/built/cluster/ShardedSubscriberHealthCheck.js
var require_ShardedSubscriberHealthCheck = __commonJS({
  "node_modules/ioredis/built/cluster/ShardedSubscriberHealthCheck.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var redis_errors_1 = require_redis_errors(), Command_1 = require_Command(), utils_1 = require_utils2(), debug = (0, utils_1.Debug)("cluster:subscriberGroup:shardedSubscriber:healthCheck"), FIRST_PING_JITTER_MIN_MS = 50, FIRST_PING_JITTER_MAX_MS = 200, ShardedSubscriberHealthCheck = class {
      constructor(instance, intervalMs, nodeKey) {
        this.instance = instance, this.intervalMs = intervalMs, this.nodeKey = nodeKey, this.ready = !1, this.stop = () => {
          clearTimeout(this.timer), this.timer = void 0, this.ready = !1, this.pendingPing = void 0;
        }, this.arm = () => {
          this.stop(), this.timer = setTimeout(this.onFire, this.intervalMs);
        }, this.onReady = () => {
          if (this.ready = !0, !this.timer)
            return;
          clearTimeout(this.timer);
          let jitterMs = FIRST_PING_JITTER_MIN_MS + Math.floor(Math.random() * (FIRST_PING_JITTER_MAX_MS - FIRST_PING_JITTER_MIN_MS));
          this.timer = setTimeout(this.onFire, this.intervalMs + jitterMs);
        }, this.onFire = () => {
          if (!this.ready || this.pendingPing) {
            let what = this.ready ? "PING" : "handshake";
            this.stop(), debug("%s left %s unanswered for %dms, disconnecting", this.nodeKey, what, this.intervalMs), this.instance.disconnect();
            return;
          }
          let ping = new Command_1.default("PING");
          this.pendingPing = ping;
          let answered = () => {
            this.pendingPing === ping && (this.pendingPing = void 0);
          };
          ping.promise.then(answered, (err) => {
            err instanceof redis_errors_1.ReplyError && answered();
          }), this.instance.sendCommand(ping), ping.extendTimeout(this.intervalMs), this.timer = setTimeout(this.onFire, this.intervalMs);
        }, instance.on("connect", this.arm), instance.on("ready", this.onReady), instance.on("close", this.stop);
      }
    };
    exports2.default = ShardedSubscriberHealthCheck;
  }
});

// node_modules/ioredis/built/cluster/ShardedSubscriber.js
var require_ShardedSubscriber = __commonJS({
  "node_modules/ioredis/built/cluster/ShardedSubscriber.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var util_1 = require_util(), utils_1 = require_utils2(), Redis_1 = require_Redis(), ShardedSubscriberHealthCheck_1 = require_ShardedSubscriberHealthCheck(), debug = (0, utils_1.Debug)("cluster:subscriberGroup:shardedSubscriber"), SubscriberStatus = {
      IDLE: "idle",
      STARTING: "starting",
      CONNECTED: "connected",
      STOPPING: "stopping",
      ENDED: "ended"
    }, ALLOWED_STATUS_UPDATES = {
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
    }, ShardedSubscriber = class {
      constructor(emitter, options, redisOptions, healthCheckInterval) {
        this.emitter = emitter, this.status = SubscriberStatus.IDLE, this.instance = null, this.connectPromise = null, this.finishStart = null, this.messageListeners = /* @__PURE__ */ new Map(), this.onEnd = () => {
          let wasConnected = this.status === SubscriberStatus.CONNECTED;
          this.updateStatus(SubscriberStatus.ENDED), this.emitter.emit("-node", this.instance, this.nodeKey), wasConnected && this.emitter.emit("subscriberLost", this.nodeKey);
        }, this.onError = (error) => {
          this.emitter.emit("nodeError", error, this.nodeKey);
        }, this.onMoved = () => {
          this.emitter.emit("moved");
        }, this.instance = new Redis_1.default((0, utils_1.defaults)({
          enableReadyCheck: !1,
          enableOfflineQueue: !0,
          connectionName: (0, util_1.getConnectionName)("ssubscriber", options.connectionName),
          /**
           * Disable auto reconnection for subscribers.
           * The ClusterSubscriberGroup will handle the reconnection.
           */
          retryStrategy: null,
          lazyConnect: !0,
          // Maintenance notifications are currently only supported on
          // standalone clients.
          maintNotifications: "disabled",
          // The Cluster applies `keyPrefix` before a command gets here, and
          // the channels to restore after a reconnect are tracked with it, so
          // this connection must not prefix them again.
          keyPrefix: ""
        }, options, redisOptions)), this.lazyConnect = redisOptions?.lazyConnect ?? !0, this.nodeKey = (0, util_1.getNodeKey)(options), this.instance.on("end", this.onEnd), this.instance.on("error", this.onError), this.instance.on("moved", this.onMoved);
        for (let event of ["smessage", "smessageBuffer"]) {
          let listener = (...args) => {
            this.emitter.emit(event, ...args);
          };
          this.messageListeners.set(event, listener), this.instance.on(event, listener);
        }
        this.healthCheck = healthCheckInterval ? new ShardedSubscriberHealthCheck_1.default(this.instance, healthCheckInterval, this.nodeKey) : null;
      }
      async start() {
        if (this.connectPromise)
          return this.connectPromise;
        if (this.status === SubscriberStatus.STARTING || this.status === SubscriberStatus.CONNECTED)
          return;
        if (this.status === SubscriberStatus.ENDED || !this.instance)
          throw new Error(`Sharded subscriber ${this.nodeKey} cannot be restarted once ended.`);
        this.updateStatus(SubscriberStatus.STARTING);
        let stopped = new Promise((resolve) => {
          this.finishStart = resolve;
        });
        this.connectPromise = Promise.race([this.instance.connect(), stopped]);
        try {
          await this.connectPromise, this.updateStatus(SubscriberStatus.CONNECTED);
        } catch (err) {
          throw this.updateStatus(SubscriberStatus.ENDED), err;
        } finally {
          this.finishStart = null, this.connectPromise = null;
        }
      }
      stop() {
        this.healthCheck?.stop(), this.updateStatus(SubscriberStatus.STOPPING), this.finishStart && this.finishStart(), this.instance && (this.instance.disconnect(), this.instance.removeAllListeners(), this.messageListeners.clear(), this.instance = null), this.updateStatus(SubscriberStatus.ENDED), debug("stopped %s", this.nodeKey);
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
        if (this.status !== nextStatus) {
          if (!ALLOWED_STATUS_UPDATES[this.status].includes(nextStatus)) {
            debug("Invalid status transition for %s: %s -> %s", this.nodeKey, this.status, nextStatus);
            return;
          }
          this.status = nextStatus;
        }
      }
    };
    exports2.default = ShardedSubscriber;
  }
});

// node_modules/ioredis/built/cluster/ClusterSubscriberGroup.js
var require_ClusterSubscriberGroup = __commonJS({
  "node_modules/ioredis/built/cluster/ClusterSubscriberGroup.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var redis_errors_1 = require_redis_errors(), utils_1 = require_utils2(), util_1 = require_util(), calculateSlot = require_calculateSlot(), ShardedSubscriber_1 = require_ShardedSubscriber(), debug = (0, utils_1.Debug)("cluster:subscriberGroup"), TRANSIENT_REPLY_ERROR = /^(MOVED|ASK|TRYAGAIN|CLUSTERDOWN|LOADING) /, ClusterSubscriberGroup = class _ClusterSubscriberGroup {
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
        this.subscriberGroupEmitter = subscriberGroupEmitter, this.options = options, this.shardedSubscribers = /* @__PURE__ */ new Map(), this.clusterSlots = [], this.subscriberToSlotsIndex = /* @__PURE__ */ new Map(), this.channels = /* @__PURE__ */ new Map(), this.failedAttemptsByNode = /* @__PURE__ */ new Map(), this.unsubscribedSlots = /* @__PURE__ */ new Set(), this.resubscribeAttempts = 0, this.resubscribeRetryTimer = null, this.isResubscribeRetryDue = !1, this.subscribersAwaitingReady = /* @__PURE__ */ new WeakSet(), this.isResetting = !1, this.pendingReset = null, this.handleSubscriberConnectFailed = (error, nodeKey) => {
          let failedAttempts = (this.failedAttemptsByNode.get(nodeKey) || 0) + 1;
          this.failedAttemptsByNode.set(nodeKey, failedAttempts);
          let delay = this.backoffDelay(failedAttempts);
          debug("Failed to connect subscriber for %s. Refreshing slots in %dms", nodeKey, delay), this.subscriberGroupEmitter.emit("subscriberConnectFailed", {
            delay,
            error
          });
        }, this.handleSubscriberConnectSucceeded = (sub) => {
          sub.subscriberStatus === "connected" && this.failedAttemptsByNode.delete(sub.getNodeKey());
        };
      }
      /**
       * Get the responsible subscriber.
       *
       * @param slot
       */
      getResponsibleSubscriber(slot) {
        let nodeKey = this.clusterSlots[slot][0], sub = this.shardedSubscribers.get(nodeKey);
        return sub && sub.subscriberStatus === "idle" && sub.start().then(() => {
          this.handleSubscriberConnectSucceeded(sub);
        }).catch((err) => {
          this.handleSubscriberConnectFailed(err, sub.getNodeKey());
        }), sub;
      }
      /**
       * Adds a channel for which this subscriber group is responsible
       *
       * @param channels
       */
      addChannels(channels) {
        let slot = calculateSlot(channels[0]);
        for (let c of channels)
          if (calculateSlot(c) !== slot)
            return -1;
        let currChannels = this.channels.get(slot);
        return currChannels ? this.channels.set(slot, currChannels.concat(channels)) : this.channels.set(slot, channels), Array.from(this.channels.values()).reduce((sum, array) => sum + array.length, 0);
      }
      /**
       * Removes channels for which the subscriber group is responsible by optionally unsubscribing
       * @param channels
       */
      removeChannels(channels) {
        let slot = calculateSlot(channels[0]);
        for (let c of channels)
          if (calculateSlot(c) !== slot)
            return -1;
        let slotChannels = this.channels.get(slot);
        if (slotChannels) {
          let updatedChannels = slotChannels.filter((c) => !channels.some((channel) => typeof c == "string" && typeof channel == "string" ? c === channel : Buffer.from(c).equals(Buffer.from(channel))));
          this.channels.set(slot, updatedChannels), updatedChannels.length === 0 && this.markSlotResubscribed(slot);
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
        let pending = [];
        for (let [nodeKey, subscriber] of this.shardedSubscribers) {
          if (!this.hasSubscribedChannels(nodeKey))
            continue;
          let redis2 = subscriber.getInstance();
          if (!redis2)
            continue;
          let result = redis2.sunsubscribe();
          redis2.status === "ready" ? pending.push({ nodeKey, result }) : result.catch(() => {
          });
        }
        let settled = await Promise.allSettled(pending.map((p) => p.result)), failed = pending.filter((_, i) => settled[i].status === "rejected");
        if (failed.length > 0)
          throw new Error(`SUNSUBSCRIBE failed on ${failed.map((p) => p.nodeKey).join(", ")}`);
        return this.channels.clear(), this.clearResubscribeRetry(), 0;
      }
      /**
       * Disconnect all subscribers and clear some of the internal state.
       */
      stop() {
        for (let s of this.shardedSubscribers.values())
          s.stop();
        this.pendingReset = null, this.clearResubscribeRetry(), this.shardedSubscribers.clear(), this.subscriberToSlotsIndex.clear();
      }
      /**
       * Start all not yet started subscribers
       */
      start() {
        let startPromises = [];
        for (let s of this.shardedSubscribers.values())
          this.shouldStartSubscriber(s) && (startPromises.push(s.start().then(() => {
            this.handleSubscriberConnectSucceeded(s);
          }).catch((err) => {
            this.handleSubscriberConnectFailed(err, s.getNodeKey());
          })), this.subscriberGroupEmitter.emit("+subscriber"));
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
        this.isResetting = !0;
        try {
          let hasTopologyChanged = this._refreshSlots(clusterSlots), hasFailedSubscribers = this.hasUnhealthySubscribers(), isResubscribeRetryDue = this.isResubscribeRetryDue;
          if (this.isResubscribeRetryDue = !1, !hasTopologyChanged && !hasFailedSubscribers && !isResubscribeRetryDue) {
            debug("No topology change detected or failed subscribers. Skipping reset.");
            return;
          }
          for (let [nodeKey, shardedSubscriber] of this.shardedSubscribers) {
            if (
              // If the subscriber is still responsible for a slot range and is healthy then keep it
              this.subscriberToSlotsIndex.has(nodeKey) && shardedSubscriber.isHealthy()
            ) {
              debug("Skipping deleting subscriber for %s", nodeKey);
              continue;
            }
            debug("Removing subscriber for %s", nodeKey), shardedSubscriber.stop(), this.shardedSubscribers.delete(nodeKey), this.subscriberGroupEmitter.emit("-subscriber");
          }
          let startPromises = [];
          for (let [nodeKey, _] of this.subscriberToSlotsIndex) {
            let existingSubscriber = this.shardedSubscribers.get(nodeKey);
            if (existingSubscriber && existingSubscriber.isHealthy()) {
              debug("Skipping creating new subscriber for %s", nodeKey), !existingSubscriber.isStarted() && this.shouldStartSubscriber(existingSubscriber) && startPromises.push(existingSubscriber.start().then(() => {
                this.handleSubscriberConnectSucceeded(existingSubscriber);
              }).catch((error) => {
                this.handleSubscriberConnectFailed(error, nodeKey);
              }));
              continue;
            }
            existingSubscriber && !existingSubscriber.isHealthy() && (debug("Replacing subscriber for %s", nodeKey), existingSubscriber.stop(), this.shardedSubscribers.delete(nodeKey), this.subscriberGroupEmitter.emit("-subscriber")), debug("Creating new subscriber for %s", nodeKey);
            let redis2 = clusterNodes.find((node) => (0, util_1.getNodeKey)(node.options) === nodeKey);
            if (!redis2) {
              debug("Failed to find node for key %s", nodeKey);
              continue;
            }
            let sub = new ShardedSubscriber_1.default(this.subscriberGroupEmitter, redis2.options, this.options.redisOptions, this.options.shardedSubscriberHealthCheckInterval);
            this.shardedSubscribers.set(nodeKey, sub), this.shouldStartSubscriber(sub) && startPromises.push(sub.start().then(() => {
              this.handleSubscriberConnectSucceeded(sub);
            }).catch((error) => {
              this.handleSubscriberConnectFailed(error, nodeKey);
            })), this.subscriberGroupEmitter.emit("+subscriber");
          }
          await Promise.all(startPromises), this._resubscribe(), this.subscriberGroupEmitter.emit("subscribersReady");
        } finally {
          if (this.isResetting = !1, this.pendingReset) {
            let { slots, nodes } = this.pendingReset;
            this.pendingReset = null, await this.reset(slots, nodes);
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
        if (this._slotsAreEqual(targetSlots) && this.subscriberToSlotsIndex.size > 0)
          return debug("Nothing to refresh because the new cluster map is equal to the previous one."), !1;
        debug("Refreshing the slots of the subscriber group."), this.subscriberToSlotsIndex = /* @__PURE__ */ new Map();
        for (let slot = 0; slot < targetSlots.length; slot++) {
          let node = targetSlots[slot][0];
          this.subscriberToSlotsIndex.has(node) || this.subscriberToSlotsIndex.set(node, []), this.subscriberToSlotsIndex.get(node).push(Number(slot));
        }
        return this.clusterSlots = JSON.parse(JSON.stringify(targetSlots)), !0;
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
        for (let [nodeKey, s] of this.shardedSubscribers) {
          let redis2 = s.getInstance();
          !redis2 || redis2.status === "end" || !this.hasSubscribedChannels(nodeKey) || (redis2.status === "ready" ? this.resubscribeSubscriber(s, nodeKey) : this.subscribersAwaitingReady.has(s) || (this.subscribersAwaitingReady.add(s), redis2.once("ready", () => {
            this.subscribersAwaitingReady.delete(s), this.resubscribeSubscriber(s, nodeKey);
          })));
        }
      }
      /**
       * Sends SSUBSCRIBE for every slot of the subscriber that has channels.
       */
      resubscribeSubscriber(s, nodeKey) {
        let redis2 = s.getInstance();
        if (redis2)
          for (let ss of this.subscriberToSlotsIndex.get(nodeKey) ?? []) {
            let channels = this.channels.get(ss);
            if (!channels?.length)
              continue;
            let isCurrent = () => this.shardedSubscribers.get(nodeKey) === s && this.clusterSlots[ss]?.[0] === nodeKey;
            redis2.ssubscribe(...channels).then(() => {
              isCurrent() && this.markSlotResubscribed(ss);
            }, (err) => {
              isCurrent() && this.handleResubscribeFailed(err, ss, nodeKey);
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
        return this.clusterSlots === void 0 ? !1 : JSON.stringify(this.clusterSlots) === JSON.stringify(other);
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
        let hasFailedSubscribers = Array.from(this.shardedSubscribers.values()).some((sub) => !sub.isHealthy()), hasMissingSubscribers = Array.from(this.subscriberToSlotsIndex.keys()).some((nodeKey) => !this.shardedSubscribers.has(nodeKey));
        return hasFailedSubscribers || hasMissingSubscribers;
      }
      backoffDelay(failedAttempts) {
        let attempts = Math.min(failedAttempts, _ClusterSubscriberGroup.MAX_RETRY_ATTEMPTS), backoff = Math.min(_ClusterSubscriberGroup.BASE_BACKOFF_MS * 2 ** attempts, _ClusterSubscriberGroup.MAX_BACKOFF_MS), jitter = Math.floor((Math.random() - 0.5) * (backoff * 0.5));
        return Math.max(0, backoff + jitter);
      }
      markSlotResubscribed(slot) {
        this.unsubscribedSlots.delete(slot), this.unsubscribedSlots.size === 0 && this.clearResubscribeRetry();
      }
      clearResubscribeRetry() {
        this.unsubscribedSlots.clear(), this.resubscribeAttempts = 0, this.isResubscribeRetryDue = !1, this.resubscribeRetryTimer && (clearTimeout(this.resubscribeRetryTimer), this.resubscribeRetryTimer = null);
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
        if (debug("Failed to ssubscribe on node %s: %s", nodeKey, error), !this.channels.get(slot)?.length || !(error instanceof redis_errors_1.ReplyError))
          return;
        if (!TRANSIENT_REPLY_ERROR.test(error.message)) {
          this.subscriberGroupEmitter.emit("resubscribeError", error);
          return;
        }
        if (this.unsubscribedSlots.add(slot), this.resubscribeRetryTimer)
          return;
        this.resubscribeAttempts += 1;
        let delay = this.backoffDelay(this.resubscribeAttempts);
        debug("Retrying resubscribe by refreshing slots in %dms", delay), this.resubscribeRetryTimer = setTimeout(() => {
          this.resubscribeRetryTimer = null, this.isResubscribeRetryDue = !0, this.subscriberGroupEmitter.emit("resubscribeRetry");
        }, delay);
      }
      shouldStartSubscriber(sub) {
        return sub.isStarted() ? !1 : sub.isLazyConnect() ? this.hasSubscribedChannels(sub.getNodeKey()) : !0;
      }
      /**
       * Whether the subscriber owning `nodeKey` currently holds any active channels.
       */
      hasSubscribedChannels(nodeKey) {
        let subscriberSlots = this.subscriberToSlotsIndex.get(nodeKey);
        return subscriberSlots ? subscriberSlots.some((slot) => {
          let channels = this.channels.get(slot);
          return !!(channels && channels.length > 0);
        }) : !1;
      }
    };
    exports2.default = ClusterSubscriberGroup;
  }
});

// node_modules/ioredis/built/cluster/index.js
var require_cluster = __commonJS({
  "node_modules/ioredis/built/cluster/index.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var commands_1 = require_built(), events_1 = require("events"), redis_errors_1 = require_redis_errors(), standard_as_callback_1 = require_built2(), Command_1 = require_Command(), ClusterAllFailedError_1 = require_ClusterAllFailedError(), Redis_1 = require_Redis(), ScanStream_1 = require_ScanStream(), transaction_1 = require_transaction(), utils_1 = require_utils2(), applyMixin_1 = require_applyMixin(), Commander_1 = require_Commander(), ClusterOptions_1 = require_ClusterOptions(), ClusterSubscriber_1 = require_ClusterSubscriber(), ConnectionPool_1 = require_ConnectionPool(), DelayQueue_1 = require_DelayQueue(), util_1 = require_util(), Deque = require_denque(), ClusterSubscriberGroup_1 = require_ClusterSubscriberGroup(), HimportCoordinator_1 = require_HimportCoordinator(), debug = (0, utils_1.Debug)("cluster"), REJECT_OVERWRITTEN_PROMISES = /* @__PURE__ */ new WeakSet(), Cluster = class _Cluster extends Commander_1.default {
      /**
       * Creates an instance of Cluster.
       */
      //TODO: Add an option that enables or disables sharded PubSub
      // `redisOptions.replyMapping` carries the `ReplyMapping` class type parameter
      // so RESP3 return shapes are inferred from the options literal at construction,
      // mirroring the single-node `Redis` constructor.
      constructor(startupNodes, options = {}) {
        super(), this.slots = [], this._groupsIds = {}, this._groupsBySlot = Array(16384), this.isCluster = !0, this.retryAttempts = 0, this.delayQueue = new DelayQueue_1.default(), this.offlineQueue = new Deque(), this.isRefreshing = !1, this._refreshSlotsCacheCallbacks = [], this._autoPipelines = /* @__PURE__ */ new Map(), this._runningAutoPipelines = /* @__PURE__ */ new Set(), this._readyDelayedCallbacks = [], this.connectionEpoch = 0, events_1.EventEmitter.call(this), this.startupNodes = startupNodes, this.options = (0, utils_1.defaults)({}, options, ClusterOptions_1.DEFAULT_CLUSTER_OPTIONS, this.options), this.options.himportFieldsets = (0, HimportCoordinator_1.cloneHimportFieldsets)(this.options.himportFieldsets);
        let himportCoordinator = this.options.himportFieldsets?.length ? new HimportCoordinator_1.default(this.options.himportFieldsets) : void 0;
        if (himportCoordinator && (0, HimportCoordinator_1.bindHimportCoordinator)(this, himportCoordinator, "cluster"), this.options.shardedSubscribers && this.createShardedSubscriberGroup(), this.options.redisOptions && this.options.redisOptions.keyPrefix && !this.options.keyPrefix && (this.options.keyPrefix = this.options.redisOptions.keyPrefix), typeof this.options.scaleReads != "function" && ["all", "master", "slave"].indexOf(this.options.scaleReads) === -1)
          throw new Error('Invalid option scaleReads "' + this.options.scaleReads + '". Expected "all", "master", "slave" or a custom function');
        if (["all", "master", "slave"].indexOf(this.options.subscriberNodeRole) === -1)
          throw new Error('Invalid option subscriberNodeRole "' + this.options.subscriberNodeRole + '". Expected "all", "master" or "slave"');
        let MIN_HEALTH_CHECK_INTERVAL_MS = 1e3, healthCheckInterval = this.options.shardedSubscriberHealthCheckInterval;
        if (healthCheckInterval !== null && !(typeof healthCheckInterval == "number" && Number.isFinite(healthCheckInterval) && healthCheckInterval >= MIN_HEALTH_CHECK_INTERVAL_MS))
          throw new Error('Invalid option shardedSubscriberHealthCheckInterval "' + healthCheckInterval + `". Expected null or a number of at least ${MIN_HEALTH_CHECK_INTERVAL_MS}`);
        let redisOptions = { ...this.options.redisOptions ?? {} };
        delete redisOptions.himportFieldsets, this.connectionPool = new ConnectionPool_1.default(redisOptions, this.options.clusterNodeRetryStrategy, himportCoordinator ? {
          onCreate: (redis2, readOnly) => {
            (0, HimportCoordinator_1.bindHimportCoordinator)(redis2, himportCoordinator, readOnly ? "replica" : "master");
          },
          onRoleChange: (redis2, key, readOnly) => {
            (0, HimportCoordinator_1.setHimportRole)(redis2, readOnly ? "replica" : "master"), himportCoordinator.invalidate(redis2), readOnly || (0, util_1.waitForRedisReady)(redis2).then(() => {
              for (let definition of himportCoordinator.getDefinitions())
                himportCoordinator.ensurePrepared(redis2, definition)?.catch((error) => {
                  this.emit("node error", error, key);
                });
            }, (error) => {
              this.emit("node error", error, key);
            });
          },
          onRemove: (redis2) => {
            (0, HimportCoordinator_1.unbindHimportCoordinator)(redis2);
          }
        } : void 0), this.connectionPool.on("-node", (redis2, key) => {
          this.emit("-node", redis2);
        }), this.connectionPool.on("+node", (redis2) => {
          this.emit("+node", redis2);
        }), this.connectionPool.on("drain", () => {
          this.status !== "end" && this.setStatus("close");
        }), this.connectionPool.on("nodeError", (error, key) => {
          this.emit("node error", error, key);
        }), this.subscriber = new ClusterSubscriber_1.default(this.connectionPool, this, this.options.subscriberNodeRole), this.options.scripts && Object.entries(this.options.scripts).forEach(([name, definition]) => {
          this.defineCommand(name, definition);
        }), this.options.lazyConnect ? this.setStatus("wait") : this.connect().catch((err) => {
          debug("connecting failed: %s", err);
        });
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
          this.status === "end" && (this.retryAttempts = 0, this.options.shardedSubscribers && (this.subscriberGroupEmitter.removeAllListeners(), this.addSubscriberGroupListeners()));
          let epoch = ++this.connectionEpoch;
          this.setStatus("connecting"), this.resolveStartupNodeHostnames().then((nodes) => {
            if (this.connectionEpoch !== epoch) {
              debug("discard connecting after resolving startup nodes because epoch not match: %d != %d", epoch, this.connectionEpoch), reject(new redis_errors_1.RedisError("Connection is discarded because a new connection is made"));
              return;
            }
            if (this.status !== "connecting") {
              debug("discard connecting after resolving startup nodes because the status changed to %s", this.status), reject(new redis_errors_1.RedisError("Connection is aborted")), this.handleAbortedConnect();
              return;
            }
            this.connectionPool.reset(nodes), this.options.shardedSubscribers && this.shardedSubscribers.reset(this.slots, this.connectionPool.getNodes("all")).catch((err) => {
              debug("Error while starting subscribers: %s", err);
            });
            let readyHandler = () => {
              this.setStatus("ready"), this.retryAttempts = 0, this.executeOfflineCommands(), this.resetNodesRefreshInterval(), resolve();
            }, closeListener, refreshListener = () => {
              this.invokeReadyDelayedCallbacks(void 0), this.removeListener("close", closeListener), this.manuallyClosing = !1, this.setStatus("connect"), this.options.subscriberNodeRole !== "all" && !this.subscriber.isStarted() && this.subscriber.start(), this.options.enableReadyCheck ? this.readyCheck((err, fail) => {
                err || fail ? (debug("Ready check failed (%s). Reconnecting...", err || fail), this.status === "connect" && this.disconnect(!0)) : readyHandler();
              }) : readyHandler();
            };
            closeListener = () => {
              let error = new Error("None of startup nodes is available");
              this.removeListener("refresh", refreshListener), this.invokeReadyDelayedCallbacks(error), reject(error);
            }, this.once("refresh", refreshListener), this.once("close", closeListener), this.once("close", this.handleCloseEvent.bind(this)), this.refreshSlotsCache((err) => {
              err && err.message === ClusterAllFailedError_1.default.defaultMessage && (Redis_1.default.prototype.silentEmit.call(this, "error", err), this.connectionPool.reset([]));
            }), this.options.subscriberNodeRole === "all" && this.subscriber.start(), this.options.shardedSubscribers && this.shardedSubscribers.start().catch((err) => {
              debug("Error while starting subscribers: %s", err);
            });
          }).catch((err) => {
            this.setStatus("close"), this.handleCloseEvent(err), this.invokeReadyDelayedCallbacks(err), reject(err);
          });
        });
      }
      /**
       * Disconnect from every node in the cluster.
       */
      disconnect(reconnect = !1) {
        let status = this.status;
        this.setStatus("disconnecting"), reconnect || (this.manuallyClosing = !0), this.reconnectTimeout && !reconnect && (clearTimeout(this.reconnectTimeout), this.reconnectTimeout = null, debug("Canceled reconnecting attempts")), this.clearNodesRefreshInterval(), this.subscriber.stop(), this.options.shardedSubscribers && this.shardedSubscribers.stop(), status === "wait" || status === "reconnecting" && !reconnect ? (this.setStatus("close"), this.handleCloseEvent()) : this.connectionPool.reset([]);
      }
      /**
       * Quit the cluster gracefully.
       */
      quit(callback) {
        let status = this.status;
        if (this.setStatus("disconnecting"), this.manuallyClosing = !0, this.reconnectTimeout && (clearTimeout(this.reconnectTimeout), this.reconnectTimeout = null), this.clearNodesRefreshInterval(), this.subscriber.stop(), this.options.shardedSubscribers && this.shardedSubscribers.stop(), status === "wait" || status === "reconnecting") {
          let ret = (0, standard_as_callback_1.default)(Promise.resolve("OK"), callback);
          return setImmediate(function() {
            this.setStatus("close"), this.handleCloseEvent();
          }.bind(this)), ret;
        }
        return (0, standard_as_callback_1.default)(Promise.all(this.nodes().map((node) => node.quit().catch((err) => {
          if (err.message === utils_1.CONNECTION_CLOSED_ERROR_MSG)
            return "OK";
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
        let startupNodes = overrideStartupNodes.length > 0 ? overrideStartupNodes : this.startupNodes.slice(0), options = Object.assign({}, this.options, overrideOptions);
        return this.options.redisOptions && overrideOptions?.redisOptions && (options.redisOptions = Object.assign({}, this.options.redisOptions, overrideOptions.redisOptions)), new _Cluster(startupNodes, options);
      }
      /**
       * Get nodes with the specified role
       */
      nodes(role = "all") {
        if (role !== "all" && role !== "master" && role !== "slave")
          throw new Error('Invalid role "' + role + '". Expected "all", "master" or "slave"');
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
        for (let pipeline of this._autoPipelines.values())
          queued += pipeline.length;
        return queued;
      }
      /**
       * Refresh the slot cache
       *
       * @ignore
       */
      refreshSlotsCache(callback) {
        if (callback && this._refreshSlotsCacheCallbacks.push(callback), this.isRefreshing)
          return;
        this.isRefreshing = !0;
        let _this = this, wrapper = (error) => {
          this.isRefreshing = !1;
          for (let callback2 of this._refreshSlotsCacheCallbacks)
            callback2(error);
          this._refreshSlotsCacheCallbacks = [];
        }, nodes = (0, utils_1.shuffle)(this.connectionPool.getNodes()), lastNodeError = null;
        function tryNode(index) {
          if (index === nodes.length) {
            let error = new ClusterAllFailedError_1.default(ClusterAllFailedError_1.default.defaultMessage, lastNodeError);
            return wrapper(error);
          }
          let node = nodes[index], key = `${node.options.host}:${node.options.port}`;
          debug("getting slot cache from %s", key), _this.getInfoFromNode(node, function(err) {
            switch (_this.status) {
              case "close":
              case "end":
                return wrapper(new Error("Cluster is disconnected."));
              case "disconnecting":
                return wrapper(new Error("Cluster is disconnecting."));
            }
            err ? (_this.emit("node error", err, key), lastNodeError = err, tryNode(index + 1)) : (_this.emit("refresh"), wrapper());
          });
        }
        tryNode(0);
      }
      /**
       * @ignore
       */
      sendCommand(command, stream, node) {
        if (this.status === "wait" && this.connect().catch(utils_1.noop), this.status === "end")
          return command.reject(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG)), command.promise;
        if (!stream && !node && this.status === "ready" && (0, HimportCoordinator_1.isHimportControlCommand)(command) && (0, HimportCoordinator_1.interceptHimportControlCommand)(this.connectionPool.getNodes("master"), command))
          return command.promise;
        let to = this.options.scaleReads;
        to !== "master" && (command.isReadOnly || (0, commands_1.exists)(command.name) && (0, commands_1.hasFlag)(command.name, "readonly") || (to = "master")), node && (node.to = node.to || to, to = node.to);
        let targetSlot = node ? node.slot : command.getSlot(), ttl = {}, _this = this, lastRedis = null;
        if (!node && !REJECT_OVERWRITTEN_PROMISES.has(command.promise)) {
          REJECT_OVERWRITTEN_PROMISES.add(command.promise);
          let reject = command.reject;
          command.reject = function(err) {
            let partialTry = tryConnection.bind(null, !0);
            _this.handleError(err, ttl, {
              moved: function(slot, key) {
                debug("command %s is moved to %s", command.name, key), targetSlot = Number(slot);
                let mapped = _this.natMapper(key), mappedKey = (0, util_1.getNodeKey)(mapped);
                _this.slots[slot] ? _this.slots[slot][0] = mappedKey : _this.slots[slot] = [mappedKey], _this._groupsBySlot[slot] = _this._groupsIds[_this.slots[slot].join(";")], lastRedis && (0, util_1.getNodeKey)(lastRedis.options) === mappedKey && _this.connectionPool.getInstanceByKey(mappedKey) === lastRedis ? (debug("MOVED redirect points back at %s; recreating its connection", mappedKey), _this.connectionPool.recreate(mapped)) : _this.connectionPool.findOrCreate(mapped), tryConnection(), debug("refreshing slot caches... (triggered by MOVED error)"), _this.refreshSlotsCache();
              },
              ask: function(slot, key) {
                debug("command %s is required to ask %s:%s", command.name, key);
                let mapped = _this.natMapper(key);
                _this.connectionPool.findOrCreate(mapped), tryConnection(!1, `${mapped.host}:${mapped.port}`);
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
          let redirection = command.redirection;
          if (redirection)
            return command.redirection = void 0, lastRedis = redirection.from, command.reject(redirection.error), command.promise;
        }
        tryConnection();
        function tryConnection(random, asking) {
          if (_this.status === "end") {
            command.reject(new redis_errors_1.AbortError("Cluster is ended."));
            return;
          }
          let redis2;
          if (_this.status === "ready" || command.name === "cluster") {
            if (node && node.redis)
              redis2 = node.redis;
            else if (Command_1.default.checkFlag("ENTER_SUBSCRIBER_MODE", command.name) || Command_1.default.checkFlag("EXIT_SUBSCRIBER_MODE", command.name)) {
              if (_this.options.shardedSubscribers && (command.name == "ssubscribe" || command.name == "sunsubscribe")) {
                if (command.name == "sunsubscribe" && command.getKeys().length === 0) {
                  _this.shardedSubscribers.sunsubscribeAll().then((count) => command.resolve(count)).catch((err) => command.reject(err));
                  return;
                }
                let sub = _this.shardedSubscribers.getResponsibleSubscriber(targetSlot);
                if (!sub) {
                  command.reject(new redis_errors_1.AbortError(`No sharded subscriber for slot: ${targetSlot}`));
                  return;
                }
                let status = -1;
                command.name == "ssubscribe" && (status = _this.shardedSubscribers.addChannels(command.getKeys())), command.name == "sunsubscribe" && (status = _this.shardedSubscribers.removeChannels(command.getKeys())), status !== -1 ? redis2 = sub.getInstance() : command.reject(new redis_errors_1.AbortError("Possible CROSSSLOT error: All channels must hash to the same slot"));
              } else if (redis2 = _this.subscriber.getInstance(), !redis2 && _this.options.subscriberNodeRole !== "all") {
                command.reject(new redis_errors_1.AbortError(`No node matching subscriberNodeRole "${_this.options.subscriberNodeRole}" is available for the cluster subscriber`));
                return;
              }
              if (!redis2) {
                command.reject(new redis_errors_1.AbortError("No subscriber for the cluster"));
                return;
              }
            } else {
              if (!random) {
                if (typeof targetSlot == "number" && _this.slots[targetSlot]) {
                  let nodeKeys = _this.slots[targetSlot];
                  if (typeof to == "function") {
                    let nodes = nodeKeys.map(function(key) {
                      return _this.connectionPool.getInstanceByKey(key);
                    });
                    redis2 = to(nodes, command), Array.isArray(redis2) && (redis2 = (0, utils_1.sample)(redis2)), redis2 || (redis2 = nodes[0]);
                  } else {
                    let key;
                    to === "all" ? key = (0, utils_1.sample)(nodeKeys) : to === "slave" && nodeKeys.length > 1 ? key = (0, utils_1.sample)(nodeKeys, 1) : key = nodeKeys[0], redis2 = _this.connectionPool.getInstanceByKey(key);
                  }
                }
                asking && (redis2 = _this.connectionPool.getInstanceByKey(asking));
              }
              if (!redis2 && typeof to != "function" && (redis2 = _this.connectionPool.getSampleInstance(to)), !redis2 && to === "master" && _this.status === "ready") {
                (!(_this.options.retryDelayOnFailover > 0) || !(_this.options.maxRedirections > 0)) && _this.refreshSlotsCache(), command.reject(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG));
                return;
              }
              if (redis2 || (redis2 = _this.connectionPool.getSampleInstance("all")), redis2 && !stream && !_this.options.enableOfflineQueue && redis2.status !== "ready" && redis2.status !== "wait") {
                command.reject(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG));
                return;
              }
            }
            node && !node.redis && (node.redis = redis2);
          }
          if (!redis2 && _this.options.enableOfflineQueue) {
            let commandTimeout = _this.options.redisOptions?.commandTimeout;
            _this.options.commandTimeoutIncludesOfflineQueue && !stream && typeof commandTimeout == "number" && !Command_1.default.checkFlag("ENTER_SUBSCRIBER_MODE", command.name) && !Command_1.default.checkFlag("EXIT_SUBSCRIBER_MODE", command.name) && command.setTimeout(commandTimeout), _this.offlineQueue.push({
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
          if (lastRedis = redis2, asking) {
            let himportBinding = (0, HimportCoordinator_1.getHimportBinding)(redis2);
            if (!stream && himportBinding?.role === "master" ? himportBinding.coordinator.classify(command) : void 0) {
              (0, util_1.waitForRedisReady)(redis2).then(() => command.isSettled ? void 0 : himportBinding.coordinator.prepareCommand(redis2, command) ?? Promise.resolve()).then(() => {
                command.isSettled || (himportBinding.coordinator.allowNextSend(redis2, command), redis2.asking(), redis2.sendCommand(command, stream));
              }, (error) => {
                command.isSettled || command.reject(error);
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
        if (typeof ttl.value > "u" ? ttl.value = this.options.maxRedirections : ttl.value -= 1, ttl.value <= 0) {
          handlers.maxRedirections(new Error("Too many Cluster redirections. Last error: " + error));
          return;
        }
        let errv = error.message.split(" ");
        if (errv[0] === "MOVED") {
          let slot = Number(errv[1]);
          if (!Number.isInteger(slot) || slot < 0 || slot >= 16384) {
            handlers.defaults();
            return;
          }
          let timeout = this.options.retryDelayOnMoved;
          timeout && typeof timeout == "number" ? this.delayQueue.push("moved", handlers.moved.bind(null, slot, errv[2]), { timeout }) : handlers.moved(slot, errv[2]);
        } else errv[0] === "ASK" ? handlers.ask(errv[1], errv[2]) : errv[0] === "TRYAGAIN" ? this.delayQueue.push("tryagain", handlers.tryagain, {
          timeout: this.options.retryDelayOnTryAgain
        }) : errv[0] === "CLUSTERDOWN" && this.options.retryDelayOnClusterDown > 0 ? this.delayQueue.push("clusterdown", handlers.connectionClosed, {
          timeout: this.options.retryDelayOnClusterDown,
          callback: this.refreshSlotsCache.bind(this)
        }) : error.message === utils_1.CONNECTION_CLOSED_ERROR_MSG && this.options.retryDelayOnFailover > 0 && this.status === "ready" ? this.delayQueue.push("failover", handlers.connectionClosed, {
          timeout: this.options.retryDelayOnFailover,
          callback: this.refreshSlotsCache.bind(this)
        }) : handlers.defaults();
      }
      resetOfflineQueue() {
        this.offlineQueue = new Deque();
      }
      clearNodesRefreshInterval() {
        this.slotsTimer && (clearTimeout(this.slotsTimer), this.slotsTimer = null);
      }
      resetNodesRefreshInterval() {
        if (this.slotsTimer || !this.options.slotsRefreshInterval)
          return;
        let nextRound = () => {
          let timer = setTimeout(() => {
            debug('refreshing slot caches... (triggered by "slotsRefreshInterval" option)'), this.refreshSlotsCache(() => {
              this.slotsTimer === timer && nextRound();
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
        debug("status: %s -> %s", this.status || "[empty]", status), this.status = status, process.nextTick(() => {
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
        this.status === "disconnecting" && !this.connectionPool.getNodes().length && this.setStatus("close"), this.status === "close" && (this.invokeReadyDelayedCallbacks(new Error("None of startup nodes is available")), this.handleCloseEvent());
      }
      /**
       * Called when closed to check whether a reconnection should be made
       */
      handleCloseEvent(reason) {
        reason && debug("closed because %s", reason);
        let retryDelay;
        !this.manuallyClosing && typeof this.options.clusterRetryStrategy == "function" && (retryDelay = this.options.clusterRetryStrategy.call(this, ++this.retryAttempts, reason)), typeof retryDelay == "number" ? (this.setStatus("reconnecting", retryDelay), this.reconnectTimeout = setTimeout(() => {
          this.reconnectTimeout = null, debug("Cluster is disconnected. Retrying after %dms", retryDelay), this.connect().catch(function(err) {
            debug("Got error %s when reconnecting. Ignoring...", err);
          });
        }, retryDelay)) : (this.options.shardedSubscribers && this.subscriberGroupEmitter?.removeAllListeners(), this.setStatus("end"), this.flushQueue(new Error("None of startup nodes is available")));
      }
      /**
       * Flush offline queue with error.
       */
      flushQueue(error) {
        let item;
        for (; item = this.offlineQueue.shift(); )
          item.command.reject(error);
      }
      executeOfflineCommands() {
        if (this.offlineQueue.length) {
          debug("send %d commands in offline queue", this.offlineQueue.length);
          let offlineQueue = this.offlineQueue;
          this.resetOfflineQueue();
          let item;
          for (; item = offlineQueue.shift(); )
            this.options.commandTimeoutIncludesOfflineQueue && typeof this.options.redisOptions?.commandTimeout == "number" && !item.stream && item.command.isSettled || this.sendCommand(item.command, item.stream, item.node);
        }
      }
      natMapper(nodeKey) {
        let key = typeof nodeKey == "string" ? nodeKey : `${nodeKey.host}:${nodeKey.port}`, mapped = null;
        return this.options.natMap && typeof this.options.natMap == "function" ? mapped = this.options.natMap(key) : this.options.natMap && typeof this.options.natMap == "object" && (mapped = this.options.natMap[key]), mapped ? (debug("NAT mapping %s -> %O", key, mapped), Object.assign({}, mapped)) : typeof nodeKey == "string" ? (0, util_1.nodeKeyToRedisOptions)(nodeKey) : nodeKey;
      }
      getInfoFromNode(redis2, callback) {
        if (!redis2)
          return callback(new Error("Node is disconnected"));
        let duplicatedConnection = redis2.duplicate({
          enableOfflineQueue: !0,
          enableReadyCheck: !1,
          retryStrategy: null,
          maintNotifications: "disabled",
          protocol: 2,
          replyMapping: "legacy",
          stringNumbers: !1,
          connectionName: (0, util_1.getConnectionName)("refresher", this.options.redisOptions && this.options.redisOptions.connectionName)
        });
        duplicatedConnection.on("error", utils_1.noop), duplicatedConnection.cluster("SLOTS", (0, utils_1.timeout)((err, result) => {
          if (duplicatedConnection.disconnect(), err)
            return debug("error encountered running CLUSTER.SLOTS: %s", err), callback(err);
          if (this.status === "disconnecting" || this.status === "close" || this.status === "end") {
            debug("ignore CLUSTER.SLOTS results (count: %d) since cluster status is %s", result.length, this.status), callback();
            return;
          }
          let nodes = [];
          debug("cluster slots result count: %d", result.length);
          for (let i = 0; i < result.length; ++i) {
            let items = result[i], slotRangeStart = items[0], slotRangeEnd = items[1], keys = [];
            for (let j2 = 2; j2 < items.length; j2++) {
              if (!items[j2][0])
                continue;
              let node = this.natMapper({
                host: items[j2][0],
                port: items[j2][1]
              });
              node.readOnly = j2 !== 2, nodes.push(node), keys.push(node.host + ":" + node.port);
            }
            debug("cluster slots result [%d]: slots %d~%d served by %s", i, slotRangeStart, slotRangeEnd, keys);
            for (let slot = slotRangeStart; slot <= slotRangeEnd; slot++)
              this.slots[slot] = keys;
          }
          this._groupsIds = /* @__PURE__ */ Object.create(null);
          let j = 0;
          for (let i = 0; i < 16384; i++) {
            let target = (this.slots[i] || []).join(";");
            if (!target.length) {
              this._groupsBySlot[i] = void 0;
              continue;
            }
            this._groupsIds[target] || (this._groupsIds[target] = ++j), this._groupsBySlot[i] = this._groupsIds[target];
          }
          this.connectionPool.reset(nodes), this.subscriber.selectSubscriberIfNeeded(), this.options.shardedSubscribers && this.shardedSubscribers.reset(this.slots, this.connectionPool.getNodes("all")).catch((err2) => {
            debug("Error while starting subscribers: %s", err2);
          }), callback();
        }, this.options.slotsRefreshTimeout));
      }
      invokeReadyDelayedCallbacks(err) {
        for (let c of this._readyDelayedCallbacks)
          process.nextTick(c, err);
        this._readyDelayedCallbacks = [];
      }
      /**
       * Check whether Cluster is able to process commands
       */
      readyCheck(callback) {
        this.cluster("INFO", (err, res) => {
          if (err)
            return callback(err);
          if (typeof res != "string")
            return callback();
          let state, lines = res.split(`\r
`);
          for (let i = 0; i < lines.length; ++i) {
            let parts = lines[i].split(":");
            if (parts[0] === "cluster_state") {
              state = parts[1];
              break;
            }
          }
          state === "fail" ? (debug("cluster state not ok (%s)", state), callback(null, state)) : callback();
        });
      }
      resolveSrv(hostname) {
        return new Promise((resolve, reject) => {
          this.options.resolveSrv(hostname, (err, records) => {
            if (err)
              return reject(err);
            let self = this, groupedRecords = (0, util_1.groupSrvRecords)(records), sortedKeys = Object.keys(groupedRecords).sort((a, b) => parseInt(a) - parseInt(b));
            function tryFirstOne(err2) {
              if (!sortedKeys.length)
                return reject(err2);
              let key = sortedKeys[0], group = groupedRecords[key], record = (0, util_1.weightSrvRecords)(group);
              group.records.length || sortedKeys.shift(), self.dnsLookup(record.name).then((host) => resolve({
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
            err ? (debug("failed to resolve hostname %s to IP: %s", hostname, err.message), reject(err)) : (debug("resolved hostname %s to IP %s", hostname, address), resolve(address));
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
        if (!Array.isArray(this.startupNodes) || this.startupNodes.length === 0)
          throw new Error("`startupNodes` should contain at least one node.");
        let startupNodes = (0, util_1.normalizeNodeOptions)(this.startupNodes), hostnames = (0, util_1.getUniqueHostnamesFromOptions)(startupNodes);
        if (hostnames.length === 0)
          return startupNodes;
        let configs = await Promise.all(hostnames.map((this.options.useSRVRecords ? this.resolveSrv : this.dnsLookup).bind(this))), hostnameToConfig = (0, utils_1.zipMap)(hostnames, configs);
        return startupNodes.map((node) => {
          let config = hostnameToConfig.get(node.host);
          return config ? this.options.useSRVRecords ? Object.assign({}, node, config) : Object.assign({}, node, { host: config }) : node;
        });
      }
      createScanStream(command, { key, options = {} }) {
        return new ScanStream_1.default({
          objectMode: !0,
          key,
          redis: this,
          command,
          ...options
        });
      }
      createShardedSubscriberGroup() {
        this.subscriberGroupEmitter = new events_1.EventEmitter(), this.shardedSubscribers = new ClusterSubscriberGroup_1.default(this.subscriberGroupEmitter, this.options), this.addSubscriberGroupListeners();
      }
      addSubscriberGroupListeners() {
        let refreshSlotsCacheCallback = (err) => {
          err instanceof ClusterAllFailedError_1.default && this.disconnect(!0);
        };
        this.subscriberGroupEmitter.on("-node", (redis2, nodeKey) => {
          this.emit("-node", redis2, nodeKey);
        }), this.subscriberGroupEmitter.on("subscriberLost", () => {
          this.refreshSlotsCache(refreshSlotsCacheCallback);
        });
        let connectFailedRetry = null;
        this.subscriberGroupEmitter.on("subscriberConnectFailed", ({ delay, error }) => {
          Redis_1.default.prototype.silentEmit.call(this, "error", error), !connectFailedRetry && (connectFailedRetry = setTimeout(() => {
            connectFailedRetry = null, this.refreshSlotsCache(refreshSlotsCacheCallback);
          }, delay));
        }), this.subscriberGroupEmitter.on("resubscribeRetry", () => {
          this.refreshSlotsCache(refreshSlotsCacheCallback);
        }), this.subscriberGroupEmitter.on("resubscribeError", (error) => {
          Redis_1.default.prototype.silentEmit.call(this, "error", error);
        }), this.subscriberGroupEmitter.on("moved", () => {
          this.refreshSlotsCache(refreshSlotsCacheCallback);
        }), this.subscriberGroupEmitter.on("-subscriber", () => {
          this.emit("-subscriber");
        }), this.subscriberGroupEmitter.on("+subscriber", () => {
          this.emit("+subscriber");
        }), this.subscriberGroupEmitter.on("nodeError", (error, nodeKey) => {
          this.emit("nodeError", error, nodeKey);
        }), this.subscriberGroupEmitter.on("subscribersReady", () => {
          this.emit("subscribersReady");
        });
        for (let event of ["smessage", "smessageBuffer"])
          this.subscriberGroupEmitter.on(event, (arg1, arg2, arg3) => {
            this.emit(event, arg1, arg2, arg3);
          });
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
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
      return set === "unsubscribe" ? "subscribe" : set === "punsubscribe" ? "psubscribe" : set === "sunsubscribe" ? "ssubscribe" : set;
    }
  }
});

// node_modules/ioredis/built/resp/verbatim-string.js
var require_verbatim_string = __commonJS({
  "node_modules/ioredis/built/resp/verbatim-string.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.VerbatimString = void 0;
    var VerbatimString = class extends String {
      constructor(format, value) {
        super(value), this.format = format;
      }
    };
    exports2.VerbatimString = VerbatimString;
    Object.create(String.prototype).ioredisVerbatimString = !0;
  }
});

// node_modules/ioredis/built/resp/errors.js
var require_errors = __commonJS({
  "node_modules/ioredis/built/resp/errors.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.BlobError = exports2.SimpleError = void 0;
    var redis_errors_1 = require_redis_errors(), SimpleError = class extends redis_errors_1.ReplyError {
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.Decoder = exports2.PUSH_TYPE_MAPPING = exports2.RESP_TYPES = void 0;
    var verbatim_string_1 = require_verbatim_string(), errors_1 = require_errors();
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
      0: 48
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
        this.onReply = config.onReply, this.onErrorReply = config.onErrorReply, this.onPush = config.onPush, this.getTypeMapping = config.getTypeMapping, this.#pushTypeMapping = {
          ...config.getTypeMapping(),
          ...exports2.PUSH_TYPE_MAPPING
        };
      }
      reset() {
        this.#cursor = 0, this.#next = void 0;
      }
      write(chunk) {
        if (this.#cursor >= chunk.length) {
          this.#cursor -= chunk.length;
          return;
        }
        if (this.#next && (this.#next(chunk) || this.#cursor >= chunk.length)) {
          this.#cursor -= chunk.length;
          return;
        }
        do {
          let type = chunk[this.#cursor];
          if (++this.#cursor === chunk.length) {
            this.#next = this.#continueDecodeTypeValue.bind(this, type);
            break;
          }
          if (this.#decodeTypeValue(type, chunk))
            break;
        } while (this.#cursor < chunk.length);
        this.#cursor -= chunk.length;
      }
      #continueDecodeTypeValue(type, chunk) {
        return this.#next = void 0, this.#decodeTypeValue(type, chunk);
      }
      #decodeTypeValue(type, chunk) {
        switch (type) {
          case exports2.RESP_TYPES.NULL:
            return this.onReply(this.#decodeNull()), !1;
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
        return typeof value == "function" ? (this.#next = this.#continueDecodeValue.bind(this, cb, value), !0) : (cb(value), !1);
      }
      #continueDecodeValue(cb, next, chunk) {
        return this.#next = void 0, this.#handleDecodedValue(cb, next(chunk));
      }
      #decodeNull() {
        return this.#cursor += 2, null;
      }
      #decodeBoolean(type, chunk) {
        let boolean = chunk[this.#cursor] === ASCII.t;
        return this.#cursor += 3, type === Number ? boolean ? 1 : 0 : boolean;
      }
      #decodeNumber(type, chunk) {
        if (type === String)
          return this.#decodeSimpleString(String, chunk);
        switch (chunk[this.#cursor]) {
          case ASCII["+"]:
            return this.#maybeDecodeNumberValue(!1, chunk);
          case ASCII["-"]:
            return this.#maybeDecodeNumberValue(!0, chunk);
          default:
            return this.#decodeNumberValue(!1, this.#decodeUnsingedNumber.bind(this, 0), chunk);
        }
      }
      #maybeDecodeNumberValue(isNegative, chunk) {
        let cb = this.#decodeUnsingedNumber.bind(this, 0);
        return ++this.#cursor === chunk.length ? this.#decodeNumberValue.bind(this, isNegative, cb) : this.#decodeNumberValue(isNegative, cb, chunk);
      }
      #decodeNumberValue(isNegative, numberCb, chunk) {
        let number = numberCb(chunk);
        return typeof number == "function" ? this.#decodeNumberValue.bind(this, isNegative, number) : isNegative ? -number : number;
      }
      #decodeUnsingedNumber(number, chunk) {
        let cursor = this.#cursor;
        do {
          let byte = chunk[cursor];
          if (byte === ASCII["\r"])
            return this.#cursor = cursor + 2, number;
          number = number * 10 + (byte - ASCII[0]);
        } while (++cursor < chunk.length);
        return this.#cursor = cursor, this.#decodeUnsingedNumber.bind(this, number);
      }
      #decodeBigNumber(type, chunk) {
        if (type === String)
          return this.#decodeSimpleString(String, chunk);
        switch (chunk[this.#cursor]) {
          case ASCII["+"]:
            return this.#maybeDecodeBigNumberValue(!1, chunk);
          case ASCII["-"]:
            return this.#maybeDecodeBigNumberValue(!0, chunk);
          default:
            return this.#decodeBigNumberValue(!1, this.#decodeUnsingedBigNumber.bind(this, 0n), chunk);
        }
      }
      #maybeDecodeBigNumberValue(isNegative, chunk) {
        let cb = this.#decodeUnsingedBigNumber.bind(this, 0n);
        return ++this.#cursor === chunk.length ? this.#decodeBigNumberValue.bind(this, isNegative, cb) : this.#decodeBigNumberValue(isNegative, cb, chunk);
      }
      #decodeBigNumberValue(isNegative, bigNumberCb, chunk) {
        let bigNumber = bigNumberCb(chunk);
        return typeof bigNumber == "function" ? this.#decodeBigNumberValue.bind(this, isNegative, bigNumber) : isNegative ? -bigNumber : bigNumber;
      }
      #decodeUnsingedBigNumber(bigNumber, chunk) {
        let cursor = this.#cursor;
        do {
          let byte = chunk[cursor];
          if (byte === ASCII["\r"])
            return this.#cursor = cursor + 2, bigNumber;
          bigNumber = bigNumber * 10n + BigInt(byte - ASCII[0]);
        } while (++cursor < chunk.length);
        return this.#cursor = cursor, this.#decodeUnsingedBigNumber.bind(this, bigNumber);
      }
      #decodeDouble(type, chunk) {
        if (type === String || type === Buffer)
          return this.#decodeSimpleString(type, chunk);
        let value = this.#decodeSimpleString(String, chunk);
        return typeof value == "function" ? this.#continueDecodeDouble.bind(this, value) : _a.#parseDouble(value);
      }
      #continueDecodeDouble(cb, chunk) {
        let value = cb(chunk);
        return typeof value == "function" ? this.#continueDecodeDouble.bind(this, value) : _a.#parseDouble(value);
      }
      static #parseDouble(value) {
        switch (value) {
          case "inf":
          case "+inf":
            return 1 / 0;
          case "-inf":
            return -1 / 0;
          case "nan":
            return NaN;
          default:
            return Number(value);
        }
      }
      #findCRLF(chunk, cursor) {
        for (; chunk[cursor] !== ASCII["\r"]; )
          if (++cursor === chunk.length)
            return this.#cursor = chunk.length, -1;
        return this.#cursor = cursor + 2, cursor;
      }
      #decodeSimpleString(type, chunk) {
        let start = this.#cursor, crlfIndex = this.#findCRLF(chunk, start);
        if (crlfIndex === -1)
          return this.#continueDecodeSimpleString.bind(this, [chunk.subarray(start)], type);
        let slice = chunk.subarray(start, crlfIndex);
        return type === Buffer ? slice : slice.toString();
      }
      #continueDecodeSimpleString(chunks, type, chunk) {
        let start = this.#cursor, crlfIndex = this.#findCRLF(chunk, start);
        if (crlfIndex === -1)
          return chunks.push(chunk.subarray(start)), this.#continueDecodeSimpleString.bind(this, chunks, type);
        chunks.push(chunk.subarray(start, crlfIndex));
        let buffer = Buffer.concat(chunks);
        return type === Buffer ? buffer : buffer.toString();
      }
      #decodeBlobString(type, chunk) {
        if (chunk[this.#cursor] === ASCII["-"])
          return this.#cursor += 4, null;
        let length = this.#decodeUnsingedNumber(0, chunk);
        return typeof length == "function" ? this.#continueDecodeBlobStringLength.bind(this, length, type) : this.#cursor >= chunk.length ? this.#decodeBlobStringWithLength.bind(this, length, type) : this.#decodeBlobStringWithLength(length, type, chunk);
      }
      #continueDecodeBlobStringLength(lengthCb, type, chunk) {
        let length = lengthCb(chunk);
        return typeof length == "function" ? this.#continueDecodeBlobStringLength.bind(this, length, type) : this.#cursor >= chunk.length ? this.#decodeBlobStringWithLength.bind(this, length, type) : this.#decodeBlobStringWithLength(length, type, chunk);
      }
      #decodeStringWithLength(length, skip, type, chunk) {
        let end = this.#cursor + length;
        if (end >= chunk.length) {
          let slice2 = chunk.subarray(this.#cursor);
          return this.#cursor = chunk.length, this.#continueDecodeStringWithLength.bind(this, length - slice2.length, [slice2], skip, type);
        }
        let slice = chunk.subarray(this.#cursor, end), value = type === Buffer ? slice : slice.toString();
        return skip === 2 && end + 1 < chunk.length && chunk[end] === ASCII["\r"] && chunk[end + 1] === ASCII[`
`] ? (this.#cursor = end + 2, value) : this.#decodeStringEnd(value, end, skip, chunk);
      }
      #continueDecodeStringWithLength(length, chunks, skip, type, chunk) {
        let end = this.#cursor + length;
        if (end >= chunk.length) {
          let slice = chunk.subarray(this.#cursor);
          return chunks.push(slice), this.#cursor = chunk.length, this.#continueDecodeStringWithLength.bind(this, length - slice.length, chunks, skip, type);
        }
        chunks.push(chunk.subarray(this.#cursor, end));
        let buffer = Buffer.concat(chunks);
        return this.#decodeStringEnd(type === Buffer ? buffer : buffer.toString(), end, skip, chunk);
      }
      // A length-prefixed string must be followed by \r\n. Skipping those bytes
      // blindly would hand junk to the next pending command when the server sends
      // a malformed or truncated reply, so check them (across chunks if needed).
      #decodeStringEnd(value, end, skip, chunk) {
        return skip !== 2 ? (this.#cursor = end + skip, value) : end + 1 < chunk.length && chunk[end] === ASCII["\r"] && chunk[end + 1] === ASCII[`
`] ? (this.#cursor = end + 2, value) : (this.#cursor = end, this.#decodeCRLF(value, 0, chunk));
      }
      #decodeCRLF(value, matched, chunk) {
        for (; matched < 2; matched++) {
          if (this.#cursor >= chunk.length)
            return this.#decodeCRLF.bind(this, value, matched);
          let byte = chunk[this.#cursor];
          if (byte !== (matched === 0 ? ASCII["\r"] : ASCII[`
`]))
            throw new Error(`Expected CRLF after length-prefixed string, got byte ${byte} "${String.fromCharCode(byte)}"`);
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
        let length = lengthCb(chunk);
        return typeof length == "function" ? this.#continueDecodeVerbatimStringLength.bind(this, length, type) : this.#decodeVerbatimStringWithLength(length, type, chunk);
      }
      #decodeVerbatimStringWithLength(length, type, chunk) {
        let stringLength = length - 4;
        return type === verbatim_string_1.VerbatimString ? this.#decodeVerbatimStringFormat(stringLength, chunk) : (this.#cursor += 4, this.#cursor >= chunk.length ? this.#decodeBlobStringWithLength.bind(this, stringLength, type) : this.#decodeBlobStringWithLength(stringLength, type, chunk));
      }
      #decodeVerbatimStringFormat(stringLength, chunk) {
        let formatCb = this.#decodeStringWithLength.bind(this, 3, 1, String);
        return this.#cursor >= chunk.length ? this.#continueDecodeVerbatimStringFormat.bind(this, stringLength, formatCb) : this.#continueDecodeVerbatimStringFormat(stringLength, formatCb, chunk);
      }
      #continueDecodeVerbatimStringFormat(stringLength, formatCb, chunk) {
        let format = formatCb(chunk);
        return typeof format == "function" ? this.#continueDecodeVerbatimStringFormat.bind(this, stringLength, format) : this.#decodeVerbatimStringWithFormat(stringLength, format, chunk);
      }
      #decodeVerbatimStringWithFormat(stringLength, format, chunk) {
        return this.#continueDecodeVerbatimStringWithFormat(format, this.#decodeBlobStringWithLength.bind(this, stringLength, String), chunk);
      }
      #continueDecodeVerbatimStringWithFormat(format, stringCb, chunk) {
        let string = stringCb(chunk);
        return typeof string == "function" ? this.#continueDecodeVerbatimStringWithFormat.bind(this, format, string) : new verbatim_string_1.VerbatimString(format, string);
      }
      #decodeSimpleError(chunk) {
        let string = this.#decodeSimpleString(String, chunk);
        return typeof string == "function" ? this.#continueDecodeSimpleError.bind(this, string) : new errors_1.SimpleError(string);
      }
      #continueDecodeSimpleError(stringCb, chunk) {
        let string = stringCb(chunk);
        return typeof string == "function" ? this.#continueDecodeSimpleError.bind(this, string) : new errors_1.SimpleError(string);
      }
      #decodeBlobError(chunk) {
        let string = this.#decodeBlobString(String, chunk);
        return typeof string == "function" ? this.#continueDecodeBlobError.bind(this, string) : new errors_1.BlobError(string);
      }
      #continueDecodeBlobError(stringCb, chunk) {
        let string = stringCb(chunk);
        return typeof string == "function" ? this.#continueDecodeBlobError.bind(this, string) : new errors_1.BlobError(string);
      }
      #decodeNestedType(typeMapping, chunk) {
        let type = chunk[this.#cursor];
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
        return typeof attribute == "function" ? this.#continueDecodeAttribute.bind(this, attribute, decodeNext) : this.#cursor >= chunk.length ? decodeNext : decodeNext(chunk);
      }
      #continueDecodeAttribute(attributeCb, decodeNext, chunk) {
        return this.#decodeAttribute(attributeCb(chunk), decodeNext, chunk);
      }
      #decodeArray(typeMapping, chunk) {
        return chunk[this.#cursor] === ASCII["-"] ? (this.#cursor += 4, null) : this.#decodeArrayWithLength(this.#decodeUnsingedNumber(0, chunk), typeMapping, chunk);
      }
      #decodeArrayWithLength(length, typeMapping, chunk) {
        return typeof length == "function" ? this.#continueDecodeArrayLength.bind(this, length, typeMapping) : this.#decodeArrayItems(new Array(length), 0, typeMapping, chunk);
      }
      #continueDecodeArrayLength(lengthCb, typeMapping, chunk) {
        return this.#decodeArrayWithLength(lengthCb(chunk), typeMapping, chunk);
      }
      #decodeArrayItems(array, filled, typeMapping, chunk) {
        for (let i = filled; i < array.length; i++) {
          if (this.#cursor >= chunk.length)
            return this.#decodeArrayItems.bind(this, array, i, typeMapping);
          let item = this.#decodeNestedType(typeMapping, chunk);
          if (typeof item == "function")
            return this.#continueDecodeArrayItems.bind(this, array, i, item, typeMapping);
          array[i] = item;
        }
        return array;
      }
      #continueDecodeArrayItems(array, filled, itemCb, typeMapping, chunk) {
        let item = itemCb(chunk);
        return typeof item == "function" ? this.#continueDecodeArrayItems.bind(this, array, filled, item, typeMapping) : (array[filled++] = item, this.#decodeArrayItems(array, filled, typeMapping, chunk));
      }
      #decodeSet(typeMapping, chunk) {
        let length = this.#decodeUnsingedNumber(0, chunk);
        return typeof length == "function" ? this.#continueDecodeSetLength.bind(this, length, typeMapping) : this.#decodeSetItems(length, typeMapping, chunk);
      }
      #continueDecodeSetLength(lengthCb, typeMapping, chunk) {
        let length = lengthCb(chunk);
        return typeof length == "function" ? this.#continueDecodeSetLength.bind(this, length, typeMapping) : this.#decodeSetItems(length, typeMapping, chunk);
      }
      #decodeSetItems(length, typeMapping, chunk) {
        return typeMapping[exports2.RESP_TYPES.SET] === Set ? this.#decodeSetAsSet(/* @__PURE__ */ new Set(), length, typeMapping, chunk) : this.#decodeArrayItems(new Array(length), 0, typeMapping, chunk);
      }
      #decodeSetAsSet(set, remaining, typeMapping, chunk) {
        for (; remaining > 0; ) {
          if (this.#cursor >= chunk.length)
            return this.#decodeSetAsSet.bind(this, set, remaining, typeMapping);
          let item = this.#decodeNestedType(typeMapping, chunk);
          if (typeof item == "function")
            return this.#continueDecodeSetAsSet.bind(this, set, remaining, item, typeMapping);
          set.add(item), --remaining;
        }
        return set;
      }
      #continueDecodeSetAsSet(set, remaining, itemCb, typeMapping, chunk) {
        let item = itemCb(chunk);
        return typeof item == "function" ? this.#continueDecodeSetAsSet.bind(this, set, remaining, item, typeMapping) : (set.add(item), this.#decodeSetAsSet(set, remaining - 1, typeMapping, chunk));
      }
      #decodeMap(typeMapping, chunk) {
        let length = this.#decodeUnsingedNumber(0, chunk);
        return typeof length == "function" ? this.#continueDecodeMapLength.bind(this, length, typeMapping) : this.#decodeMapItems(length, typeMapping, chunk);
      }
      #continueDecodeMapLength(lengthCb, typeMapping, chunk) {
        let length = lengthCb(chunk);
        return typeof length == "function" ? this.#continueDecodeMapLength.bind(this, length, typeMapping) : this.#decodeMapItems(length, typeMapping, chunk);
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
        for (; remaining > 0; ) {
          if (this.#cursor >= chunk.length)
            return this.#decodeMapAsMap.bind(this, map, remaining, typeMapping);
          let key = this.#decodeMapKey(typeMapping, chunk);
          if (typeof key == "function")
            return this.#continueDecodeMapKey.bind(this, map, remaining, key, typeMapping);
          if (this.#cursor >= chunk.length)
            return this.#continueDecodeMapValue.bind(this, map, remaining, key, this.#decodeNestedType.bind(this, typeMapping), typeMapping);
          let value = this.#decodeNestedType(typeMapping, chunk);
          if (typeof value == "function")
            return this.#continueDecodeMapValue.bind(this, map, remaining, key, value, typeMapping);
          map.set(key, value), --remaining;
        }
        return map;
      }
      #decodeMapKey(typeMapping, chunk) {
        let type = chunk[this.#cursor];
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
        let key = keyCb(chunk);
        if (typeof key == "function")
          return this.#continueDecodeMapKey.bind(this, map, remaining, key, typeMapping);
        if (this.#cursor >= chunk.length)
          return this.#continueDecodeMapValue.bind(this, map, remaining, key, this.#decodeNestedType.bind(this, typeMapping), typeMapping);
        let value = this.#decodeNestedType(typeMapping, chunk);
        return typeof value == "function" ? this.#continueDecodeMapValue.bind(this, map, remaining, key, value, typeMapping) : (map.set(key, value), this.#decodeMapAsMap(map, remaining - 1, typeMapping, chunk));
      }
      #continueDecodeMapValue(map, remaining, key, valueCb, typeMapping, chunk) {
        let value = valueCb(chunk);
        return typeof value == "function" ? this.#continueDecodeMapValue.bind(this, map, remaining, key, value, typeMapping) : (map.set(key, value), this.#decodeMapAsMap(map, remaining - 1, typeMapping, chunk));
      }
      #decodeMapAsObject(object, remaining, typeMapping, chunk) {
        for (; remaining > 0; ) {
          if (this.#cursor >= chunk.length)
            return this.#decodeMapAsObject.bind(this, object, remaining, typeMapping);
          let key = this.#decodeMapKey(typeMapping, chunk);
          if (typeof key == "function")
            return this.#continueDecodeMapAsObjectKey.bind(this, object, remaining, key, typeMapping);
          if (this.#cursor >= chunk.length)
            return this.#continueDecodeMapAsObjectValue.bind(this, object, remaining, key, this.#decodeNestedType.bind(this, typeMapping), typeMapping);
          let value = this.#decodeNestedType(typeMapping, chunk);
          if (typeof value == "function")
            return this.#continueDecodeMapAsObjectValue.bind(this, object, remaining, key, value, typeMapping);
          key === "__proto__" || key === "constructor" ? Object.defineProperty(object, key, {
            value,
            configurable: !0,
            enumerable: !0,
            writable: !0
          }) : object[key] = value, --remaining;
        }
        return object;
      }
      #continueDecodeMapAsObjectKey(object, remaining, keyCb, typeMapping, chunk) {
        let key = keyCb(chunk);
        if (typeof key == "function")
          return this.#continueDecodeMapAsObjectKey.bind(this, object, remaining, key, typeMapping);
        if (this.#cursor >= chunk.length)
          return this.#continueDecodeMapAsObjectValue.bind(this, object, remaining, key, this.#decodeNestedType.bind(this, typeMapping), typeMapping);
        let value = this.#decodeNestedType(typeMapping, chunk);
        return typeof value == "function" ? this.#continueDecodeMapAsObjectValue.bind(this, object, remaining, key, value, typeMapping) : (key === "__proto__" || key === "constructor" ? Object.defineProperty(object, key, {
          value,
          configurable: !0,
          enumerable: !0,
          writable: !0
        }) : object[key] = value, this.#decodeMapAsObject(object, remaining - 1, typeMapping, chunk));
      }
      #continueDecodeMapAsObjectValue(object, remaining, key, valueCb, typeMapping, chunk) {
        let value = valueCb(chunk);
        return typeof value == "function" ? this.#continueDecodeMapAsObjectValue.bind(this, object, remaining, key, value, typeMapping) : (key === "__proto__" || key === "constructor" ? Object.defineProperty(object, key, {
          value,
          configurable: !0,
          enumerable: !0,
          writable: !0
        }) : object[key] = value, this.#decodeMapAsObject(object, remaining - 1, typeMapping, chunk));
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.parseMaintenanceNotification = void 0;
    var net_1 = require("net"), utils_1 = require_utils2(), types_1 = require_types(), debug = (0, utils_1.Debug)("maintenance"), maintenanceNotificationTypes = new Set(Object.values(types_1.MaintenanceNotificationType));
    function parseMaintenanceNotification(push, parsedType) {
      if (!Array.isArray(push) || push.length === 0)
        return null;
      let type = parsedType ?? parseString(push[0]);
      if (!type || !isMaintenanceNotificationType(type))
        return null;
      let notification = parseKnownNotification(type, push);
      return notification || debug('ignore malformed maintenance push "%s"', type), notification;
    }
    exports2.parseMaintenanceNotification = parseMaintenanceNotification;
    function parseKnownNotification(type, push) {
      let sequenceNumber = parseInteger(push[1]);
      if (sequenceNumber === null)
        return null;
      switch (type) {
        case types_1.MaintenanceNotificationType.MOVING: {
          if (push.length !== 3 && push.length !== 4)
            return null;
          let timeSeconds = parseInteger(push[2]), endpoint = push.length === 3 ? null : parseMaintenanceEndpoint(push[3]);
          return timeSeconds === null || endpoint === void 0 ? null : { type, sequenceNumber, timeSeconds, endpoint };
        }
        case types_1.MaintenanceNotificationType.MIGRATING:
        case types_1.MaintenanceNotificationType.FAILING_OVER: {
          if (push.length !== 3 && push.length !== 4)
            return null;
          let timeSeconds = parseInteger(push[2]);
          if (timeSeconds === null)
            return null;
          let shardIds = push.length === 4 ? parseShardIds(push[3]) : void 0;
          return shardIds ? { type, sequenceNumber, timeSeconds, shardIds } : { type, sequenceNumber, timeSeconds };
        }
        case types_1.MaintenanceNotificationType.MIGRATED:
        case types_1.MaintenanceNotificationType.FAILED_OVER: {
          if (push.length !== 2 && push.length !== 3)
            return null;
          let shardIds = push.length === 3 ? parseShardIds(push[2]) : void 0;
          return shardIds ? { type, sequenceNumber, shardIds } : { type, sequenceNumber };
        }
      }
    }
    function parseShardIds(value) {
      let raw = parseString(value);
      if (raw)
        try {
          let parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.every((id) => typeof id == "string" || typeof id == "number"))
            return parsed.map(String);
        } catch {
        }
    }
    function isMaintenanceNotificationType(value) {
      return maintenanceNotificationTypes.has(value);
    }
    function parseString(value) {
      return typeof value == "string" ? value : Buffer.isBuffer(value) ? value.toString() : null;
    }
    function parseInteger(value) {
      let parsed;
      if (typeof value == "number")
        parsed = value;
      else {
        let stringValue = parseString(value);
        if (!stringValue || !/^-?\d+$/.test(stringValue))
          return null;
        parsed = Number(stringValue);
      }
      return !Number.isSafeInteger(parsed) || parsed < 0 ? null : parsed;
    }
    function parseMaintenanceEndpoint(value) {
      if (value === null)
        return null;
      let endpoint = parseString(value);
      if (!endpoint)
        return;
      if (endpoint.startsWith("[")) {
        let match = /^\[([^\]]+)\]:(\d+)$/.exec(endpoint);
        if (!match || (0, net_1.isIP)(match[1]) !== 6)
          return;
        let port2 = parsePort(match[2]);
        return port2 === null ? void 0 : { host: match[1], port: port2 };
      }
      let separator = endpoint.lastIndexOf(":");
      if (separator <= 0 || separator === endpoint.length - 1)
        return;
      let host = endpoint.slice(0, separator), port = parsePort(endpoint.slice(separator + 1));
      if (!(port === null || !isValidHost(host)))
        return { host, port };
    }
    function parsePort(value) {
      if (!/^\d+$/.test(value))
        return null;
      let port = Number(value);
      return Number.isInteger(port) && port >= 1 && port <= 65535 ? port : null;
    }
    function isValidHost(host) {
      return (0, net_1.isIP)(host) !== 0 ? !0 : /^[\d.]+$/.test(host) || host.length > 253 || host.endsWith(".") ? !1 : host.split(".").every((label) => label.length > 0 && label.length <= 63 && /^[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?$/.test(label));
    }
  }
});

// node_modules/ioredis/built/maintNotifications/index.js
var require_maintNotifications = __commonJS({
  "node_modules/ioredis/built/maintNotifications/index.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.getMaintNotificationsHandshakeCommand = exports2.resolveMaintEndpointType = exports2.isPrivateAddress = exports2.MaintenanceNotificationType = exports2.parseMaintenanceNotification = void 0;
    var net_1 = require("net"), utils_1 = require_utils2(), parser_1 = require_parser();
    Object.defineProperty(exports2, "parseMaintenanceNotification", { enumerable: !0, get: function() {
      return parser_1.parseMaintenanceNotification;
    } });
    var types_1 = require_types();
    Object.defineProperty(exports2, "MaintenanceNotificationType", { enumerable: !0, get: function() {
      return types_1.MaintenanceNotificationType;
    } });
    function isPrivateIPv4(address) {
      let octets = address.split(".").map(Number);
      return octets[0] === 10 || octets[0] === 127 || octets[0] === 169 && octets[1] === 254 || octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31 || octets[0] === 192 && octets[1] === 168 || octets[0] === 100 && octets[1] >= 64 && octets[1] <= 127;
    }
    function isPrivateAddress(address) {
      let normalized = address.toLowerCase(), mappedIPv4Prefix = "::ffff:";
      if (normalized.startsWith(mappedIPv4Prefix)) {
        let mappedAddress = normalized.slice(mappedIPv4Prefix.length);
        if ((0, net_1.isIP)(mappedAddress) === 4)
          return isPrivateIPv4(mappedAddress);
      }
      let version = (0, net_1.isIP)(normalized);
      return version === 4 ? isPrivateIPv4(normalized) : version === 6 ? normalized === "::1" || normalized.startsWith("fc") || normalized.startsWith("fd") || normalized.startsWith("fe80:") : !1;
    }
    exports2.isPrivateAddress = isPrivateAddress;
    function resolveMaintEndpointType(endpointType, address, tlsEnabled) {
      if (endpointType !== "auto")
        return endpointType;
      let internal = address ? isPrivateAddress(address) : !1;
      return tlsEnabled ? internal ? "internal-fqdn" : "external-fqdn" : internal ? "internal-ip" : "external-ip";
    }
    exports2.resolveMaintEndpointType = resolveMaintEndpointType;
    function getMaintNotificationsHandshakeCommand(redis2) {
      if (redis2.options.maintNotifications === "disabled" || redis2.condition.protocol !== 3)
        return null;
      let address = redis2.stream?.remoteAddress;
      !address && (0, net_1.isIP)(redis2.options.host) && (address = redis2.options.host);
      let endpointType = resolveMaintEndpointType(redis2.options.maintEndpointType, address, !!redis2.options.tls);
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.createDiagnosticChannel = void 0;
    var diagnosticsChannel = (() => {
      try {
        return "getBuiltinModule" in process ? process.getBuiltinModule("node:diagnostics_channel") : require("node:diagnostics_channel");
      } catch {
        return;
      }
    })(), noopChannel = {
      hasSubscribers: !1,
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.COMMAND_QUEUE_DRAINED = void 0;
    var Command_1 = require_Command(), utils_1 = require_utils2(), SubscriptionSet_1 = require_SubscriptionSet(), decoder_1 = require_decoder(), maintNotifications_1 = require_maintNotifications(), diagnostics_1 = require_diagnostics(), debug = (0, utils_1.Debug)("dataHandler");
    exports2.COMMAND_QUEUE_DRAINED = /* @__PURE__ */ Symbol("ioredis:commandQueueDrained");
    var maintenanceChannel = (0, diagnostics_1.createDiagnosticChannel)("ioredis:maintenance"), DataHandler = class {
      constructor(redis2, parserOptions) {
        this.redis = redis2;
        let typeMapping = getParserTypeMapping(parserOptions), decoder = new decoder_1.Decoder({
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
        }, this.rebind(redis2, parserOptions.onMaintenanceNotification);
      }
      /**
       * Attaches to a new owner after the previous stream listeners were removed.
       * Keep the decoder and its callbacks intact: an unfinished frame may have
       * captured a callback that must dispatch through this handler's new owner.
       */
      rebind(redis2, onMaintenanceNotification) {
        this.redis = redis2, this.onMaintenanceNotification = onMaintenanceNotification, redis2.stream.prependListener("data", this.onData), redis2.stream.resume();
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
        err.message += ". Please report this.", this.redis.recoverFromFatalError(err, err, { offlineQueue: !1 });
      }
      returnError(err) {
        let item = this.shiftCommand(err);
        if (!item)
          return;
        err.command = {
          name: item.command.name,
          args: Command_1.default.redactSensitiveArgs(item.command.name, item.command.args)
        }, item.command.name === "ssubscribe" && err.message.startsWith("MOVED ") && this.redis.emit("moved"), this.redis.handleReconnection(err, item);
      }
      returnReply(reply) {
        if (this.handleMonitorReply(reply) || this.redis.condition.protocol !== 3 && this.handleSubscriberReply(reply))
          return;
        let item = this.shiftCommand(reply);
        item && (Command_1.default.checkFlag("ENTER_SUBSCRIBER_MODE", item.command.name) ? (this.redis.condition.subscriber = new SubscriptionSet_1.default(), this.redis.condition.subscriber.add(item.command.name, reply[1]), fillSubCommand(item.command, reply[2]) || this.redis.commandQueue.unshift(item)) : Command_1.default.checkFlag("EXIT_SUBSCRIBER_MODE", item.command.name) ? fillUnsubCommand(item.command, reply[2]) || this.redis.commandQueue.unshift(item) : (item.command.name === "monitor" && this.redis.mode === "monitor" && (this.redis.status = "monitoring"), item.command.resolve(reply)));
      }
      returnPush(reply) {
        if (!Array.isArray(reply) || reply.length === 0)
          return;
        let replyTypeValue = reply[0], replyType = typeof replyTypeValue == "string" || Buffer.isBuffer(replyTypeValue) ? replyTypeValue.toString() : null;
        if (!replyType)
          return;
        let maintenanceNotification = (0, maintNotifications_1.parseMaintenanceNotification)(reply, replyType);
        if (maintenanceNotification) {
          this.handleMaintenanceNotification(maintenanceNotification);
          return;
        }
        switch (debug('receive push "%s"', replyType), replyType) {
          case "message":
          case "pmessage":
          case "smessage":
            this.handleSubscriberReply(reply);
            break;
          case "ssubscribe":
          case "subscribe":
          case "psubscribe": {
            this.redis.condition.subscriber || (this.redis.condition.subscriber = new SubscriptionSet_1.default());
            let channel = reply[1];
            this.redis.condition.subscriber.add(replyType, channel);
            let item = this.shiftCommand(reply);
            if (!item)
              return;
            fillSubCommand(item.command, reply[2]) || this.redis.commandQueue.unshift(item);
            break;
          }
          case "sunsubscribe":
          case "unsubscribe":
          case "punsubscribe": {
            let count = reply[2];
            if (this.redis.condition.subscriber) {
              let channel = reply[1] == null ? null : reply[1];
              channel !== null && this.redis.condition.subscriber.del(replyType, channel), leaveSubscriberModeIfDone(this.redis.condition, count);
            }
            if (this.handleUnsolicitedUnsubscribe(replyType))
              return;
            let item = this.shiftCommand(reply);
            if (!item)
              return;
            fillUnsubCommand(item.command, count, this.redis.condition) || this.redis.commandQueue.unshift(item);
            break;
          }
        }
      }
      handleMaintenanceNotification(notification) {
        maintenanceChannel.publish(notification);
        let handler = this.onMaintenanceNotification;
        if (handler)
          try {
            Promise.resolve(handler(notification)).catch((err) => {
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
        let head = this.redis.commandQueue.peekFront();
        return head && head.command.name.toLowerCase() === replyType ? !1 : (replyType === "sunsubscribe" && this.redis.emit("moved"), !0);
      }
      handleSubscriberReply(reply) {
        if (!this.redis.condition.subscriber)
          return !1;
        let replyType = Array.isArray(reply) ? reply[0].toString() : null;
        switch (debug('receive reply "%s" in subscriber mode', replyType), replyType) {
          case "message":
            this.redis.listeners("message").length > 0 && this.redis.emit("message", reply[1].toString(), reply[2] ? reply[2].toString() : ""), this.redis.emit("messageBuffer", reply[1], reply[2]);
            break;
          case "pmessage": {
            let pattern = reply[1].toString();
            this.redis.listeners("pmessage").length > 0 && this.redis.emit("pmessage", pattern, reply[2].toString(), reply[3].toString()), this.redis.emit("pmessageBuffer", pattern, reply[2], reply[3]);
            break;
          }
          case "smessage": {
            this.redis.listeners("smessage").length > 0 && this.redis.emit("smessage", reply[1].toString(), reply[2] ? reply[2].toString() : ""), this.redis.emit("smessageBuffer", reply[1], reply[2]);
            break;
          }
          case "ssubscribe":
          case "subscribe":
          case "psubscribe": {
            let channel = reply[1];
            this.redis.condition.subscriber.add(replyType, channel);
            let item = this.shiftCommand(reply);
            if (!item)
              return;
            fillSubCommand(item.command, reply[2]) || this.redis.commandQueue.unshift(item);
            break;
          }
          case "sunsubscribe":
          case "unsubscribe":
          case "punsubscribe": {
            let channel = reply[1] == null ? null : reply[1];
            channel !== null && this.redis.condition.subscriber.del(replyType, channel);
            let count = reply[2];
            if (leaveSubscriberModeIfDone(this.redis.condition, count), this.handleUnsolicitedUnsubscribe(replyType))
              break;
            let item = this.shiftCommand(reply);
            if (!item)
              return;
            fillUnsubCommand(item.command, count, this.redis.condition) || this.redis.commandQueue.unshift(item);
            break;
          }
          default: {
            let item = this.shiftCommand(reply);
            if (!item)
              return;
            item.command.resolve(reply);
          }
        }
        return !0;
      }
      handleMonitorReply(reply) {
        if (this.redis.status !== "monitoring")
          return !1;
        let replyStr = reply.toString();
        if (replyStr === "OK")
          return !1;
        let len = replyStr.indexOf(" "), timestamp = replyStr.slice(0, len), argIndex = replyStr.indexOf('"'), args = replyStr.slice(argIndex + 1, -1).split('" "').map((elem) => elem.replace(/\\"/g, '"')), dbAndSource = replyStr.slice(len + 2, argIndex - 2).split(" ");
        return this.redis.emit("monitor", timestamp, args, dbAndSource[1], dbAndSource[0]), !0;
      }
      shiftCommand(reply) {
        let item = this.redis.commandQueue.shift();
        if (!item) {
          let message = "Command queue state error. If you can reproduce this, please report it.", error = new Error(message + (reply instanceof Error ? ` Last error: ${reply.message}` : ` Last reply: ${reply.toString()}`));
          return this.redis.emit("error", error), null;
        }
        return this.redis.commandQueue.length === 0 && this.redis.listenerCount(exports2.COMMAND_QUEUE_DRAINED) > 0 && process.nextTick(() => {
          this.redis.commandQueue.length === 0 && this.redis.emit(exports2.COMMAND_QUEUE_DRAINED);
        }), item;
      }
    };
    exports2.default = DataHandler;
    function leaveSubscriberModeIfDone(condition, count) {
      let remaining = Number(count);
      condition.subscriber.isEmpty() && !(remaining > 0) && (condition.subscriber = !1);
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
    }, resp3TypeMapping = {
      [decoder_1.RESP_TYPES.SIMPLE_STRING]: Buffer,
      [decoder_1.RESP_TYPES.BLOB_STRING]: Buffer,
      [decoder_1.RESP_TYPES.VERBATIM_STRING]: Buffer,
      [decoder_1.RESP_TYPES.BIG_NUMBER]: String,
      [decoder_1.RESP_TYPES.SET]: Array
    };
    function getParserTypeMapping(parserOptions) {
      let base = parserOptions.replyMapping === "resp3" ? resp3TypeMapping : legacyTypeMapping;
      return parserOptions.stringNumbers ? { ...base, [decoder_1.RESP_TYPES.NUMBER]: String, [decoder_1.RESP_TYPES.DOUBLE]: String } : base;
    }
    var remainingRepliesMap = /* @__PURE__ */ new WeakMap();
    function fillSubCommand(command, count) {
      let remainingReplies = remainingRepliesMap.has(command) ? remainingRepliesMap.get(command) : command.args.length;
      return remainingReplies -= 1, remainingReplies <= 0 ? (command.resolve(count), remainingRepliesMap.delete(command), !0) : (remainingRepliesMap.set(command, remainingReplies), !1);
    }
    function fillUnsubCommand(command, count, condition) {
      let remainingReplies = remainingRepliesMap.has(command) ? remainingRepliesMap.get(command) : command.args.length;
      if (remainingReplies === 0) {
        let subscriber = condition?.subscriber;
        return Number(count) === 0 || subscriber && subscriber.size(command.name.toLowerCase()) === 0 ? (remainingRepliesMap.delete(command), command.resolve(count), !0) : !1;
      }
      return remainingReplies -= 1, remainingReplies <= 0 ? (command.resolve(count), !0) : (remainingRepliesMap.set(command, remainingReplies), !1);
    }
  }
});

// node_modules/ioredis/built/connectors/AbstractConnector.js
var require_AbstractConnector = __commonJS({
  "node_modules/ioredis/built/connectors/AbstractConnector.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var utils_1 = require_utils2(), debug = (0, utils_1.Debug)("AbstractConnector"), AbstractConnector = class {
      constructor(disconnectTimeout) {
        this.connecting = !1, this.disconnectTimeout = disconnectTimeout;
      }
      check(info) {
        return !0;
      }
      disconnect() {
        if (this.connecting = !1, this.stream) {
          let stream = this.stream, timeout = setTimeout(() => {
            debug("stream %s:%s still open, destroying it", stream.remoteAddress, stream.remotePort), stream.destroy();
          }, this.disconnectTimeout);
          stream.on("close", () => clearTimeout(timeout)), stream.end();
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var net_1 = require("net"), tls_1 = require("tls"), utils_1 = require_utils2(), AbstractConnector_1 = require_AbstractConnector(), StandaloneConnector = class extends AbstractConnector_1.default {
      constructor(options) {
        super(options.disconnectTimeout), this.options = options;
      }
      connect(_) {
        let { options } = this;
        this.connecting = !0;
        let connectionOptions;
        return "path" in options && options.path ? connectionOptions = {
          path: options.path
        } : (connectionOptions = {}, "port" in options && options.port != null && (connectionOptions.port = options.port), "host" in options && options.host != null && (connectionOptions.host = options.host), "family" in options && options.family != null && (connectionOptions.family = options.family)), options.tls && Object.assign(connectionOptions, options.tls), new Promise((resolve, reject) => {
          process.nextTick(() => {
            if (!this.connecting) {
              reject(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG));
              return;
            }
            try {
              options.tls ? this.stream = (0, tls_1.connect)(connectionOptions) : this.stream = (0, net_1.createConnection)(connectionOptions);
            } catch (err) {
              reject(err);
              return;
            }
            this.stream.once("error", (err) => {
              this.firstError = err;
            }), resolve(this.stream);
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    function isSentinelEql(a, b) {
      return (a.host || "127.0.0.1") === (b.host || "127.0.0.1") && (a.port || 26379) === (b.port || 26379);
    }
    var SentinelIterator = class _SentinelIterator {
      constructor(sentinels) {
        this.cursor = 0, this.sentinels = sentinels.slice(0);
      }
      next() {
        let done = this.cursor >= this.sentinels.length;
        return { done, value: done ? void 0 : this.sentinels[this.cursor++] };
      }
      clone() {
        let iterator = new _SentinelIterator(this.sentinels);
        return iterator.cursor = this.cursor, iterator;
      }
      rotateToCursor() {
        this.cursor > 0 && this.cursor < this.sentinels.length && this.sentinels.unshift(...this.sentinels.splice(this.cursor)), this.cursor = 0;
      }
      reset(moveCurrentEndpointToFirst) {
        moveCurrentEndpointToFirst && this.sentinels.length > 1 && this.cursor !== 1 && this.sentinels.unshift(...this.sentinels.splice(this.cursor - 1)), this.cursor = 0;
      }
      add(sentinel) {
        for (let i = 0; i < this.sentinels.length; i++)
          if (isSentinelEql(sentinel, this.sentinels[i]))
            return !1;
        return this.sentinels.push(sentinel), !0;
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.FailoverDetector = void 0;
    var utils_1 = require_utils2(), debug = (0, utils_1.Debug)("FailoverDetector"), CHANNEL_NAME = "+switch-master", FailoverDetector = class {
      // sentinels can't be used for regular commands after this
      constructor(connector, sentinels, masterName) {
        this.isDisconnected = !1, this.isCleanedUp = !1, this.connector = connector, this.sentinels = sentinels, this.masterName = masterName;
      }
      cleanup() {
        if (!this.isCleanedUp) {
          this.isCleanedUp = !0, this.isDisconnected = !0;
          for (let sentinel of this.sentinels)
            sentinel.client.disconnect();
        }
      }
      async subscribe() {
        debug("Starting FailoverDetector");
        let promises = [];
        for (let sentinel of this.sentinels) {
          let promise = sentinel.client.subscribe(CHANNEL_NAME).catch((err) => {
            debug("Failed to subscribe to failover messages on sentinel %s:%s (%s)", sentinel.address.host || "127.0.0.1", sentinel.address.port || 26739, err.message);
          });
          promises.push(promise), sentinel.client.on("message", (channel, message) => {
            !this.isDisconnected && channel === CHANNEL_NAME && // "<master-name> <old-ip> <old-port> <new-ip> <new-port>", and a
            // master name may contain spaces
            message.split(" ").slice(0, -4).join(" ") === this.masterName && this.disconnect();
          });
        }
        await Promise.all(promises);
      }
      disconnect() {
        this.isDisconnected = !0, debug("Failover detected, disconnecting"), this.connector.disconnect();
      }
    };
    exports2.FailoverDetector = FailoverDetector;
  }
});

// node_modules/ioredis/built/connectors/SentinelConnector/index.js
var require_SentinelConnector = __commonJS({
  "node_modules/ioredis/built/connectors/SentinelConnector/index.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.SentinelIterator = void 0;
    var net_1 = require("net"), utils_1 = require_utils2(), tls_1 = require("tls"), SentinelIterator_1 = require_SentinelIterator();
    exports2.SentinelIterator = SentinelIterator_1.default;
    var AbstractConnector_1 = require_AbstractConnector(), Redis_1 = require_Redis(), FailoverDetector_1 = require_FailoverDetector(), debug = (0, utils_1.Debug)("SentinelConnector"), SentinelConnector = class extends AbstractConnector_1.default {
      constructor(options) {
        if (super(options.disconnectTimeout), this.options = options, this.emitter = null, this.failoverDetector = null, !this.options.sentinels.length)
          throw new Error("Requires at least one sentinel to connect to.");
        if (!this.options.name)
          throw new Error("Requires the name of master.");
        this.sentinelIterator = new SentinelIterator_1.default(this.options.sentinels);
      }
      check(info) {
        let expectedRole = this.options.role === "slave-master" ? this.resolvedRole : this.options.role, roleMatches = !info.role || expectedRole === info.role;
        return roleMatches || debug("role invalid, expected %s, but got %s", expectedRole, info.role), roleMatches;
      }
      disconnect() {
        super.disconnect(), this.failoverDetector && this.failoverDetector.cleanup();
      }
      connect(eventEmitter) {
        this.connecting = !0, this.retryAttempts = 0, this.sentinelIterator.rotateToCursor();
        let lastError, masterFallback = !1, noEligibleSlaveSentinels = /* @__PURE__ */ new Set(), connectToNext = async () => {
          let endpoint = this.sentinelIterator.next();
          if (endpoint.done) {
            if (this.sentinelIterator.reset(!1), this.options.role === "slave-master" && !masterFallback && noEligibleSlaveSentinels.size > 0)
              return masterFallback = !0, null;
            masterFallback = !1, noEligibleSlaveSentinels.clear();
            let retryDelay = typeof this.options.sentinelRetryStrategy == "function" ? this.options.sentinelRetryStrategy(++this.retryAttempts) : null, errorMsg = typeof retryDelay != "number" ? "All sentinels are unreachable and retry is disabled." : `All sentinels are unreachable. Retrying from scratch after ${retryDelay}ms.`;
            lastError && (errorMsg += ` Last error: ${lastError.message}`), debug(errorMsg);
            let error = new Error(errorMsg);
            if (typeof retryDelay == "number")
              return eventEmitter("error", error), await new Promise((resolve) => setTimeout(resolve, retryDelay)), null;
            throw error;
          }
          if (masterFallback && !noEligibleSlaveSentinels.has(endpoint.value))
            return null;
          let resolved = null, err = null;
          try {
            resolved = await this.resolve(endpoint.value, masterFallback);
          } catch (error) {
            err = error;
          }
          if (!this.connecting)
            throw new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG);
          if (!resolved && !err && this.options.role === "slave-master" && !masterFallback)
            return noEligibleSlaveSentinels.add(endpoint.value), null;
          let endpointAddress = endpoint.value.host + ":" + endpoint.value.port;
          if (resolved) {
            let { address, role } = resolved;
            return debug("resolved: %s:%s from sentinel %s (role: %s)", address.host, address.port, endpointAddress, role), this.options.enableTLSForSentinelMode && this.options.tls ? (Object.assign(address, this.options.tls), this.stream = (0, tls_1.connect)(address), this.stream.once("secureConnect", this.initFailoverDetector.bind(this))) : (this.stream = (0, net_1.createConnection)(address), this.stream.once("connect", this.initFailoverDetector.bind(this))), this.resolvedRole = role, this.stream.once("error", (err2) => {
              this.firstError = err2;
            }), this.stream;
          } else {
            let errorMsg = err ? "failed to connect to sentinel " + endpointAddress + " because " + err.message : "connected to sentinel " + endpointAddress + " successfully, but got an invalid reply: " + resolved;
            return debug(errorMsg), eventEmitter("sentinelError", new Error(errorMsg)), err && (lastError = err), null;
          }
        };
        return (async () => {
          for (; ; ) {
            let stream = await connectToNext();
            if (stream)
              return stream;
          }
        })();
      }
      async updateSentinels(client) {
        if (!this.options.updateSentinels)
          return;
        let result = await client.sentinel("sentinels", this.options.name);
        Array.isArray(result) && (result.map(utils_1.packObject).forEach((sentinel) => {
          if ((sentinel.flags ? sentinel.flags.split(",") : []).indexOf("disconnected") === -1 && sentinel.ip && sentinel.port) {
            let endpoint = this.sentinelNatResolve(addressResponseToAddress(sentinel));
            this.sentinelIterator.add(endpoint) && debug("adding sentinel %s:%s", endpoint.host, endpoint.port);
          }
        }), debug("Updated internal sentinels: %s", this.sentinelIterator));
      }
      async resolveMaster(client) {
        let result = await client.sentinel("get-master-addr-by-name", this.options.name);
        return await this.updateSentinels(client), this.sentinelNatResolve(Array.isArray(result) ? { host: result[0], port: Number(result[1]) } : null);
      }
      async resolveSlave(client) {
        let result = await client.sentinel("slaves", this.options.name);
        if (!Array.isArray(result)) {
          if (this.options.role === "slave-master")
            throw new Error("Invalid Sentinel reply when resolving slaves");
          return null;
        }
        let availableSlaves = result.map(utils_1.packObject).filter((slave) => slave.flags && !slave.flags.match(/(disconnected|s_down|o_down)/));
        return this.sentinelNatResolve(selectPreferredSentinel(availableSlaves, this.options.preferredSlaves));
      }
      sentinelNatResolve(item) {
        if (!item || !this.options.natMap)
          return item;
        let key = `${item.host}:${item.port}`, result = item;
        return typeof this.options.natMap == "function" ? result = this.options.natMap(key) || item : typeof this.options.natMap == "object" && (result = this.options.natMap[key] || item), result;
      }
      connectToSentinel(endpoint, options) {
        return new Redis_1.default({
          port: endpoint.port || 26379,
          host: endpoint.host,
          username: this.options.sentinelUsername || null,
          password: this.options.sentinelPassword || null,
          family: endpoint.family || ("path" in this.options && this.options.path ? void 0 : this.options.family),
          tls: this.options.sentinelTLS,
          retryStrategy: null,
          enableReadyCheck: !1,
          protocol: this.options.protocol,
          replyMapping: "legacy",
          connectTimeout: this.options.connectTimeout,
          commandTimeout: this.options.sentinelCommandTimeout,
          ...options
        });
      }
      async resolve(endpoint, masterFallback) {
        let client = this.connectToSentinel(endpoint);
        client.on("error", noop);
        try {
          if (this.options.role === "slave" || this.options.role === "slave-master" && !masterFallback) {
            let address2 = await this.resolveSlave(client);
            return address2 ? { address: address2, role: "slave" } : null;
          }
          let address = await this.resolveMaster(client);
          return address ? { address, role: "master" } : null;
        } finally {
          client.disconnect();
        }
      }
      async initFailoverDetector() {
        if (!this.options.failoverDetector)
          return;
        let sentinelIterator = this.sentinelIterator.clone();
        sentinelIterator.reset(!0);
        let sentinels = [];
        for (; sentinels.length < this.options.sentinelMaxConnections; ) {
          let { done, value } = sentinelIterator.next();
          if (done)
            break;
          let client = this.connectToSentinel(value, {
            lazyConnect: !0,
            retryStrategy: this.options.sentinelReconnectStrategy,
            protocol: this.options.protocol,
            replyMapping: "legacy"
          });
          client.on("error", (err) => {
            debug("Error from failover sentinel %s:%s (%s)", value.host || "127.0.0.1", value.port || 26379, err.message);
          }), client.on("reconnecting", () => {
            this.emitter?.emit("sentinelReconnecting");
          }), sentinels.push({ address: value, client });
        }
        this.failoverDetector && this.failoverDetector.cleanup();
        let failoverDetector = new FailoverDetector_1.FailoverDetector(this, sentinels, this.options.name);
        this.failoverDetector = failoverDetector;
        let stream = this.stream, emitter = this.emitter, onReady = () => {
          this.stream === stream && this.sentinelIterator.reset(!0);
        };
        emitter?.once("ready", onReady), stream.once("close", () => {
          emitter?.removeListener("ready", onReady), failoverDetector.cleanup();
        }), await failoverDetector.subscribe(), this.emitter?.emit("failoverSubscribed");
      }
    };
    exports2.default = SentinelConnector;
    function selectPreferredSentinel(availableSlaves, preferredSlaves) {
      if (availableSlaves.length === 0)
        return null;
      let selectedSlave;
      if (typeof preferredSlaves == "function")
        selectedSlave = preferredSlaves(availableSlaves);
      else if (preferredSlaves !== null && typeof preferredSlaves == "object") {
        let preferredSlavesArray = Array.isArray(preferredSlaves) ? [...preferredSlaves] : [preferredSlaves];
        preferredSlavesArray.sort((a, b) => {
          let aPrio = a.prio ?? 1, bPrio = b.prio ?? 1;
          return aPrio < bPrio ? -1 : aPrio > bPrio ? 1 : 0;
        });
        for (let p = 0; p < preferredSlavesArray.length; p++) {
          for (let a = 0; a < availableSlaves.length; a++) {
            let slave = availableSlaves[a];
            if (slave.ip === preferredSlavesArray[p].ip && slave.port === preferredSlavesArray[p].port) {
              selectedSlave = slave;
              break;
            }
          }
          if (selectedSlave)
            break;
        }
      }
      return selectedSlave || (selectedSlave = (0, utils_1.sample)(availableSlaves)), addressResponseToAddress(selectedSlave);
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.AbortError = void 0;
    var redis_errors_1 = require_redis_errors();
    exports2.AbortError = redis_errors_1.AbortError;
  }
});

// node_modules/ioredis/built/errors/MaxRetriesPerRequestError.js
var require_MaxRetriesPerRequestError = __commonJS({
  "node_modules/ioredis/built/errors/MaxRetriesPerRequestError.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var AbortError_1 = require_AbortError(), MaxRetriesPerRequestError = class extends AbortError_1.AbortError {
      constructor(maxRetriesPerRequest) {
        let message = `Reached the max retries per request limit (which is ${maxRetriesPerRequest}). Refer to "maxRetriesPerRequest" option for details.`;
        super(message), Error.captureStackTrace(this, this.constructor);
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var CommandTimeoutDuringMaintenanceError = class extends Error {
      constructor(timeoutMs) {
        super(`Command timed out during server maintenance (relaxed timeout: ${timeoutMs}ms)`), Error.captureStackTrace(this, this.constructor);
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var SocketTimeoutDuringMaintenanceError = class extends Error {
      constructor(timeoutMs) {
        super(`Socket timeout during server maintenance. Expecting data, but didn't receive any in ${timeoutMs}ms.`), Error.captureStackTrace(this, this.constructor);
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var AbortError_1 = require_AbortError(), WatchError = class extends AbortError_1.AbortError {
      constructor() {
        super("WATCH was invalidated by a connection handoff; the transaction was aborted before execution. Retry it with a fresh WATCH."), Error.captureStackTrace(this, this.constructor);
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.PACKAGE_VERSION = void 0;
    exports2.PACKAGE_VERSION = "6.2.0";
  }
});

// node_modules/ioredis/built/redis/event_handler.js
var require_event_handler = __commonJS({
  "node_modules/ioredis/built/redis/event_handler.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.readyHandler = exports2.errorHandler = exports2.closeHandler = exports2.connectHandler = void 0;
    var redis_errors_1 = require_redis_errors(), Command_1 = require_Command(), errors_1 = require_errors2(), utils_1 = require_utils2(), version_1 = require_version(), DataHandler_1 = require_DataHandler(), HimportCoordinator_1 = require_HimportCoordinator(), maintNotifications_1 = require_maintNotifications(), debug = (0, utils_1.Debug)("connection");
    function getHandshakeCommands(self) {
      let commands = [];
      if (self.condition.protocol === 3) {
        let helloCommandArgs = [self.condition.protocol];
        self.condition.auth && (helloCommandArgs.push("AUTH"), Array.isArray(self.condition.auth) ? helloCommandArgs.push(self.condition.auth[0], self.condition.auth[1]) : helloCommandArgs.push("default", self.condition.auth)), commands.push({
          kind: "hello",
          send: () => self.hello(helloCommandArgs),
          errorHandler: handleAuthError
        });
      } else self.condition.auth && commands.push({
        kind: "auth",
        send: () => self.auth(self.condition.auth),
        errorHandler: handleAuthError
      });
      self.condition.select && commands.push({
        kind: "select",
        send: () => self.select(self.condition.select),
        errorHandler: (err) => self.silentEmit("error", err)
      }), self.options.connectionName && (debug("set the connection name [%s]", self.options.connectionName), commands.push({
        kind: "client",
        send: () => self.client("setname", self.options.connectionName),
        errorHandler: utils_1.noop
      })), self.options.readOnly && (debug("set the connection to readonly mode"), commands.push({
        kind: "readonly",
        send: () => self.readonly(),
        errorHandler: utils_1.noop
      })), self.options.disableClientInfo || (debug("set the client info"), commands.push({
        kind: "client",
        send: () => self.client("SETINFO", "LIB-VER", version_1.PACKAGE_VERSION),
        errorHandler: utils_1.noop
      }), commands.push({
        kind: "client",
        send: () => self.client("SETINFO", "LIB-NAME", self.options?.clientInfoTag ? `ioredis(${self.options.clientInfoTag})` : "ioredis"),
        errorHandler: utils_1.noop
      }));
      let himportBinding = (0, HimportCoordinator_1.getHimportBinding)(self);
      if (himportBinding && himportBinding.role !== "replica")
        for (let definition of himportBinding.coordinator.getDefinitions())
          commands.push({
            kind: "himport",
            send: () => himportBinding.coordinator.ensurePrepared(self, definition) ?? Promise.resolve(),
            errorHandler: (err) => self.silentEmit("error", err)
          });
      let maintCommand = (0, maintNotifications_1.getMaintNotificationsHandshakeCommand)(self);
      return maintCommand && commands.push(maintCommand), commands;
    }
    async function sendHandshake(commands, protocol) {
      if (protocol !== 3) {
        await Promise.all(commands.map(({ send, errorHandler: errorHandler2 }) => errorHandler2 ? send().catch(errorHandler2) : send()));
        return;
      }
      let results = await Promise.allSettled(commands.map(({ send }) => send())), helloIndex = commands.findIndex(({ kind }) => kind === "hello"), helloResult = helloIndex === -1 ? void 0 : results[helloIndex];
      if (helloResult?.status === "rejected" && isProtocolNegotiationError(helloResult.reason))
        throw helloResult.reason;
      for (let i = 0; i < results.length; i++) {
        let result = results[i];
        if (result.status === "rejected") {
          let { errorHandler: errorHandler2 } = commands[i];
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
          self.resetCommandQueue(), self.condition.handshake = !0, self.setStatus("connect"), self.dataHandler = new DataHandler_1.default(self, {
            stringNumbers: self.options.stringNumbers,
            replyMapping: self.condition.replyMapping,
            onMaintenanceNotification: self.maintenanceManager?.handle
          });
          let { connectionEpoch } = self;
          (0, HimportCoordinator_1.getHimportBinding)(self)?.coordinator.beginSession(self);
          let isActiveConnect = () => connectionEpoch === self.connectionEpoch && self.status === "connect", finishHandshake = () => isActiveConnect() ? (self.condition.handshake = !1, !0) : !1;
          try {
            await sendHandshake(getHandshakeCommands(self), self.condition.protocol);
          } catch (err) {
            if (!isActiveConnect())
              return;
            if (!isProtocolNegotiationError(err))
              return self.recoverFromFatalError(err, err);
            self.options.replyMapping === "resp3" && console.warn('[WARN] replyMapping "resp3" was requested, but the server does not support RESP3. Replies will use RESP2-compatible shapes until connected to a server that supports RESP3.'), debug("server rejected RESP3, downgrading connection to RESP2"), self.condition.protocol = 2, self.condition.replyMapping = "legacy";
            try {
              await sendHandshake(getHandshakeCommands(self), self.condition.protocol);
            } catch (downgradeErr) {
              return isActiveConnect() ? self.recoverFromFatalError(downgradeErr, downgradeErr) : void 0;
            }
          }
          if (!isActiveConnect())
            return;
          if (!self.options.enableReadyCheck)
            return finishHandshake() ? exports2.readyHandler(self, flushOfflineQueue)() : void 0;
          self._readyCheck(function(err, info) {
            if (isActiveConnect())
              if (err)
                self.recoverFromFatalError(err, err);
              else if (self.connector.check(info)) {
                if (!finishHandshake())
                  return;
                exports2.readyHandler(self, flushOfflineQueue)();
              } else
                self.disconnect(!0);
          });
        } catch (err) {
          self.recoverFromFatalError(err, err);
        }
      };
    }
    exports2.connectHandler = connectHandler;
    function handleAuthError(err) {
      let msg = err.message || "";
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
      let msg = (err.message || "").toUpperCase();
      return msg.includes("NOPROTO") || msg.includes("UNKNOWN COMMAND") && msg.includes("HELLO");
    }
    function abortError(command) {
      let err = new redis_errors_1.AbortError("Command aborted due to connection close");
      return err.command = {
        name: command.name,
        args: Command_1.default.redactSensitiveArgs(command.name, command.args)
      }, err;
    }
    function abortIncompletePipelines(commandQueue) {
      let expectedIndex = 0;
      for (let i = 0; i < commandQueue.length; ) {
        let command = commandQueue.peekAt(i)?.command, pipelineIndex = command.pipelineIndex;
        if ((pipelineIndex === void 0 || pipelineIndex === 0) && (expectedIndex = 0), pipelineIndex !== void 0 && pipelineIndex !== expectedIndex++) {
          commandQueue.remove(i, 1), command.reject(abortError(command));
          continue;
        }
        i++;
      }
    }
    function abortTransactionFragments(commandQueue) {
      for (let i = 0; i < commandQueue.length; ) {
        let command = commandQueue.peekAt(i)?.command;
        if (command.name === "multi")
          break;
        if (command.name === "exec") {
          commandQueue.remove(i, 1), command.reject(abortError(command));
          break;
        }
        command.inTransaction ? (commandQueue.remove(i, 1), command.reject(abortError(command))) : i++;
      }
    }
    function closeHandler(self) {
      return function() {
        let prevStatus = self.status;
        if (self.setStatus("close"), self.socketTimeoutTimer !== void 0 && (clearTimeout(self.socketTimeoutTimer), self.socketTimeoutTimer = void 0), self.commandQueue.length && abortIncompletePipelines(self.commandQueue), self.offlineQueue.length && abortTransactionFragments(self.offlineQueue), prevStatus === "ready" && (self.prevCondition || (self.prevCondition = self.condition), self.commandQueue.length && (self.prevCommandQueue = self.commandQueue)), self.manuallyClosing)
          return self.manuallyClosing = !1, debug("skip reconnecting since the connection is manually closed."), close();
        if (typeof self.options.retryStrategy != "function")
          return debug("skip reconnecting because `retryStrategy` is not a function"), close();
        let retryDelay = self.options.retryStrategy(++self.retryAttempts);
        if (typeof retryDelay != "number")
          return debug("skip reconnecting because `retryStrategy` doesn't return a number"), close();
        debug("reconnect in %sms", retryDelay), self.setStatus("reconnecting", retryDelay), self.reconnectTimeout = setTimeout(function() {
          self.reconnectTimeout = null, self.connect().catch(utils_1.noop);
        }, retryDelay);
        let { maxRetriesPerRequest } = self.options;
        typeof maxRetriesPerRequest == "number" && (maxRetriesPerRequest < 0 ? debug("maxRetriesPerRequest is negative, ignoring...") : self.retryAttempts % (maxRetriesPerRequest + 1) === 0 && (debug("reach maxRetriesPerRequest limitation, flushing command queue..."), self.flushQueue(new errors_1.MaxRetriesPerRequestError(maxRetriesPerRequest))));
      };
      function close() {
        self.setStatus("end"), self.flushQueue(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG));
      }
    }
    exports2.closeHandler = closeHandler;
    function errorHandler(self) {
      return function(error) {
        debug("error: %s", error), self.silentEmit("error", error);
      };
    }
    exports2.errorHandler = errorHandler;
    function readyHandler(self, flushOfflineQueue) {
      return function() {
        if (self.setStatus("ready"), self.retryAttempts = 0, self.options.monitor) {
          self.call("monitor").then(() => self.setStatus("monitoring"), (error) => self.silentEmit("error", error));
          let { sendCommand } = self;
          self.sendCommand = function(command) {
            return Command_1.default.checkFlag("VALID_IN_MONITOR_MODE", command.name) ? sendCommand.call(self, command) : (command.reject(new Error("Connection is in monitoring mode, can't process commands.")), command.promise);
          }, self.once("close", function() {
            delete self.sendCommand;
          });
          return;
        }
        let finalSelect = self.condition.select;
        if (self.prevCondition) {
          let condition = self.prevCondition;
          if (self.prevCondition = null, condition.subscriber && self.options.autoResubscribe) {
            self.condition.select !== finalSelect && (debug("connect to db [%d]", finalSelect), self.select(finalSelect).catch((err) => self.silentEmit("error", err)));
            let subscribeChannels = condition.subscriber.channels("subscribe");
            subscribeChannels.length && (debug("subscribe %d channels", subscribeChannels.length), self.subscribe(subscribeChannels).catch((err) => self.silentEmit("error", err)));
            let psubscribeChannels = condition.subscriber.channels("psubscribe");
            psubscribeChannels.length && (debug("psubscribe %d channels", psubscribeChannels.length), self.psubscribe(psubscribeChannels).catch((err) => self.silentEmit("error", err)));
            let ssubscribeChannels = condition.subscriber.channels("ssubscribe");
            if (ssubscribeChannels.length) {
              debug("ssubscribe %s", ssubscribeChannels.length);
              for (let channel of ssubscribeChannels)
                self.sendCommand(new Command_1.default("ssubscribe", [channel], { replyEncoding: "utf8" })).catch((err) => self.silentEmit("error", err));
            }
          }
        }
        if (self.prevCommandQueue)
          if (self.options.autoResendUnfulfilledCommands)
            for (debug("resend %d unfulfilled commands", self.prevCommandQueue.length); self.prevCommandQueue.length > 0; ) {
              let item = self.prevCommandQueue.shift();
              item.select !== self.condition.select && item.command.name !== "select" && self.select(item.select).catch((err) => self.silentEmit("error", err)), self.sendCommand(item.command, item.stream);
            }
          else {
            for (debug("abort %d unfulfilled commands", self.prevCommandQueue.length); self.prevCommandQueue.length > 0; ) {
              let item = self.prevCommandQueue.shift();
              item.command.reject(abortError(item.command));
            }
            self.prevCommandQueue = null;
          }
        flushOfflineQueue(), self.condition.select !== finalSelect && (debug("connect to db [%d]", finalSelect), self.select(finalSelect).catch((err) => self.silentEmit("error", err)));
      };
    }
    exports2.readyHandler = readyHandler;
  }
});

// node_modules/ioredis/built/redis/RedisOptions.js
var require_RedisOptions = __commonJS({
  "node_modules/ioredis/built/redis/RedisOptions.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.DEFAULT_REDIS_OPTIONS = void 0;
    exports2.DEFAULT_REDIS_OPTIONS = {
      // Connection
      port: 6379,
      host: "localhost",
      family: 0,
      connectTimeout: 1e4,
      disconnectTimeout: 2e3,
      retryStrategy: function(times) {
        let jitter = Math.floor(Math.random() * 200);
        return Math.min(Math.pow(2, times - 1) * 50, 5e3) + jitter;
      },
      keepAlive: 3e4,
      noDelay: !0,
      connectionName: null,
      disableClientInfo: !1,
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
      enableTLSForSentinelMode: !1,
      updateSentinels: !0,
      failoverDetector: !1,
      // Status
      username: null,
      password: null,
      db: 0,
      // Others
      enableOfflineQueue: !0,
      enableReadyCheck: !0,
      autoResubscribe: !0,
      autoResendUnfulfilledCommands: !0,
      lazyConnect: !1,
      keyPrefix: "",
      reconnectOnError: null,
      readOnly: !1,
      stringNumbers: !1,
      protocol: 3,
      replyMapping: "legacy",
      maintNotifications: "auto",
      maintEndpointType: "auto",
      maintRelaxedCommandTimeout: 1e4,
      maintRelaxedSocketTimeout: 1e4,
      maxRetriesPerRequest: 20,
      maxLoadingRetryTime: 1e4,
      enableAutoPipelining: !1,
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.MOVING_WINDOW_MARGIN_MS = exports2.FAILING_OVER_WINDOW_CAP_MS = exports2.MIGRATING_WINDOW_CAP_MS = void 0;
    var utils_1 = require_utils2(), types_1 = require_types(), errors_1 = require_errors2(), debug = (0, utils_1.Debug)("maintenance");
    exports2.MIGRATING_WINDOW_CAP_MS = 600 * 1e3;
    exports2.FAILING_OVER_WINDOW_CAP_MS = 60 * 1e3;
    exports2.MOVING_WINDOW_MARGIN_MS = 2e3;
    var MaintenanceManager = class {
      constructor(connection) {
        this.connection = connection, this.windows = /* @__PURE__ */ new Map(), this.writePause = null, this.movingReconnectTimer = null, this.handle = (notification) => {
          switch (debug("received notification %o", notification), notification.type) {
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
        if (!this.isMaintenanceActive())
          return null;
        let timeout = Math.max(this.connection.options.commandTimeout ?? 0, this.connection.options.maintRelaxedCommandTimeout ?? 0);
        return timeout <= 0 ? null : {
          timeout,
          createTimeoutError: () => new errors_1.CommandTimeoutDuringMaintenanceError(timeout)
        };
      }
      /**
       * The relaxed socket timeout that applies while maintenance is active, or
       * null when the normal timeout applies.
       */
      socketTimeoutPolicy() {
        if (!this.isMaintenanceActive())
          return null;
        let timeout = Math.max(this.connection.options.socketTimeout ?? 0, this.connection.options.maintRelaxedSocketTimeout ?? 0);
        return timeout <= 0 ? null : {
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
        if (this.writePause)
          throw new Error("A connection handoff is already in progress");
        return debug("pause writes for connection handoff"), this.writePause = /* @__PURE__ */ Symbol("sch-handoff");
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
        debug("resume writes after connection handoff"), this.writePause = null, this.connection.flushOfflineQueue();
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
        this.windows.forEach((timer) => clearTimeout(timer)), this.windows.clear(), this.clearMovingReconnectTimer(), this.writePause = null;
      }
      /**
       * Ends maintenance after a connection loss and reports whether its WATCH
       * was lost during maintenance. Redis records that result on the client so
       * a later transaction cannot silently proceed without its optimistic lock.
       */
      handleConnectionClose(watching) {
        let watchInvalidated = watching && this.isMaintenanceActive();
        return this.reset(), watchInvalidated;
      }
      /**
       * A repeated start notification refreshes the window instead of stacking:
       * the server replaces its pending notification, so the latest deadline wins.
       */
      openWindow(type, maxDurationMs) {
        debug("open %s window for up to %dms", type, maxDurationMs);
        let wasActive = this.isMaintenanceActive();
        this.clearTimer(type);
        let timer = setTimeout(() => {
          debug("%s window expired", type), this.windows.delete(type), this.isMaintenanceActive() || this.restoreSocketTimeout();
        }, maxDurationMs);
        timer.unref?.(), this.windows.set(type, timer), wasActive || this.relaxTimeouts();
      }
      closeWindow(type) {
        this.windows.has(type) && (debug("close %s window", type), this.clearTimer(type), this.windows.delete(type), this.isMaintenanceActive() || this.restoreSocketTimeout());
      }
      clearTimer(type) {
        let timer = this.windows.get(type);
        timer && clearTimeout(timer);
      }
      /**
       * MOVING opens a relaxation window like the other notifications and, when
       * the connection shape allows it, starts a Smart Client Handoff to the
       * announced endpoint.
       */
      handleMoving(notification) {
        this.openWindow(types_1.MaintenanceNotificationType.MOVING, notification.timeSeconds * 1e3 + exports2.MOVING_WINDOW_MARGIN_MS), this.clearMovingReconnectTimer();
        let graceMs = notification.timeSeconds * 1e3;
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
        this.performHandoff(notification.endpoint, graceMs);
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
        let delayMs = Math.floor(graceMs / 2);
        debug("MOVING carries no endpoint; scheduling a handoff to the configured endpoint in %dms", delayMs);
        let timer = setTimeout(() => {
          if (this.movingReconnectTimer = null, this.isWritePaused()) {
            debug("a handoff is already in progress; skipping the scheduled one");
            return;
          }
          if (!this.connection.canHandoff()) {
            debug("connection does not support a handoff; relying on the server-side disconnect");
            return;
          }
          let endpoint = this.connection.getConfiguredEndpoint();
          if (!endpoint) {
            debug("no configured endpoint to hand off to; relying on the server-side disconnect");
            return;
          }
          this.performHandoff(endpoint, graceMs - delayMs);
        }, delayMs);
        timer.unref?.(), this.movingReconnectTimer = timer;
      }
      clearMovingReconnectTimer() {
        this.movingReconnectTimer && (clearTimeout(this.movingReconnectTimer), this.movingReconnectTimer = null);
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
        let candidatePromise = this.connection.createCandidate(endpoint);
        try {
          let [candidate] = await this.withGraceDeadline(Promise.all([candidatePromise, this.connection.waitForDrain()]), graceMs);
          if (this.writePause !== token)
            throw new Error("Connection handoff was superseded by a reconnect");
          this.connection.commitHandoff(candidate, endpoint), this.closeWindow(types_1.MaintenanceNotificationType.MOVING), this.resumeWrites(token), debug("connection handoff to %s:%d complete", endpoint.host, endpoint.port);
        } catch (err) {
          debug("connection handoff failed: %s", err), candidatePromise.then((candidate) => candidate.dispose(), () => {
          }), this.resumeWrites(token);
        }
      }
      withGraceDeadline(promise, graceMs) {
        return new Promise((resolve, reject) => {
          let timer = setTimeout(() => {
            reject(new Error(`Connection handoff was not completed within ${graceMs}ms`));
          }, graceMs);
          timer.unref?.(), promise.then((value) => {
            clearTimeout(timer), resolve(value);
          }, (err) => {
            clearTimeout(timer), reject(err);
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
          let policy = this.commandTimeoutPolicy();
          policy && typeof this.connection.options.commandTimeout == "number" && this.connection.extendPendingCommandTimeouts(policy), this.connection.rearmSocketTimeout();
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    var commands_1 = require_built(), events_1 = require("events"), redis_errors_1 = require_redis_errors(), standard_as_callback_1 = require_built2(), cluster_1 = require_cluster(), Command_1 = require_Command(), DataHandler_1 = require_DataHandler(), connectors_1 = require_connectors(), SentinelConnector_1 = require_SentinelConnector(), eventHandler = require_event_handler(), RedisOptions_1 = require_RedisOptions(), ScanStream_1 = require_ScanStream(), transaction_1 = require_transaction(), utils_1 = require_utils2(), errors_1 = require_errors2(), tracing_1 = require_tracing(), applyMixin_1 = require_applyMixin(), Commander_1 = require_Commander(), lodash_1 = require_lodash(), HimportCoordinator_1 = require_HimportCoordinator(), MaintenanceManager_1 = require_MaintenanceManager(), HimportCoordinator_2 = require_HimportCoordinator(), Deque = require_denque(), debug = (0, utils_1.Debug)("redis"), Redis2 = class _Redis extends Commander_1.default {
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
        if (super(), this.status = "wait", this.isCluster = !1, this.maintenanceManager = null, this.isMaintHandoffCandidate = !1, this.staleWatch = !1, this.reconnectTimeout = null, this.connectionEpoch = 0, this.retryAttempts = 0, this.manuallyClosing = !1, this[_a] = !1, this._autoPipelines = /* @__PURE__ */ new Map(), this._runningAutoPipelines = /* @__PURE__ */ new Set(), this.parseOptions(arg1, arg2, arg3), this.maintConfiguredEndpoint = this.resolveMaintConfiguredEndpoint(), events_1.EventEmitter.call(this), this.options.himportFieldsets = (0, HimportCoordinator_2.cloneHimportFieldsets)(this.options.himportFieldsets), this.options.himportFieldsets?.length && (0, HimportCoordinator_1.bindHimportCoordinator)(this, new HimportCoordinator_1.default(this.options.himportFieldsets), "standalone"), this.options.maintNotifications !== "disabled") {
          let redis2 = this;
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
          }), this.on("close", () => {
            this.maintenanceManager.handleConnectionClose(!!this.condition?.watching) && (this.staleWatch = !0);
          });
        }
        this.resetCommandQueue(), this.resetOfflineQueue(), this.options.Connector ? this.connector = new this.options.Connector(this.options) : this.options.sentinels ? this.connector = new SentinelConnector_1.default(this.options) : this.connector = new connectors_1.StandaloneConnector(this.options), this.connector instanceof SentinelConnector_1.default && (this.connector.emitter = this), this.options.scripts && Object.entries(this.options.scripts).forEach(([name, definition]) => {
          this.defineCommand(name, definition);
        }), this.options.lazyConnect ? this.setStatus("wait") : this.connect().catch(lodash_1.noop);
      }
      get autoPipelineQueueSize() {
        let queued = 0;
        for (let pipeline of this._autoPipelines.values())
          queued += pipeline.length;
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
        let promise = (0, tracing_1.traceConnect)(() => this._connect(), () => {
          let { address, port } = this._getServerAddress();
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
          this.status === "end" && (this.retryAttempts = 0, this.manuallyClosing = !1), this.connectionEpoch += 1, this.setStatus("connecting");
          let { options } = this;
          this.condition = {
            select: this.condition?.select ?? options.db,
            auth: options.username ? [options.username, options.password] : options.password,
            subscriber: !1,
            protocol: options.protocol,
            replyMapping: options.protocol === 3 && options.replyMapping === "resp3" ? "resp3" : "legacy",
            handshake: !1,
            watching: !1
          };
          let _this = this;
          (0, standard_as_callback_1.default)(this.connector.connect(function(type, err) {
            _this.silentEmit(type, err);
          }), function(err, stream) {
            if (err) {
              _this.flushQueue(err), _this.silentEmit("error", err), reject(err), _this.setStatus("end");
              return;
            }
            let CONNECT_EVENT = options.tls ? "secureConnect" : "connect";
            if ("sentinels" in options && options.sentinels && !options.enableTLSForSentinelMode && (CONNECT_EVENT = "connect"), _this.stream = stream, options.noDelay && stream.setNoDelay(!0), typeof options.keepAlive == "number" && (stream.connecting ? stream.once(CONNECT_EVENT, () => {
              stream.setKeepAlive(!0, options.keepAlive);
            }) : stream.setKeepAlive(!0, options.keepAlive)), stream.connecting) {
              if (stream.once(CONNECT_EVENT, eventHandler.connectHandler(_this, () => _this.flushOfflineQueue())), options.connectTimeout) {
                let connectTimeoutCleared = !1;
                stream.setTimeout(options.connectTimeout, function() {
                  if (connectTimeoutCleared)
                    return;
                  stream.setTimeout(0), stream.destroy();
                  let err2 = new Error("connect ETIMEDOUT");
                  err2.errorno = "ETIMEDOUT", err2.code = "ETIMEDOUT", err2.syscall = "connect", eventHandler.errorHandler(_this)(err2);
                }), stream.once(CONNECT_EVENT, function() {
                  connectTimeoutCleared = !0, stream.setTimeout(0);
                });
              }
            } else if (stream.destroyed) {
              let firstError = _this.connector.firstError;
              firstError && process.nextTick(() => {
                eventHandler.errorHandler(_this)(firstError);
              }), process.nextTick(eventHandler.closeHandler(_this));
            } else
              process.nextTick(eventHandler.connectHandler(_this, () => _this.flushOfflineQueue()));
            stream.destroyed || (stream.once("error", eventHandler.errorHandler(_this)), stream.once("close", eventHandler.closeHandler(_this)));
            let connectionReadyHandler = function() {
              _this.removeListener("close", connectionCloseHandler), resolve();
            };
            var connectionCloseHandler = function() {
              _this.removeListener("ready", connectionReadyHandler), reject(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG));
            };
            _this.once("ready", connectionReadyHandler), _this.once("close", connectionCloseHandler);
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
      disconnect(reconnect = !1) {
        reconnect || (this.manuallyClosing = !0), this.reconnectTimeout && !reconnect && (clearTimeout(this.reconnectTimeout), this.reconnectTimeout = null), this.status === "reconnecting" && !reconnect ? (this.manuallyClosing = !1, this.setStatus("end"), this.flushQueue(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG))) : this.status === "wait" ? eventHandler.closeHandler(this)() : this.connector.disconnect();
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
        let monitorInstance = this.duplicate({
          monitor: !0,
          lazyConnect: !1,
          himportFieldsets: void 0
        });
        return (0, standard_as_callback_1.default)(new Promise(function(resolve, reject) {
          let monitoring = !1;
          monitorInstance.once("error", (err) => {
            monitoring || monitorInstance.disconnect(), reject(err);
          }), monitorInstance.once("monitoring", function() {
            monitoring = !0, resolve(monitorInstance);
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
        if (command.setReplyContext(this.condition ?? this.options), this.status === "wait" && this.connect().catch(lodash_1.noop), this.status === "end")
          return command.reject(new Error(utils_1.CONNECTION_CLOSED_ERROR_MSG)), command.promise;
        if ((0, utils_1.isResp2SubscriberMode)(this.condition) && !Command_1.default.checkFlag("VALID_IN_SUBSCRIBER_MODE", command.name))
          return command.reject(new Error("Connection in subscriber mode, only subscriber commands may be used")), command.promise;
        if (this.staleWatch && this.isStaleWatchTransaction(command, stream))
          return (!stream || command.name.toLowerCase() === "exec") && this.scrubStaleWatch(), command.reject(new errors_1.WatchError()), command.promise;
        if (typeof this.options.commandTimeout == "number") {
          let policy = this.maintenanceManager?.commandTimeoutPolicy();
          policy ? (command.setTimeout(policy.timeout, policy.createTimeoutError), command.extendTimeout(policy.timeout, policy.createTimeoutError)) : command.setTimeout(this.options.commandTimeout);
        }
        if (!stream && this[HimportCoordinator_1.hasHimportCoordinator] && (0, HimportCoordinator_1.interceptHimportCommand)(this, command, this.status === "ready", () => {
          this.sendCommand(command);
        }))
          return command.promise;
        let blockingTimeout = this.getBlockingTimeoutInMs(command), writable = (
          // While writes are paused for a connection handoff, every command is
          // retained in the offline queue and replayed after the handoff settles.
          !this.maintenanceManager?.isWritePaused() && (this.status === "ready" || // During handshake, only internal handshake commands may bypass the queue.
          !stream && this.status === "connect" && this.condition?.handshake && (Command_1.default.checkFlag("HANDSHAKE_COMMANDS", command.name) || (0, HimportCoordinator_1.isInternalHimportCommand)(command)) || // Before ready, loading-safe commands remain writable after handshake.
          !stream && this.status === "connect" && !this.condition?.handshake && (0, commands_1.exists)(command.name, { caseInsensitive: !0 }) && (0, commands_1.hasFlag)(command.name, "loading", { nameCaseInsensitive: !0 }))
        );
        if (this.stream && this.stream.writable ? this.stream._writableState && this.stream._writableState.ended && (writable = !1) : writable = !1, writable)
          debug.enabled && debug("write command[%s]: %d -> %s(%o)", this._getDescription(), this.condition?.select, command.name, command.args), stream ? "isPipeline" in stream && stream.isPipeline ? stream.write(command.toWritable(stream.destination.redis.stream)) : stream.write(command.toWritable(stream)) : this.stream.write(command.toWritable(this.stream)), this.commandQueue.push({
            command,
            stream,
            select: this.condition.select
          }), this.trackWatchState(command), blockingTimeout !== void 0 && command.setBlockingTimeout(blockingTimeout), Command_1.default.checkFlag("WILL_DISCONNECT", command.name) && (this.manuallyClosing = !0), this.options.socketTimeout !== void 0 && this.socketTimeoutTimer === void 0 && this.setSocketTimeout();
        else {
          if (!this.options.enableOfflineQueue)
            return command.reject(new Error(this.maintenanceManager?.isWritePaused() ? "Command cannot be queued during a connection handoff because enableOfflineQueue is false" : "Stream isn't writeable and enableOfflineQueue options is false")), command.promise;
          if (command.name === "quit" && this.offlineQueue.length === 0)
            return this.disconnect(), command.resolve(Buffer.from("OK")), command.promise;
          if (debug.enabled && debug("queue command[%s]: %d -> %s(%o)", this._getDescription(), this.condition.select, command.name, command.args), this.offlineQueue.push({
            command,
            stream,
            select: this.condition.select
          }), Command_1.default.checkFlag("BLOCKING_COMMANDS", command.name)) {
            let offlineTimeout = this.getConfiguredBlockingTimeout();
            offlineTimeout !== void 0 && command.setBlockingTimeout(offlineTimeout);
          }
        }
        if (command.name.toLowerCase() === "select" && (0, utils_1.isInt)(command.args[0])) {
          let db = parseInt(command.args[0], 10);
          if (this.condition.select !== db) {
            let previousDb = this.condition.select;
            this.condition.select = db, this.emit("select", db), debug("switch to db [%d]", this.condition.select);
            let reject = command.reject;
            command.reject = (err) => {
              err instanceof redis_errors_1.ReplyError && this.condition.select === db && (this.condition.select = previousDb, debug("select %d rejected, back to db [%d]", db, previousDb)), reject(err);
            };
          }
        }
        return !writable || command.isTraced ? command.promise : (command.isTraced = !0, (0, tracing_1.traceCommand)(() => command.promise, () => this._buildCommandContext(command)));
      }
      /**
       * Whether this command belongs to a MULTI/EXEC transaction that must abort
       * because its WATCH was invalidated by a connection handoff. A pipelined
       * batch that wraps MULTI is matched command-by-command so the whole batch
       * is rejected uniformly and nothing reaches the wire; standalone MULTI and
       * EXEC cover the `multi({ pipeline: false })` flow.
       */
      isStaleWatchTransaction(command, stream) {
        if (stream)
          return "isPipeline" in stream && !!stream.containsMulti;
        let name = command.name.toLowerCase();
        return name === "multi" || name === "exec";
      }
      /**
       * Clears an invalidated watch and sends UNWATCH so any watches established
       * after the handoff are dropped too — a retried transaction starts from a
       * pristine watch state.
       */
      scrubStaleWatch() {
        this.staleWatch = !1, this.unwatch().catch(lodash_1.noop);
      }
      /**
       * Mirrors the server-side watch state of the connection a written command
       * leaves behind, so a handoff can tell whether it invalidates a WATCH.
       */
      trackWatchState(command) {
        if (this.condition)
          switch (command.name.toLowerCase()) {
            case "watch":
              command.inTransaction || (this.condition.watching = !0);
              break;
            case "unwatch":
            case "exec":
            case "discard":
            case "reset":
              this.condition.watching = !1, this.staleWatch = !1;
              break;
          }
      }
      getBlockingTimeoutInMs(command) {
        if (!Command_1.default.checkFlag("BLOCKING_COMMANDS", command.name))
          return;
        let configuredTimeout = this.getConfiguredBlockingTimeout();
        if (configuredTimeout === void 0)
          return;
        let timeout = command.extractBlockingTimeout();
        if (typeof timeout == "number")
          return timeout > 0 ? timeout + (this.options.blockingTimeoutGrace ?? RedisOptions_1.DEFAULT_REDIS_OPTIONS.blockingTimeoutGrace) : configuredTimeout;
        if (timeout === null)
          return configuredTimeout;
      }
      getConfiguredBlockingTimeout() {
        if (typeof this.options.blockingTimeout == "number" && this.options.blockingTimeout > 0)
          return this.options.blockingTimeout;
      }
      setSocketTimeout() {
        let stream = this.stream;
        this.armSocketTimeout(), stream.once("data", () => {
          clearTimeout(this.socketTimeoutTimer), this.socketTimeoutTimer = void 0, this.commandQueue.length !== 0 && this.setSocketTimeout();
        });
      }
      /**
       * Arms only the timer, deliberately without registering another "data"
       * listener, so a pending timeout can be rescheduled (e.g. relaxed for
       * maintenance) without stacking listeners in setSocketTimeout().
       */
      armSocketTimeout() {
        let stream = this.stream, policy = this.maintenanceManager?.socketTimeoutPolicy() ?? null, timeout = policy ? policy.timeout : this.options.socketTimeout;
        this.socketTimeoutTimer = setTimeout(() => {
          stream.destroy(policy ? policy.createTimeoutError() : new Error(`Socket timeout. Expecting data, but didn't receive any in ${timeout}ms.`)), this.socketTimeoutTimer = void 0;
        }, timeout);
      }
      /**
       * Extends the deadline of every pending command (written or still queued)
       * so none expires earlier than `timeout` from now. Driven by the
       * maintenance manager when a maintenance window opens.
       */
      extendPendingCommandTimeouts({ timeout, createTimeoutError }) {
        for (let item of this.commandQueue.toArray())
          item.command.extendTimeout?.(timeout, createTimeoutError);
        for (let item of this.offlineQueue.toArray())
          item.command.extendTimeout?.(timeout, createTimeoutError);
      }
      /**
       * Reschedules a pending socket timeout so the next arm picks up the
       * current timeout policy. Driven by the maintenance manager when a
       * maintenance window opens or the last one closes.
       */
      rearmSocketTimeout() {
        this.socketTimeoutTimer !== void 0 && (clearTimeout(this.socketTimeoutTimer), this.socketTimeoutTimer = void 0, this.armSocketTimeout());
      }
      /**
       * Replays the offline queue through sendCommand. Shared by the ready
       * handler after a (re)connect and by the maintenance manager after a
       * handoff write pause is resumed.
       */
      flushOfflineQueue() {
        if (this.maintenanceManager?.isWritePaused() || this.offlineQueue.length === 0)
          return;
        debug("send %d commands in offline queue", this.offlineQueue.length);
        let offlineQueue = this.offlineQueue;
        for (this.resetOfflineQueue(); offlineQueue.length > 0; ) {
          let item = offlineQueue.shift();
          item.select !== this.condition.select && item.command.name !== "select" && this.select(item.select).catch((err) => this.silentEmit("error", err)), this.sendCommand(item.command, item.stream);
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
        if (this.options.sentinels || this.options.Connector || "path" in this.options && this.options.path)
          return null;
        let { host, port } = this.options;
        return typeof host != "string" || typeof port != "number" ? null : { host, port };
      }
      /**
       * Establishes a fully handshaken connection to the given endpoint through
       * a temporary duplicate client. The temporary client keeps owning (and
       * monitoring) the socket until `detachTransport()` is called at the
       * adoption moment, so a failing candidate can never raise an unhandled
       * error event. The temporary client never reconnects on its own.
       */
      async createCandidateConnection(endpoint) {
        if (this.options.sentinels || this.options.Connector || "path" in this.options && this.options.path)
          throw new Error("Connection handoff is only supported for standalone TCP connections");
        let candidate = this.duplicate({
          host: endpoint.host,
          port: endpoint.port,
          // The candidate must land on the database the connection actually
          // uses, which a runtime SELECT may have changed from options.db.
          db: this.condition?.select ?? this.options.db,
          lazyConnect: !0,
          retryStrategy: null,
          reconnectOnError: null,
          himportFieldsets: void 0
        });
        candidate.isMaintHandoffCandidate = !0, candidate.on("error", lodash_1.noop);
        try {
          await candidate.connect();
        } catch (err) {
          throw candidate.disconnect(), err;
        }
        return {
          detachTransport: () => candidate.detachReadyTransport(),
          dispose: () => {
            candidate.status !== "end" && candidate.disconnect();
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
        if (this.status !== "ready" || this.mode !== "normal" || this.commandQueue.length > 0 || this.offlineQueue.length > 0 || !this.condition || !this.dataHandler)
          throw new Error("Only a ready and idle candidate connection can be detached");
        let transport = {
          stream: this.stream,
          connector: this.connector,
          condition: this.condition,
          dataHandler: this.dataHandler
        };
        return this.maintenanceManager?.reset(), transport.stream.removeAllListeners("data"), transport.stream.removeAllListeners("error"), transport.stream.removeAllListeners("close"), this.socketTimeoutTimer !== void 0 && (clearTimeout(this.socketTimeoutTimer), this.socketTimeoutTimer = void 0), this.stream = void 0, this.connector = void 0, this.dataHandler = void 0, this.manuallyClosing = !0, this.setStatus("end"), transport;
      }
      /**
       * Commits a handoff after validating the owner and the ready candidate.
       * Validation precedes detachment so a rejected handoff leaves the candidate
       * owned and disposable. Disposal and installation are synchronous; the
       * offline queue is retained for replay once the caller resumes writes.
       */
      commitHandoff(candidate, endpoint) {
        if (this.status !== "ready")
          throw new Error(`Cannot adopt a transport while the connection is "${this.status}"`);
        if (this.commandQueue.length > 0)
          throw new Error("Cannot adopt a transport while commands are awaiting replies");
        if (!this.canHandoffConnection())
          throw new Error("Connection no longer supports a handoff");
        let transport = candidate.detachTransport();
        this.socketTimeoutTimer !== void 0 && (clearTimeout(this.socketTimeoutTimer), this.socketTimeoutTimer = void 0), this.stream.removeAllListeners("data"), this.stream.removeAllListeners("error"), this.stream.removeAllListeners("close"), this.stream.destroy(), debug("adopt transport %s:%s (epoch %d)", endpoint.host, endpoint.port, this.connectionEpoch + 1), this.condition?.watching && (debug("adopting a transport invalidates an active WATCH"), this.staleWatch = !0), this.stream = transport.stream, this.connector = transport.connector, this.condition = transport.condition, "host" in this.options && (this.options.host = endpoint.host, this.options.port = endpoint.port), this.connectionEpoch += 1, (0, HimportCoordinator_1.getHimportBinding)(this)?.coordinator.beginSession(this), this.dataHandler = transport.dataHandler, transport.stream.once("error", eventHandler.errorHandler(this)), transport.stream.once("close", eventHandler.closeHandler(this)), this.dataHandler.rebind(this, this.maintenanceManager?.handle);
      }
      /**
       * Resolves when every command written to the current connection has
       * received its reply, or rejects when the connection closes first.
       */
      waitForCommandQueueToDrain() {
        return this.commandQueue.length === 0 ? Promise.resolve() : new Promise((resolve, reject) => {
          let onDrained = () => {
            cleanup(), resolve();
          }, onClose = () => {
            cleanup(), reject(new Error("Connection closed while waiting for the command queue"));
          }, cleanup = () => {
            this.removeListener(DataHandler_1.COMMAND_QUEUE_DRAINED, onDrained), this.removeListener("close", onClose);
          };
          this.once(DataHandler_1.COMMAND_QUEUE_DRAINED, onDrained), this.once("close", onClose);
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
        if (!(eventName === "error" && (error = arg, this.status === "end" || this.manuallyClosing && error instanceof Error && (error.message === utils_1.CONNECTION_CLOSED_ERROR_MSG || // @ts-expect-error
        error.syscall === "connect" || // @ts-expect-error
        error.syscall === "read"))))
          return this.listeners(eventName).length > 0 ? this.emit.apply(this, arguments) : (error && error instanceof Error && console.error("[ioredis] Unhandled error event:", error.stack), !1);
      }
      /**
       * @ignore
       */
      recoverFromFatalError(_commandError, err, options) {
        this.flushQueue(err, options), this.silentEmit("error", err), this.disconnect(!0);
      }
      /**
       * @ignore
       */
      handleReconnection(err, item) {
        let needReconnect = !1, ignoreReconnectOnError = Command_1.default.checkFlag("IGNORE_RECONNECT_ON_ERROR", item.command.name) || this.condition?.handshake && Command_1.default.checkFlag("HANDSHAKE_COMMANDS", item.command.name);
        switch (this.options.reconnectOnError && !ignoreReconnectOnError && (needReconnect = this.options.reconnectOnError(err)), needReconnect) {
          case 1:
          case !0:
            this.status !== "reconnecting" && this.disconnect(!0), item.command.reject(err);
            break;
          case 2:
            this.status !== "reconnecting" && this.disconnect(!0), this.condition?.select !== item.select && item.command.name !== "select" && this.select(item.select).catch((err2) => this.silentEmit("error", err2)), this.sendCommand(item.command);
            break;
          default:
            item.command.reject(err);
        }
      }
      /**
       * @ignore
       */
      _getServerAddress() {
        return "path" in this.options && this.options.path ? { address: this.options.path, port: void 0 } : {
          address: "host" in this.options && this.options.host || "localhost",
          port: "port" in this.options && this.options.port || 6379
        };
      }
      _buildCommandContext(command) {
        let { address, port } = this._getServerAddress();
        return {
          command: command.name,
          args: (0, tracing_1.sanitizeArgs)(command.name, command.args),
          database: this.condition?.select ?? this.options.db ?? 0,
          serverAddress: address,
          serverPort: port
        };
      }
      _buildBatchContext(batchSize) {
        let { address, port } = this._getServerAddress();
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
        return "path" in this.options && this.options.path ? description = this.options.path : this.stream && this.stream.remoteAddress && this.stream.remotePort ? description = this.stream.remoteAddress + ":" + this.stream.remotePort : "host" in this.options && this.options.host ? description = this.options.host + ":" + this.options.port : description = "", this.options.connectionName && (description += ` (${this.options.connectionName})`), description;
      }
      resetCommandQueue() {
        this.commandQueue = new Deque();
      }
      resetOfflineQueue() {
        this.offlineQueue = new Deque();
      }
      parseOptions(...args) {
        let options = {}, isTls = !1;
        for (let i = 0; i < args.length; ++i) {
          let arg = args[i];
          if (!(arg === null || typeof arg > "u"))
            if (typeof arg == "object")
              (0, lodash_1.defaults)(options, arg);
            else if (typeof arg == "string")
              (0, lodash_1.defaults)(options, (0, utils_1.parseURL)(arg)), arg.startsWith("rediss://") && (isTls = !0);
            else if (typeof arg == "number")
              options.port = arg;
            else
              throw new Error("Invalid argument " + arg);
        }
        if (isTls && (0, lodash_1.defaults)(options, { tls: !0 }), (0, lodash_1.defaults)(options, _Redis.defaultOptions), typeof options.port == "string" && (options.port = parseInt(options.port, 10)), typeof options.db == "string" && (options.db = parseInt(options.db, 10)), options.replyMapping === "resp3" && options.protocol !== 3)
          throw new Error('The "resp3" replyMapping is only supported with protocol 3');
        this.options = (0, utils_1.resolveTLSProfile)(options);
      }
      /**
       * Change instance's status
       */
      setStatus(status, arg) {
        debug.enabled && debug("status[%s]: %s -> %s", this._getDescription(), this.status || "[empty]", status), this.status = status, process.nextTick(this.emit.bind(this, status, arg));
      }
      createScanStream(command, { key, options = {} }) {
        return new ScanStream_1.default({
          objectMode: !0,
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
          offlineQueue: !0,
          commandQueue: !0
        });
        let item;
        if (options.offlineQueue)
          for (; item = this.offlineQueue.shift(); )
            item.command.reject(error);
        if (options.commandQueue && this.commandQueue.length > 0)
          for (this.stream && this.stream.removeAllListeners("data"); item = this.commandQueue.shift(); )
            item.command.reject(error);
      }
      /**
       * Check whether Redis has finished loading the persistent data and is able to
       * process commands.
       */
      _readyCheck(callback) {
        let _this = this;
        this.info(function(err, res) {
          if (err)
            return err.message && err.message.includes("NOPERM") ? (console.warn(`Skipping the ready check because INFO command fails: "${err.message}". You can disable ready check with "enableReadyCheck". More: https://github.com/luin/ioredis/wiki/Disable-ready-check.`), callback(null, {})) : callback(err);
          if (typeof res != "string")
            return callback(null, res);
          let info = {}, lines = res.split(`\r
`);
          for (let i = 0; i < lines.length; ++i) {
            let [fieldName, ...fieldValueParts] = lines[i].split(":"), fieldValue = fieldValueParts.join(":");
            fieldValue && (info[fieldName] = fieldValue);
          }
          if (!info.loading || info.loading === "0")
            callback(null, info);
          else {
            let loadingEtaMs = (info.loading_eta_seconds || 1) * 1e3, retryTime = _this.options.maxLoadingRetryTime && _this.options.maxLoadingRetryTime < loadingEtaMs ? _this.options.maxLoadingRetryTime : loadingEtaMs;
            debug("Redis server still loading, trying again in " + retryTime + "ms"), setTimeout(function() {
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
    Object.defineProperty(exports2, "__esModule", { value: !0 });
    exports2.print = exports2.ReplyError = exports2.SocketTimeoutDuringMaintenanceError = exports2.MaxRetriesPerRequestError = exports2.CommandTimeoutDuringMaintenanceError = exports2.WatchError = exports2.SentinelIterator = exports2.SentinelConnector = exports2.AbstractConnector = exports2.Pipeline = exports2.ScanStream = exports2.Command = exports2.Cluster = exports2.Redis = exports2.default = void 0;
    exports2 = module2.exports = require_Redis().default;
    var Redis_1 = require_Redis();
    Object.defineProperty(exports2, "default", { enumerable: !0, get: function() {
      return Redis_1.default;
    } });
    var Redis_2 = require_Redis();
    Object.defineProperty(exports2, "Redis", { enumerable: !0, get: function() {
      return Redis_2.default;
    } });
    var cluster_1 = require_cluster();
    Object.defineProperty(exports2, "Cluster", { enumerable: !0, get: function() {
      return cluster_1.default;
    } });
    var Command_1 = require_Command();
    Object.defineProperty(exports2, "Command", { enumerable: !0, get: function() {
      return Command_1.default;
    } });
    var ScanStream_1 = require_ScanStream();
    Object.defineProperty(exports2, "ScanStream", { enumerable: !0, get: function() {
      return ScanStream_1.default;
    } });
    var Pipeline_1 = require_Pipeline();
    Object.defineProperty(exports2, "Pipeline", { enumerable: !0, get: function() {
      return Pipeline_1.default;
    } });
    var AbstractConnector_1 = require_AbstractConnector();
    Object.defineProperty(exports2, "AbstractConnector", { enumerable: !0, get: function() {
      return AbstractConnector_1.default;
    } });
    var SentinelConnector_1 = require_SentinelConnector();
    Object.defineProperty(exports2, "SentinelConnector", { enumerable: !0, get: function() {
      return SentinelConnector_1.default;
    } });
    Object.defineProperty(exports2, "SentinelIterator", { enumerable: !0, get: function() {
      return SentinelConnector_1.SentinelIterator;
    } });
    var errors_1 = require_errors2();
    Object.defineProperty(exports2, "WatchError", { enumerable: !0, get: function() {
      return errors_1.WatchError;
    } });
    Object.defineProperty(exports2, "CommandTimeoutDuringMaintenanceError", { enumerable: !0, get: function() {
      return errors_1.CommandTimeoutDuringMaintenanceError;
    } });
    Object.defineProperty(exports2, "MaxRetriesPerRequestError", { enumerable: !0, get: function() {
      return errors_1.MaxRetriesPerRequestError;
    } });
    Object.defineProperty(exports2, "SocketTimeoutDuringMaintenanceError", { enumerable: !0, get: function() {
      return errors_1.SocketTimeoutDuringMaintenanceError;
    } });
    exports2.ReplyError = require_redis_errors().ReplyError;
    Object.defineProperty(exports2, "Promise", {
      get() {
        return console.warn("ioredis v5 does not support plugging third-party Promise library anymore. Native Promise will be used."), Promise;
      },
      set(_lib) {
        console.warn("ioredis v5 does not support plugging third-party Promise library anymore. Native Promise will be used.");
      }
    });
    function print(err, reply) {
      console.log(err ? "Error: " + err : "Reply: " + reply);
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
      let node2 = { move, variations };
      return suffix && (node2.suffix = suffix), nag && (node2.nag = nag), comment !== null && (node2.comment = comment), node2;
    }
    function lineToTree(...nodes) {
      let [root, ...rest] = nodes, parent = root;
      for (let child of rest)
        child !== null && (parent.variations = [child, ...child.variations], child.variations = [], parent = child);
      return root;
    }
    function pgn(headers, game) {
      if (game.marker && game.marker.comment) {
        let node2 = game.root;
        for (; ; ) {
          let next = node2.variations[0];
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
      C.prototype = parent.prototype, child.prototype = new C();
    }
    function peg$SyntaxError(message, expected, found, location) {
      var self = Error.call(this, message);
      return Object.setPrototypeOf && Object.setPrototypeOf(self, peg$SyntaxError.prototype), self.expected = expected, self.found = found, self.location = location, self.name = "SyntaxError", self;
    }
    peg$subclass(peg$SyntaxError, Error);
    function peg$padEnd(str, targetLength, padString) {
      return padString = padString || " ", str.length > targetLength ? str : (targetLength -= str.length, padString += padString.repeat(targetLength), str + padString.slice(0, targetLength));
    }
    peg$SyntaxError.prototype.format = function(sources) {
      var str = "Error: " + this.message;
      if (this.location) {
        var src = null, k;
        for (k = 0; k < sources.length; k++)
          if (sources[k].source === this.location.source) {
            src = sources[k].text.split(/\r\n|\n|\r/g);
            break;
          }
        var s = this.location.start, offset_s = this.location.source && typeof this.location.source.offset == "function" ? this.location.source.offset(s) : s, loc = this.location.source + ":" + offset_s.line + ":" + offset_s.column;
        if (src) {
          var e2 = this.location.end, filler = peg$padEnd("", offset_s.line.toString().length, " "), line = src[s.line - 1], last = s.line === e2.line ? e2.column : line.length + 1, hatLen = last - s.column || 1;
          str += `
 --> ` + loc + `
` + filler + ` |
` + offset_s.line + " | " + line + `
` + filler + " | " + peg$padEnd("", s.column - 1, " ") + peg$padEnd("", hatLen, "^");
        } else
          str += `
 at ` + loc;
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
        var descriptions = expected2.map(describeExpectation), i, j;
        if (descriptions.sort(), descriptions.length > 0) {
          for (i = 1, j = 1; i < descriptions.length; i++)
            descriptions[i - 1] !== descriptions[i] && (descriptions[j] = descriptions[i], j++);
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
      var peg$FAILED = {}, peg$source = options.grammarSource, peg$startRuleFunctions = { pgn: peg$parsepgn }, peg$startRuleFunction = peg$parsepgn, peg$c0 = "[", peg$c1 = '"', peg$c2 = "]", peg$c3 = ".", peg$c4 = "O-O-O", peg$c5 = "O-O", peg$c6 = "0-0-0", peg$c7 = "0-0", peg$c8 = "$", peg$c9 = "{", peg$c10 = "}", peg$c11 = ";", peg$c12 = "(", peg$c13 = ")", peg$c14 = "1-0", peg$c15 = "0-1", peg$c16 = "1/2-1/2", peg$c17 = "*", peg$r0 = /^[a-zA-Z]/, peg$r1 = /^[^"]/, peg$r2 = /^[0-9]/, peg$r3 = /^[.]/, peg$r4 = /^[a-zA-Z1-8\-=]/, peg$r5 = /^[+#]/, peg$r6 = /^[!?]/, peg$r7 = /^[^}]/, peg$r8 = /^[^\r\n]/, peg$r9 = /^[ \t\r\n]/, peg$e0 = peg$otherExpectation("tag pair"), peg$e1 = peg$literalExpectation("[", !1), peg$e2 = peg$literalExpectation('"', !1), peg$e3 = peg$literalExpectation("]", !1), peg$e4 = peg$otherExpectation("tag name"), peg$e5 = peg$classExpectation([["a", "z"], ["A", "Z"]], !1, !1), peg$e6 = peg$otherExpectation("tag value"), peg$e7 = peg$classExpectation(['"'], !0, !1), peg$e8 = peg$otherExpectation("move number"), peg$e9 = peg$classExpectation([["0", "9"]], !1, !1), peg$e10 = peg$literalExpectation(".", !1), peg$e11 = peg$classExpectation(["."], !1, !1), peg$e12 = peg$otherExpectation("standard algebraic notation"), peg$e13 = peg$literalExpectation("O-O-O", !1), peg$e14 = peg$literalExpectation("O-O", !1), peg$e15 = peg$literalExpectation("0-0-0", !1), peg$e16 = peg$literalExpectation("0-0", !1), peg$e17 = peg$classExpectation([["a", "z"], ["A", "Z"], ["1", "8"], "-", "="], !1, !1), peg$e18 = peg$classExpectation(["+", "#"], !1, !1), peg$e19 = peg$otherExpectation("suffix annotation"), peg$e20 = peg$classExpectation(["!", "?"], !1, !1), peg$e21 = peg$otherExpectation("NAG"), peg$e22 = peg$literalExpectation("$", !1), peg$e23 = peg$otherExpectation("brace comment"), peg$e24 = peg$literalExpectation("{", !1), peg$e25 = peg$classExpectation(["}"], !0, !1), peg$e26 = peg$literalExpectation("}", !1), peg$e27 = peg$otherExpectation("rest of line comment"), peg$e28 = peg$literalExpectation(";", !1), peg$e29 = peg$classExpectation(["\r", `
`], !0, !1), peg$e30 = peg$otherExpectation("variation"), peg$e31 = peg$literalExpectation("(", !1), peg$e32 = peg$literalExpectation(")", !1), peg$e33 = peg$otherExpectation("game termination marker"), peg$e34 = peg$literalExpectation("1-0", !1), peg$e35 = peg$literalExpectation("0-1", !1), peg$e36 = peg$literalExpectation("1/2-1/2", !1), peg$e37 = peg$literalExpectation("*", !1), peg$e38 = peg$otherExpectation("whitespace"), peg$e39 = peg$classExpectation([" ", "	", "\r", `
`], !1, !1), peg$f0 = function(headers, game) {
        return pgn(headers, game);
      }, peg$f1 = function(tagPairs) {
        return Object.fromEntries(tagPairs);
      }, peg$f2 = function(tagName, tagValue) {
        return [tagName, tagValue];
      }, peg$f3 = function(root, marker) {
        return { root, marker };
      }, peg$f4 = function(comment, moves) {
        return lineToTree(rootNode(comment), ...moves.flat());
      }, peg$f5 = function(san, suffix, nag, comment, variations) {
        return node(san, suffix, nag, comment, variations);
      }, peg$f6 = function(nag) {
        return nag;
      }, peg$f7 = function(comment) {
        return comment.replace(/[\r\n]+/g, " ");
      }, peg$f8 = function(comment) {
        return comment.trim();
      }, peg$f9 = function(line) {
        return line;
      }, peg$f10 = function(result, comment) {
        return { result, comment };
      }, peg$currPos = options.peg$currPos | 0, peg$posDetailsCache = [{ line: 1, column: 1 }], peg$maxFailPos = peg$currPos, peg$maxFailExpected = options.peg$maxFailExpected || [], peg$silentFails = options.peg$silentFails | 0, peg$result;
      if (options.startRule) {
        if (!(options.startRule in peg$startRuleFunctions))
          throw new Error(`Can't start parsing from rule "` + options.startRule + '".');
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
        var details = peg$posDetailsCache[pos], p;
        if (details)
          return details;
        if (pos >= peg$posDetailsCache.length)
          p = peg$posDetailsCache.length - 1;
        else
          for (p = pos; !peg$posDetailsCache[--p]; )
            ;
        for (details = peg$posDetailsCache[p], details = {
          line: details.line,
          column: details.column
        }; p < pos; )
          input.charCodeAt(p) === 10 ? (details.line++, details.column = 1) : details.column++, p++;
        return peg$posDetailsCache[pos] = details, details;
      }
      function peg$computeLocation(startPos, endPos, offset) {
        var startPosDetails = peg$computePosDetails(startPos), endPosDetails = peg$computePosDetails(endPos), res = {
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
        peg$currPos < peg$maxFailPos || (peg$currPos > peg$maxFailPos && (peg$maxFailPos = peg$currPos, peg$maxFailExpected = []), peg$maxFailExpected.push(expected));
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
        return s0 = peg$currPos, s1 = peg$parsetagPairSection(), s2 = peg$parsemoveTextSection(), s0 = peg$f0(s1, s2), s0;
      }
      function peg$parsetagPairSection() {
        var s0, s1, s2;
        for (s0 = peg$currPos, s1 = [], s2 = peg$parsetagPair(); s2 !== peg$FAILED; )
          s1.push(s2), s2 = peg$parsetagPair();
        return s2 = peg$parse_(), s0 = peg$f1(s1), s0;
      }
      function peg$parsetagPair() {
        var s0, s2, s4, s6, s7, s8, s10;
        return peg$silentFails++, s0 = peg$currPos, peg$parse_(), input.charCodeAt(peg$currPos) === 91 ? (s2 = peg$c0, peg$currPos++) : (s2 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e1)), s2 !== peg$FAILED ? (peg$parse_(), s4 = peg$parsetagName(), s4 !== peg$FAILED ? (peg$parse_(), input.charCodeAt(peg$currPos) === 34 ? (s6 = peg$c1, peg$currPos++) : (s6 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e2)), s6 !== peg$FAILED ? (s7 = peg$parsetagValue(), input.charCodeAt(peg$currPos) === 34 ? (s8 = peg$c1, peg$currPos++) : (s8 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e2)), s8 !== peg$FAILED ? (peg$parse_(), input.charCodeAt(peg$currPos) === 93 ? (s10 = peg$c2, peg$currPos++) : (s10 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e3)), s10 !== peg$FAILED ? s0 = peg$f2(s4, s7) : (peg$currPos = s0, s0 = peg$FAILED)) : (peg$currPos = s0, s0 = peg$FAILED)) : (peg$currPos = s0, s0 = peg$FAILED)) : (peg$currPos = s0, s0 = peg$FAILED)) : (peg$currPos = s0, s0 = peg$FAILED), peg$silentFails--, s0 === peg$FAILED && peg$silentFails === 0 && peg$fail(peg$e0), s0;
      }
      function peg$parsetagName() {
        var s0, s1, s2;
        if (peg$silentFails++, s0 = peg$currPos, s1 = [], s2 = input.charAt(peg$currPos), peg$r0.test(s2) ? peg$currPos++ : (s2 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e5)), s2 !== peg$FAILED)
          for (; s2 !== peg$FAILED; )
            s1.push(s2), s2 = input.charAt(peg$currPos), peg$r0.test(s2) ? peg$currPos++ : (s2 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e5));
        else
          s1 = peg$FAILED;
        return s1 !== peg$FAILED ? s0 = input.substring(s0, peg$currPos) : s0 = s1, peg$silentFails--, s0 === peg$FAILED && (s1 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e4)), s0;
      }
      function peg$parsetagValue() {
        var s0, s1, s2;
        for (peg$silentFails++, s0 = peg$currPos, s1 = [], s2 = input.charAt(peg$currPos), peg$r1.test(s2) ? peg$currPos++ : (s2 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e7)); s2 !== peg$FAILED; )
          s1.push(s2), s2 = input.charAt(peg$currPos), peg$r1.test(s2) ? peg$currPos++ : (s2 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e7));
        return s0 = input.substring(s0, peg$currPos), peg$silentFails--, s1 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e6), s0;
      }
      function peg$parsemoveTextSection() {
        var s0, s1, s3;
        return s0 = peg$currPos, s1 = peg$parseline(), peg$parse_(), s3 = peg$parsegameTerminationMarker(), s3 === peg$FAILED && (s3 = null), peg$parse_(), s0 = peg$f3(s1, s3), s0;
      }
      function peg$parseline() {
        var s0, s1, s2, s3;
        for (s0 = peg$currPos, s1 = peg$parsecomment(), s1 === peg$FAILED && (s1 = null), s2 = [], s3 = peg$parsemove(); s3 !== peg$FAILED; )
          s2.push(s3), s3 = peg$parsemove();
        return s0 = peg$f4(s1, s2), s0;
      }
      function peg$parsemove() {
        var s0, s4, s5, s6, s7, s8, s9, s10;
        if (s0 = peg$currPos, peg$parse_(), peg$parsemoveNumber(), peg$parse_(), s4 = peg$parsesan(), s4 !== peg$FAILED) {
          for (s5 = peg$parsesuffixAnnotation(), s5 === peg$FAILED && (s5 = null), s6 = [], s7 = peg$parsenag(); s7 !== peg$FAILED; )
            s6.push(s7), s7 = peg$parsenag();
          for (s7 = peg$parse_(), s8 = peg$parsecomment(), s8 === peg$FAILED && (s8 = null), s9 = [], s10 = peg$parsevariation(); s10 !== peg$FAILED; )
            s9.push(s10), s10 = peg$parsevariation();
          s0 = peg$f5(s4, s5, s6, s8, s9);
        } else
          peg$currPos = s0, s0 = peg$FAILED;
        return s0;
      }
      function peg$parsemoveNumber() {
        var s0, s1, s2, s3, s4, s5;
        for (peg$silentFails++, s0 = peg$currPos, s1 = [], s2 = input.charAt(peg$currPos), peg$r2.test(s2) ? peg$currPos++ : (s2 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e9)); s2 !== peg$FAILED; )
          s1.push(s2), s2 = input.charAt(peg$currPos), peg$r2.test(s2) ? peg$currPos++ : (s2 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e9));
        if (input.charCodeAt(peg$currPos) === 46 ? (s2 = peg$c3, peg$currPos++) : (s2 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e10)), s2 !== peg$FAILED) {
          for (s3 = peg$parse_(), s4 = [], s5 = input.charAt(peg$currPos), peg$r3.test(s5) ? peg$currPos++ : (s5 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e11)); s5 !== peg$FAILED; )
            s4.push(s5), s5 = input.charAt(peg$currPos), peg$r3.test(s5) ? peg$currPos++ : (s5 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e11));
          s1 = [s1, s2, s3, s4], s0 = s1;
        } else
          peg$currPos = s0, s0 = peg$FAILED;
        return peg$silentFails--, s0 === peg$FAILED && (s1 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e8)), s0;
      }
      function peg$parsesan() {
        var s0, s1, s2, s3, s4, s5;
        if (peg$silentFails++, s0 = peg$currPos, s1 = peg$currPos, input.substr(peg$currPos, 5) === peg$c4 ? (s2 = peg$c4, peg$currPos += 5) : (s2 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e13)), s2 === peg$FAILED && (input.substr(peg$currPos, 3) === peg$c5 ? (s2 = peg$c5, peg$currPos += 3) : (s2 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e14)), s2 === peg$FAILED && (input.substr(peg$currPos, 5) === peg$c6 ? (s2 = peg$c6, peg$currPos += 5) : (s2 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e15)), s2 === peg$FAILED && (input.substr(peg$currPos, 3) === peg$c7 ? (s2 = peg$c7, peg$currPos += 3) : (s2 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e16)), s2 === peg$FAILED))))
          if (s2 = peg$currPos, s3 = input.charAt(peg$currPos), peg$r0.test(s3) ? peg$currPos++ : (s3 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e5)), s3 !== peg$FAILED) {
            if (s4 = [], s5 = input.charAt(peg$currPos), peg$r4.test(s5) ? peg$currPos++ : (s5 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e17)), s5 !== peg$FAILED)
              for (; s5 !== peg$FAILED; )
                s4.push(s5), s5 = input.charAt(peg$currPos), peg$r4.test(s5) ? peg$currPos++ : (s5 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e17));
            else
              s4 = peg$FAILED;
            s4 !== peg$FAILED ? (s3 = [s3, s4], s2 = s3) : (peg$currPos = s2, s2 = peg$FAILED);
          } else
            peg$currPos = s2, s2 = peg$FAILED;
        return s2 !== peg$FAILED ? (s3 = input.charAt(peg$currPos), peg$r5.test(s3) ? peg$currPos++ : (s3 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e18)), s3 === peg$FAILED && (s3 = null), s2 = [s2, s3], s1 = s2) : (peg$currPos = s1, s1 = peg$FAILED), s1 !== peg$FAILED ? s0 = input.substring(s0, peg$currPos) : s0 = s1, peg$silentFails--, s0 === peg$FAILED && (s1 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e12)), s0;
      }
      function peg$parsesuffixAnnotation() {
        var s0, s1, s2;
        for (peg$silentFails++, s0 = peg$currPos, s1 = [], s2 = input.charAt(peg$currPos), peg$r6.test(s2) ? peg$currPos++ : (s2 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e20)); s2 !== peg$FAILED; )
          s1.push(s2), s1.length >= 2 ? s2 = peg$FAILED : (s2 = input.charAt(peg$currPos), peg$r6.test(s2) ? peg$currPos++ : (s2 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e20)));
        return s1.length < 1 ? (peg$currPos = s0, s0 = peg$FAILED) : s0 = s1, peg$silentFails--, s0 === peg$FAILED && (s1 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e19)), s0;
      }
      function peg$parsenag() {
        var s0, s2, s3, s4, s5;
        if (peg$silentFails++, s0 = peg$currPos, peg$parse_(), input.charCodeAt(peg$currPos) === 36 ? (s2 = peg$c8, peg$currPos++) : (s2 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e22)), s2 !== peg$FAILED) {
          if (s3 = peg$currPos, s4 = [], s5 = input.charAt(peg$currPos), peg$r2.test(s5) ? peg$currPos++ : (s5 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e9)), s5 !== peg$FAILED)
            for (; s5 !== peg$FAILED; )
              s4.push(s5), s5 = input.charAt(peg$currPos), peg$r2.test(s5) ? peg$currPos++ : (s5 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e9));
          else
            s4 = peg$FAILED;
          s4 !== peg$FAILED ? s3 = input.substring(s3, peg$currPos) : s3 = s4, s3 !== peg$FAILED ? s0 = peg$f6(s3) : (peg$currPos = s0, s0 = peg$FAILED);
        } else
          peg$currPos = s0, s0 = peg$FAILED;
        return peg$silentFails--, s0 === peg$FAILED && peg$silentFails === 0 && peg$fail(peg$e21), s0;
      }
      function peg$parsecomment() {
        var s0;
        return s0 = peg$parsebraceComment(), s0 === peg$FAILED && (s0 = peg$parserestOfLineComment()), s0;
      }
      function peg$parsebraceComment() {
        var s0, s1, s2, s3, s4;
        if (peg$silentFails++, s0 = peg$currPos, input.charCodeAt(peg$currPos) === 123 ? (s1 = peg$c9, peg$currPos++) : (s1 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e24)), s1 !== peg$FAILED) {
          for (s2 = peg$currPos, s3 = [], s4 = input.charAt(peg$currPos), peg$r7.test(s4) ? peg$currPos++ : (s4 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e25)); s4 !== peg$FAILED; )
            s3.push(s4), s4 = input.charAt(peg$currPos), peg$r7.test(s4) ? peg$currPos++ : (s4 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e25));
          s2 = input.substring(s2, peg$currPos), input.charCodeAt(peg$currPos) === 125 ? (s3 = peg$c10, peg$currPos++) : (s3 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e26)), s3 !== peg$FAILED ? s0 = peg$f7(s2) : (peg$currPos = s0, s0 = peg$FAILED);
        } else
          peg$currPos = s0, s0 = peg$FAILED;
        return peg$silentFails--, s0 === peg$FAILED && (s1 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e23)), s0;
      }
      function peg$parserestOfLineComment() {
        var s0, s1, s2, s3, s4;
        if (peg$silentFails++, s0 = peg$currPos, input.charCodeAt(peg$currPos) === 59 ? (s1 = peg$c11, peg$currPos++) : (s1 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e28)), s1 !== peg$FAILED) {
          for (s2 = peg$currPos, s3 = [], s4 = input.charAt(peg$currPos), peg$r8.test(s4) ? peg$currPos++ : (s4 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e29)); s4 !== peg$FAILED; )
            s3.push(s4), s4 = input.charAt(peg$currPos), peg$r8.test(s4) ? peg$currPos++ : (s4 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e29));
          s2 = input.substring(s2, peg$currPos), s0 = peg$f8(s2);
        } else
          peg$currPos = s0, s0 = peg$FAILED;
        return peg$silentFails--, s0 === peg$FAILED && (s1 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e27)), s0;
      }
      function peg$parsevariation() {
        var s0, s2, s3, s5;
        return peg$silentFails++, s0 = peg$currPos, peg$parse_(), input.charCodeAt(peg$currPos) === 40 ? (s2 = peg$c12, peg$currPos++) : (s2 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e31)), s2 !== peg$FAILED ? (s3 = peg$parseline(), s3 !== peg$FAILED ? (peg$parse_(), input.charCodeAt(peg$currPos) === 41 ? (s5 = peg$c13, peg$currPos++) : (s5 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e32)), s5 !== peg$FAILED ? s0 = peg$f9(s3) : (peg$currPos = s0, s0 = peg$FAILED)) : (peg$currPos = s0, s0 = peg$FAILED)) : (peg$currPos = s0, s0 = peg$FAILED), peg$silentFails--, s0 === peg$FAILED && peg$silentFails === 0 && peg$fail(peg$e30), s0;
      }
      function peg$parsegameTerminationMarker() {
        var s0, s1, s3;
        return peg$silentFails++, s0 = peg$currPos, input.substr(peg$currPos, 3) === peg$c14 ? (s1 = peg$c14, peg$currPos += 3) : (s1 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e34)), s1 === peg$FAILED && (input.substr(peg$currPos, 3) === peg$c15 ? (s1 = peg$c15, peg$currPos += 3) : (s1 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e35)), s1 === peg$FAILED && (input.substr(peg$currPos, 7) === peg$c16 ? (s1 = peg$c16, peg$currPos += 7) : (s1 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e36)), s1 === peg$FAILED && (input.charCodeAt(peg$currPos) === 42 ? (s1 = peg$c17, peg$currPos++) : (s1 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e37))))), s1 !== peg$FAILED ? (peg$parse_(), s3 = peg$parsecomment(), s3 === peg$FAILED && (s3 = null), s0 = peg$f10(s1, s3)) : (peg$currPos = s0, s0 = peg$FAILED), peg$silentFails--, s0 === peg$FAILED && (s1 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e33)), s0;
      }
      function peg$parse_() {
        var s0, s1;
        for (peg$silentFails++, s0 = [], s1 = input.charAt(peg$currPos), peg$r9.test(s1) ? peg$currPos++ : (s1 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e39)); s1 !== peg$FAILED; )
          s0.push(s1), s1 = input.charAt(peg$currPos), peg$r9.test(s1) ? peg$currPos++ : (s1 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e39));
        return peg$silentFails--, s1 = peg$FAILED, peg$silentFails === 0 && peg$fail(peg$e38), s0;
      }
      if (peg$result = peg$startRuleFunction(), options.peg$library)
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
      if (peg$result !== peg$FAILED && peg$currPos === input.length)
        return peg$result;
      throw peg$result !== peg$FAILED && peg$currPos < input.length && peg$fail(peg$endExpectation()), peg$buildStructuredError(
        peg$maxFailExpected,
        peg$maxFailPos < input.length ? input.charAt(peg$maxFailPos) : null,
        peg$maxFailPos < input.length ? peg$computeLocation(peg$maxFailPos, peg$maxFailPos + 1) : peg$computeLocation(peg$maxFailPos, peg$maxFailPos)
      );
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
        let s0 = BigInt(state & MASK64), s1 = BigInt(state >> 64n & MASK64), result = wrappingMul(rotl(wrappingMul(s0, 5n), 7n), 9n);
        return s1 ^= s0, s0 = (rotl(s0, 24n) ^ s1 ^ s1 << 16n) & MASK64, s1 = rotl(s1, 37n), state = s1 << 64n | s0, result;
      };
    }
    var rand = xoroshiro128(0xa187eb39cdcaed8f31c4b365b102e01en), PIECE_KEYS = Array.from({ length: 2 }, () => Array.from({ length: 6 }, () => Array.from({ length: 128 }, () => rand()))), EP_KEYS = Array.from({ length: 8 }, () => rand()), CASTLING_KEYS = Array.from({ length: 16 }, () => rand()), SIDE_KEY = rand(), WHITE = "w", BLACK = "b", PAWN = "p", KNIGHT = "n", BISHOP = "b", ROOK = "r", QUEEN = "q", KING = "k", DEFAULT_POSITION = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", Move = class {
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
        let { color, piece, from, to, flags, captured, promotion } = internal, fromAlgebraic = algebraic(from), toAlgebraic = algebraic(to);
        this.color = color, this.piece = piece, this.from = fromAlgebraic, this.to = toAlgebraic, this.san = chess._moveToSan(internal, chess._moves({ legal: !0 })), this.lan = fromAlgebraic + toAlgebraic, this.before = chess.fen(), chess._makeMove(internal), this.after = chess.fen(), chess._undoMove(), this.flags = "";
        for (let flag in BITS)
          BITS[flag] & flags && (this.flags += FLAGS[flag]);
        captured && (this.captured = captured), promotion && (this.promotion = promotion, this.lan += promotion);
      }
      isCapture() {
        return this.flags.indexOf(FLAGS.CAPTURE) > -1;
      }
      isPromotion() {
        return this.flags.indexOf(FLAGS.PROMOTION) > -1;
      }
      isEnPassant() {
        return this.flags.indexOf(FLAGS.EP_CAPTURE) > -1;
      }
      isKingsideCastle() {
        return this.flags.indexOf(FLAGS.KSIDE_CASTLE) > -1;
      }
      isQueensideCastle() {
        return this.flags.indexOf(FLAGS.QSIDE_CASTLE) > -1;
      }
      isBigPawn() {
        return this.flags.indexOf(FLAGS.BIG_PAWN) > -1;
      }
    }, EMPTY = -1, FLAGS = {
      NORMAL: "n",
      CAPTURE: "c",
      BIG_PAWN: "b",
      EP_CAPTURE: "e",
      PROMOTION: "p",
      KSIDE_CASTLE: "k",
      QSIDE_CASTLE: "q",
      NULL_MOVE: "-"
    }, SQUARES = [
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
    ], BITS = {
      NORMAL: 1,
      CAPTURE: 2,
      BIG_PAWN: 4,
      EP_CAPTURE: 8,
      PROMOTION: 16,
      KSIDE_CASTLE: 32,
      QSIDE_CASTLE: 64,
      NULL_MOVE: 128
    }, SEVEN_TAG_ROSTER = {
      Event: "?",
      Site: "?",
      Date: "????.??.??",
      Round: "?",
      White: "?",
      Black: "?",
      Result: "*"
    }, SUPLEMENTAL_TAGS = {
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
    }, HEADER_TEMPLATE = {
      ...SEVEN_TAG_ROSTER,
      ...SUPLEMENTAL_TAGS
    }, Ox88 = {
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
    }, PAWN_OFFSETS = {
      b: [16, 32, 17, 15],
      w: [-16, -32, -17, -15]
    }, PIECE_OFFSETS = {
      n: [-18, -33, -31, -14, 18, 33, 31, 14],
      b: [-17, -15, 17, 15],
      r: [-16, 1, 16, -1],
      q: [-17, -16, -15, 1, 17, 16, 15, -1],
      k: [-17, -16, -15, 1, 17, 16, 15, -1]
    }, ATTACKS = [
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
    ], RAYS = [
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
    ], PIECE_MASKS = { p: 1, n: 2, b: 4, r: 8, q: 16, k: 32 }, SYMBOLS = "pnbrqkPNBRQK", PROMOTIONS = [KNIGHT, BISHOP, ROOK, QUEEN], RANK_1 = 7, RANK_2 = 6, RANK_7 = 1, RANK_8 = 0, SIDES = {
      [KING]: BITS.KSIDE_CASTLE,
      [QUEEN]: BITS.QSIDE_CASTLE
    }, ROOKS = {
      w: [
        { square: Ox88.a1, flag: BITS.QSIDE_CASTLE },
        { square: Ox88.h1, flag: BITS.KSIDE_CASTLE }
      ],
      b: [
        { square: Ox88.a8, flag: BITS.QSIDE_CASTLE },
        { square: Ox88.h8, flag: BITS.KSIDE_CASTLE }
      ]
    }, SECOND_RANK = { b: RANK_7, w: RANK_2 }, SAN_NULLMOVE = "--";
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
      let f = file(square), r = rank(square);
      return "abcdefgh".substring(f, f + 1) + "87654321".substring(r, r + 1);
    }
    function swapColor(color) {
      return color === WHITE ? BLACK : WHITE;
    }
    function validateFen(fen) {
      let tokens = fen.split(/\s+/);
      if (tokens.length !== 6)
        return {
          ok: !1,
          error: "Invalid FEN: must contain six space-delimited fields"
        };
      let moveNumber = parseInt(tokens[5], 10);
      if (isNaN(moveNumber) || moveNumber <= 0)
        return {
          ok: !1,
          error: "Invalid FEN: move number must be a positive integer"
        };
      let halfMoves = parseInt(tokens[4], 10);
      if (isNaN(halfMoves) || halfMoves < 0)
        return {
          ok: !1,
          error: "Invalid FEN: half move counter number must be a non-negative integer"
        };
      if (!/^(-|[abcdefgh][36])$/.test(tokens[3]))
        return { ok: !1, error: "Invalid FEN: en-passant square is invalid" };
      if (/[^kKqQ-]/.test(tokens[2]))
        return { ok: !1, error: "Invalid FEN: castling availability is invalid" };
      if (!/^(w|b)$/.test(tokens[1]))
        return { ok: !1, error: "Invalid FEN: side-to-move is invalid" };
      let rows = tokens[0].split("/");
      if (rows.length !== 8)
        return {
          ok: !1,
          error: "Invalid FEN: piece data does not contain 8 '/'-delimited rows"
        };
      for (let i = 0; i < rows.length; i++) {
        let sumFields = 0, previousWasNumber = !1;
        for (let k = 0; k < rows[i].length; k++)
          if (isDigit(rows[i][k])) {
            if (previousWasNumber)
              return {
                ok: !1,
                error: "Invalid FEN: piece data is invalid (consecutive number)"
              };
            sumFields += parseInt(rows[i][k], 10), previousWasNumber = !0;
          } else {
            if (!/^[prnbqkPRNBQK]$/.test(rows[i][k]))
              return {
                ok: !1,
                error: "Invalid FEN: piece data is invalid (invalid piece)"
              };
            sumFields += 1, previousWasNumber = !1;
          }
        if (sumFields !== 8)
          return {
            ok: !1,
            error: "Invalid FEN: piece data is invalid (too many squares in rank)"
          };
      }
      if (tokens[3][1] == "3" && tokens[1] == "w" || tokens[3][1] == "6" && tokens[1] == "b")
        return { ok: !1, error: "Invalid FEN: illegal en-passant square" };
      let kings = [
        { color: "white", regex: /K/g },
        { color: "black", regex: /k/g }
      ];
      for (let { color, regex } of kings) {
        if (!regex.test(tokens[0]))
          return { ok: !1, error: `Invalid FEN: missing ${color} king` };
        if ((tokens[0].match(regex) || []).length > 1)
          return { ok: !1, error: `Invalid FEN: too many ${color} kings` };
      }
      return Array.from(rows[0] + rows[7]).some((char) => char.toUpperCase() === "P") ? {
        ok: !1,
        error: "Invalid FEN: some pawns are on the edge rows"
      } : { ok: !0 };
    }
    function getDisambiguator(move, moves) {
      let from = move.from, to = move.to, piece = move.piece, ambiguities = 0, sameRank = 0, sameFile = 0;
      for (let i = 0, len = moves.length; i < len; i++) {
        let ambigFrom = moves[i].from, ambigTo = moves[i].to, ambigPiece = moves[i].piece;
        piece === ambigPiece && from !== ambigFrom && to === ambigTo && (ambiguities++, rank(from) === rank(ambigFrom) && sameRank++, file(from) === file(ambigFrom) && sameFile++);
      }
      return ambiguities > 0 ? sameRank > 0 && sameFile > 0 ? algebraic(from) : sameFile > 0 ? algebraic(from).charAt(1) : algebraic(from).charAt(0) : "";
    }
    function addMove(moves, color, from, to, piece, captured = void 0, flags = BITS.NORMAL) {
      let r = rank(to);
      if (piece === PAWN && (r === RANK_1 || r === RANK_8))
        for (let i = 0; i < PROMOTIONS.length; i++) {
          let promotion = PROMOTIONS[i];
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
      else
        moves.push({
          color,
          from,
          to,
          piece,
          captured,
          flags
        });
    }
    function inferPieceType(san) {
      let pieceType = san.charAt(0);
      return pieceType >= "a" && pieceType <= "h" ? san.match(/[a-h]\d.*[a-h]\d/) ? void 0 : PAWN : (pieceType = pieceType.toLowerCase(), pieceType === "o" ? KING : pieceType);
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
      constructor(fen = DEFAULT_POSITION, { skipValidation = !1 } = {}) {
        this.load(fen, { skipValidation });
      }
      clear({ preserveHeaders = !1 } = {}) {
        this._board = new Array(128), this._kings = { w: EMPTY, b: EMPTY }, this._turn = WHITE, this._castling = { w: 0, b: 0 }, this._epSquare = EMPTY, this._halfMoves = 0, this._moveNumber = 1, this._history = [], this._comments = {}, this._header = preserveHeaders ? this._header : { ...HEADER_TEMPLATE }, this._hash = this._computeHash(), this._positionCount = /* @__PURE__ */ new Map(), this._header.SetUp = null, this._header.FEN = null;
      }
      load(fen, { skipValidation = !1, preserveHeaders = !1 } = {}) {
        let tokens = fen.split(/\s+/);
        if (tokens.length >= 2 && tokens.length < 6) {
          let adjustments = ["-", "-", "0", "1"];
          fen = tokens.concat(adjustments.slice(-(6 - tokens.length))).join(" ");
        }
        if (tokens = fen.split(/\s+/), !skipValidation) {
          let { ok, error } = validateFen(fen);
          if (!ok)
            throw new Error(error);
        }
        let position = tokens[0], square = 0;
        this.clear({ preserveHeaders });
        for (let i = 0; i < position.length; i++) {
          let piece = position.charAt(i);
          if (piece === "/")
            square += 8;
          else if (isDigit(piece))
            square += parseInt(piece, 10);
          else {
            let color = piece < "a" ? WHITE : BLACK;
            this._put({ type: piece.toLowerCase(), color }, algebraic(square)), square++;
          }
        }
        this._turn = tokens[1], tokens[2].indexOf("K") > -1 && (this._castling.w |= BITS.KSIDE_CASTLE), tokens[2].indexOf("Q") > -1 && (this._castling.w |= BITS.QSIDE_CASTLE), tokens[2].indexOf("k") > -1 && (this._castling.b |= BITS.KSIDE_CASTLE), tokens[2].indexOf("q") > -1 && (this._castling.b |= BITS.QSIDE_CASTLE), this._epSquare = tokens[3] === "-" ? EMPTY : Ox88[tokens[3]], this._halfMoves = parseInt(tokens[4], 10), this._moveNumber = parseInt(tokens[5], 10), this._hash = this._computeHash(), this._updateSetup(fen), this._incPositionCount();
      }
      fen({ forceEnpassantSquare = !1 } = {}) {
        let empty = 0, fen = "";
        for (let i = Ox88.a8; i <= Ox88.h1; i++) {
          if (this._board[i]) {
            empty > 0 && (fen += empty, empty = 0);
            let { color, type: piece } = this._board[i];
            fen += color === WHITE ? piece.toUpperCase() : piece.toLowerCase();
          } else
            empty++;
          i + 1 & 136 && (empty > 0 && (fen += empty), i !== Ox88.h1 && (fen += "/"), empty = 0, i += 8);
        }
        let castling = "";
        this._castling[WHITE] & BITS.KSIDE_CASTLE && (castling += "K"), this._castling[WHITE] & BITS.QSIDE_CASTLE && (castling += "Q"), this._castling[BLACK] & BITS.KSIDE_CASTLE && (castling += "k"), this._castling[BLACK] & BITS.QSIDE_CASTLE && (castling += "q"), castling = castling || "-";
        let epSquare = "-";
        if (this._epSquare !== EMPTY)
          if (forceEnpassantSquare)
            epSquare = algebraic(this._epSquare);
          else {
            let bigPawnSquare = this._epSquare + (this._turn === WHITE ? 16 : -16), squares = [bigPawnSquare + 1, bigPawnSquare - 1];
            for (let square of squares) {
              if (square & 136)
                continue;
              let color = this._turn;
              if (this._board[square]?.color === color && this._board[square]?.type === PAWN) {
                this._makeMove({
                  color,
                  from: square,
                  to: this._epSquare,
                  piece: PAWN,
                  captured: PAWN,
                  flags: BITS.EP_CAPTURE
                });
                let isLegal = !this._isKingAttacked(color);
                if (this._undoMove(), isLegal) {
                  epSquare = algebraic(this._epSquare);
                  break;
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
        if (!this._board[i])
          return 0n;
        let { color, type } = this._board[i], colorIndex = {
          w: 0,
          b: 1
        }[color], typeIndex = {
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
        let index = this._castling.w >> 5 | this._castling.b >> 3;
        return CASTLING_KEYS[index];
      }
      _computeHash() {
        let hash2 = 0n;
        for (let i = Ox88.a8; i <= Ox88.h1; i++) {
          if (i & 136) {
            i += 7;
            continue;
          }
          this._board[i] && (hash2 ^= this._pieceKey(i));
        }
        return hash2 ^= this._epKey(), hash2 ^= this._castlingKey(), this._turn === "b" && (hash2 ^= SIDE_KEY), hash2;
      }
      /*
       * Called when the initial board setup is changed with put() or remove().
       * modifies the SetUp and FEN properties of the header object. If the FEN
       * is equal to the default position, the SetUp and FEN are deleted the setup
       * is only updated if history.length is zero, ie moves haven't been made.
       */
      _updateSetup(fen) {
        this._history.length > 0 || (fen !== DEFAULT_POSITION ? (this._header.SetUp = "1", this._header.FEN = fen) : (this._header.SetUp = null, this._header.FEN = null));
      }
      reset() {
        this.load(DEFAULT_POSITION);
      }
      get(square) {
        return this._board[Ox88[square]];
      }
      findPiece(piece) {
        let squares = [];
        for (let i = Ox88.a8; i <= Ox88.h1; i++) {
          if (i & 136) {
            i += 7;
            continue;
          }
          !this._board[i] || this._board[i]?.color !== piece.color || this._board[i].color === piece.color && this._board[i].type === piece.type && squares.push(algebraic(i));
        }
        return squares;
      }
      put({ type, color }, square) {
        return this._put({ type, color }, square) ? (this._updateCastlingRights(), this._updateEnPassantSquare(), this._updateSetup(this.fen()), !0) : !1;
      }
      _set(sq, piece) {
        this._hash ^= this._pieceKey(sq), this._board[sq] = piece, this._hash ^= this._pieceKey(sq);
      }
      _put({ type, color }, square) {
        if (SYMBOLS.indexOf(type.toLowerCase()) === -1 || !(square in Ox88))
          return !1;
        let sq = Ox88[square];
        if (type == KING && !(this._kings[color] == EMPTY || this._kings[color] == sq))
          return !1;
        let currentPieceOnSquare = this._board[sq];
        return currentPieceOnSquare && currentPieceOnSquare.type === KING && (this._kings[currentPieceOnSquare.color] = EMPTY), this._set(sq, { type, color }), type === KING && (this._kings[color] = sq), !0;
      }
      _clear(sq) {
        this._hash ^= this._pieceKey(sq), delete this._board[sq];
      }
      remove(square) {
        let piece = this.get(square);
        return this._clear(Ox88[square]), piece && piece.type === KING && (this._kings[piece.color] = EMPTY), this._updateCastlingRights(), this._updateEnPassantSquare(), this._updateSetup(this.fen()), piece;
      }
      _updateCastlingRights() {
        this._hash ^= this._castlingKey();
        let whiteKingInPlace = this._board[Ox88.e1]?.type === KING && this._board[Ox88.e1]?.color === WHITE, blackKingInPlace = this._board[Ox88.e8]?.type === KING && this._board[Ox88.e8]?.color === BLACK;
        (!whiteKingInPlace || this._board[Ox88.a1]?.type !== ROOK || this._board[Ox88.a1]?.color !== WHITE) && (this._castling.w &= -65), (!whiteKingInPlace || this._board[Ox88.h1]?.type !== ROOK || this._board[Ox88.h1]?.color !== WHITE) && (this._castling.w &= -33), (!blackKingInPlace || this._board[Ox88.a8]?.type !== ROOK || this._board[Ox88.a8]?.color !== BLACK) && (this._castling.b &= -65), (!blackKingInPlace || this._board[Ox88.h8]?.type !== ROOK || this._board[Ox88.h8]?.color !== BLACK) && (this._castling.b &= -33), this._hash ^= this._castlingKey();
      }
      _updateEnPassantSquare() {
        if (this._epSquare === EMPTY)
          return;
        let startSquare = this._epSquare + (this._turn === WHITE ? -16 : 16), currentSquare = this._epSquare + (this._turn === WHITE ? 16 : -16), attackers = [currentSquare + 1, currentSquare - 1];
        if (this._board[startSquare] !== null || this._board[this._epSquare] !== null || this._board[currentSquare]?.color !== swapColor(this._turn) || this._board[currentSquare]?.type !== PAWN) {
          this._hash ^= this._epKey(), this._epSquare = EMPTY;
          return;
        }
        let canCapture = (square) => !(square & 136) && this._board[square]?.color === this._turn && this._board[square]?.type === PAWN;
        attackers.some(canCapture) || (this._hash ^= this._epKey(), this._epSquare = EMPTY);
      }
      _attacked(color, square, verbose) {
        let attackers = [];
        for (let i = Ox88.a8; i <= Ox88.h1; i++) {
          if (i & 136) {
            i += 7;
            continue;
          }
          if (this._board[i] === void 0 || this._board[i].color !== color)
            continue;
          let piece = this._board[i], difference = i - square;
          if (difference === 0)
            continue;
          let index = difference + 119;
          if (ATTACKS[index] & PIECE_MASKS[piece.type]) {
            if (piece.type === PAWN) {
              if (difference > 0 && piece.color === WHITE || difference <= 0 && piece.color === BLACK)
                if (verbose)
                  attackers.push(algebraic(i));
                else
                  return !0;
              continue;
            }
            if (piece.type === "n" || piece.type === "k")
              if (verbose) {
                attackers.push(algebraic(i));
                continue;
              } else
                return !0;
            let offset = RAYS[index], j = i + offset, blocked = !1;
            for (; j !== square; ) {
              if (this._board[j] != null) {
                blocked = !0;
                break;
              }
              j += offset;
            }
            if (!blocked)
              if (verbose) {
                attackers.push(algebraic(i));
                continue;
              } else
                return !0;
          }
        }
        return verbose ? attackers : !1;
      }
      attackers(square, attackedBy) {
        return attackedBy ? this._attacked(attackedBy, Ox88[square], !0) : this._attacked(this._turn, Ox88[square], !0);
      }
      _isKingAttacked(color) {
        let square = this._kings[color];
        return square === -1 ? !1 : this._attacked(swapColor(color), square);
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
        let pieces = {
          b: 0,
          n: 0,
          r: 0,
          q: 0,
          k: 0,
          p: 0
        }, bishops = [], numPieces = 0, squareColor = 0;
        for (let i = Ox88.a8; i <= Ox88.h1; i++) {
          if (squareColor = (squareColor + 1) % 2, i & 136) {
            i += 7;
            continue;
          }
          let piece = this._board[i];
          piece && (pieces[piece.type] = piece.type in pieces ? pieces[piece.type] + 1 : 1, piece.type === BISHOP && bishops.push(squareColor), numPieces++);
        }
        if (numPieces === 2)
          return !0;
        if (
          // k vs. kn .... or .... k vs. kb
          numPieces === 3 && (pieces[BISHOP] === 1 || pieces[KNIGHT] === 1)
        )
          return !0;
        if (numPieces === pieces[BISHOP] + 2) {
          let sum = 0, len = bishops.length;
          for (let i = 0; i < len; i++)
            sum += bishops[i];
          if (sum === 0 || sum === len)
            return !0;
        }
        return !1;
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
      moves({ verbose = !1, square = void 0, piece = void 0 } = {}) {
        let moves = this._moves({ square, piece });
        return verbose ? moves.map((move) => new Move(this, move)) : moves.map((move) => this._moveToSan(move, moves));
      }
      _moves({ legal = !0, piece = void 0, square = void 0 } = {}) {
        let forSquare = square ? square.toLowerCase() : void 0, forPiece = piece?.toLowerCase(), moves = [], us = this._turn, them = swapColor(us), firstSquare = Ox88.a8, lastSquare = Ox88.h1, singleSquare = !1;
        if (forSquare)
          if (forSquare in Ox88)
            firstSquare = lastSquare = Ox88[forSquare], singleSquare = !0;
          else
            return [];
        for (let from = firstSquare; from <= lastSquare; from++) {
          if (from & 136) {
            from += 7;
            continue;
          }
          if (!this._board[from] || this._board[from].color === them)
            continue;
          let { type } = this._board[from], to;
          if (type === PAWN) {
            if (forPiece && forPiece !== type)
              continue;
            to = from + PAWN_OFFSETS[us][0], this._board[to] || (addMove(moves, us, from, to, PAWN), to = from + PAWN_OFFSETS[us][1], SECOND_RANK[us] === rank(from) && !this._board[to] && addMove(moves, us, from, to, PAWN, void 0, BITS.BIG_PAWN));
            for (let j = 2; j < 4; j++)
              to = from + PAWN_OFFSETS[us][j], !(to & 136) && (this._board[to]?.color === them ? addMove(moves, us, from, to, PAWN, this._board[to].type, BITS.CAPTURE) : to === this._epSquare && addMove(moves, us, from, to, PAWN, PAWN, BITS.EP_CAPTURE));
          } else {
            if (forPiece && forPiece !== type)
              continue;
            for (let j = 0, len = PIECE_OFFSETS[type].length; j < len; j++) {
              let offset = PIECE_OFFSETS[type][j];
              for (to = from; to += offset, !(to & 136); ) {
                if (!this._board[to])
                  addMove(moves, us, from, to, type);
                else {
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
        if ((forPiece === void 0 || forPiece === KING) && (!singleSquare || lastSquare === this._kings[us])) {
          if (this._castling[us] & BITS.KSIDE_CASTLE) {
            let castlingFrom = this._kings[us], castlingTo = castlingFrom + 2;
            !this._board[castlingFrom + 1] && !this._board[castlingTo] && !this._attacked(them, this._kings[us]) && !this._attacked(them, castlingFrom + 1) && !this._attacked(them, castlingTo) && addMove(moves, us, this._kings[us], castlingTo, KING, void 0, BITS.KSIDE_CASTLE);
          }
          if (this._castling[us] & BITS.QSIDE_CASTLE) {
            let castlingFrom = this._kings[us], castlingTo = castlingFrom - 2;
            !this._board[castlingFrom - 1] && !this._board[castlingFrom - 2] && !this._board[castlingFrom - 3] && !this._attacked(them, this._kings[us]) && !this._attacked(them, castlingFrom - 1) && !this._attacked(them, castlingTo) && addMove(moves, us, this._kings[us], castlingTo, KING, void 0, BITS.QSIDE_CASTLE);
          }
        }
        if (!legal || this._kings[us] === -1)
          return moves;
        let legalMoves = [];
        for (let i = 0, len = moves.length; i < len; i++)
          this._makeMove(moves[i]), this._isKingAttacked(us) || legalMoves.push(moves[i]), this._undoMove();
        return legalMoves;
      }
      move(move, { strict = !1 } = {}) {
        let moveObj = null;
        if (typeof move == "string")
          moveObj = this._moveFromSan(move, strict);
        else if (move === null)
          moveObj = this._moveFromSan(SAN_NULLMOVE, strict);
        else if (typeof move == "object") {
          let moves = this._moves();
          for (let i = 0, len = moves.length; i < len; i++)
            if (move.from === algebraic(moves[i].from) && move.to === algebraic(moves[i].to) && (!("promotion" in moves[i]) || move.promotion === moves[i].promotion)) {
              moveObj = moves[i];
              break;
            }
        }
        if (!moveObj)
          throw typeof move == "string" ? new Error(`Invalid move: ${move}`) : new Error(`Invalid move: ${JSON.stringify(move)}`);
        if (this.isCheck() && moveObj.flags & BITS.NULL_MOVE)
          throw new Error("Null move not allowed when in check");
        let prettyMove = new Move(this, moveObj);
        return this._makeMove(moveObj), this._incPositionCount(), prettyMove;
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
        this._hash ^= this._pieceKey(from), this._board[to] = this._board[from], delete this._board[from], this._hash ^= this._pieceKey(to);
      }
      _makeMove(move) {
        let us = this._turn, them = swapColor(us);
        if (this._push(move), move.flags & BITS.NULL_MOVE) {
          us === BLACK && this._moveNumber++, this._halfMoves++, this._turn = them, this._epSquare = EMPTY;
          return;
        }
        if (this._hash ^= this._epKey(), this._hash ^= this._castlingKey(), move.captured && (this._hash ^= this._pieceKey(move.to)), this._movePiece(move.from, move.to), move.flags & BITS.EP_CAPTURE && (this._turn === BLACK ? this._clear(move.to - 16) : this._clear(move.to + 16)), move.promotion && (this._clear(move.to), this._set(move.to, { type: move.promotion, color: us })), this._board[move.to].type === KING) {
          if (this._kings[us] = move.to, move.flags & BITS.KSIDE_CASTLE) {
            let castlingTo = move.to - 1, castlingFrom = move.to + 1;
            this._movePiece(castlingFrom, castlingTo);
          } else if (move.flags & BITS.QSIDE_CASTLE) {
            let castlingTo = move.to + 1, castlingFrom = move.to - 2;
            this._movePiece(castlingFrom, castlingTo);
          }
          this._castling[us] = 0;
        }
        if (this._castling[us]) {
          for (let i = 0, len = ROOKS[us].length; i < len; i++)
            if (move.from === ROOKS[us][i].square && this._castling[us] & ROOKS[us][i].flag) {
              this._castling[us] ^= ROOKS[us][i].flag;
              break;
            }
        }
        if (this._castling[them]) {
          for (let i = 0, len = ROOKS[them].length; i < len; i++)
            if (move.to === ROOKS[them][i].square && this._castling[them] & ROOKS[them][i].flag) {
              this._castling[them] ^= ROOKS[them][i].flag;
              break;
            }
        }
        if (this._hash ^= this._castlingKey(), move.flags & BITS.BIG_PAWN) {
          let epSquare;
          us === BLACK ? epSquare = move.to - 16 : epSquare = move.to + 16, !(move.to - 1 & 136) && this._board[move.to - 1]?.type === PAWN && this._board[move.to - 1]?.color === them || !(move.to + 1 & 136) && this._board[move.to + 1]?.type === PAWN && this._board[move.to + 1]?.color === them ? (this._epSquare = epSquare, this._hash ^= this._epKey()) : this._epSquare = EMPTY;
        } else
          this._epSquare = EMPTY;
        move.piece === PAWN ? this._halfMoves = 0 : move.flags & (BITS.CAPTURE | BITS.EP_CAPTURE) ? this._halfMoves = 0 : this._halfMoves++, us === BLACK && this._moveNumber++, this._turn = them, this._hash ^= SIDE_KEY;
      }
      undo() {
        let hash2 = this._hash, move = this._undoMove();
        if (move) {
          let prettyMove = new Move(this, move);
          return this._decPositionCount(hash2), prettyMove;
        }
        return null;
      }
      _undoMove() {
        let old = this._history.pop();
        if (old === void 0)
          return null;
        this._hash ^= this._epKey(), this._hash ^= this._castlingKey();
        let move = old.move;
        this._kings = old.kings, this._turn = old.turn, this._castling = old.castling, this._epSquare = old.epSquare, this._halfMoves = old.halfMoves, this._moveNumber = old.moveNumber, this._hash ^= this._epKey(), this._hash ^= this._castlingKey(), this._hash ^= SIDE_KEY;
        let us = this._turn, them = swapColor(us);
        if (move.flags & BITS.NULL_MOVE)
          return move;
        if (this._movePiece(move.to, move.from), move.piece && (this._clear(move.from), this._set(move.from, { type: move.piece, color: us })), move.captured)
          if (move.flags & BITS.EP_CAPTURE) {
            let index;
            us === BLACK ? index = move.to - 16 : index = move.to + 16, this._set(index, { type: PAWN, color: them });
          } else
            this._set(move.to, { type: move.captured, color: them });
        if (move.flags & (BITS.KSIDE_CASTLE | BITS.QSIDE_CASTLE)) {
          let castlingTo, castlingFrom;
          move.flags & BITS.KSIDE_CASTLE ? (castlingTo = move.to + 1, castlingFrom = move.to - 1) : (castlingTo = move.to - 2, castlingFrom = move.to + 1), this._movePiece(castlingFrom, castlingTo);
        }
        return move;
      }
      pgn({ newline = `
`, maxWidth = 0 } = {}) {
        let result = [], headerExists = !1;
        for (let i in this._header)
          this._header[i] && result.push(`[${i} "${this._header[i]}"]` + newline), headerExists = !0;
        headerExists && this._history.length && result.push(newline);
        let appendComment = (moveString2) => {
          let comment = this._comments[this.fen()];
          if (typeof comment < "u") {
            let delimiter = moveString2.length > 0 ? " " : "";
            moveString2 = `${moveString2}${delimiter}{${comment}}`;
          }
          return moveString2;
        }, reversedHistory = [];
        for (; this._history.length > 0; )
          reversedHistory.push(this._undoMove());
        let moves = [], moveString = "";
        for (reversedHistory.length === 0 && moves.push(appendComment("")); reversedHistory.length > 0; ) {
          moveString = appendComment(moveString);
          let move = reversedHistory.pop();
          if (!move)
            break;
          if (!this._history.length && move.color === "b") {
            let prefix = `${this._moveNumber}. ...`;
            moveString = moveString ? `${moveString} ${prefix}` : prefix;
          } else move.color === "w" && (moveString.length && moves.push(moveString), moveString = this._moveNumber + ".");
          moveString = moveString + " " + this._moveToSan(move, this._moves({ legal: !0 })), this._makeMove(move);
        }
        if (moveString.length && moves.push(appendComment(moveString)), moves.push(this._header.Result || "*"), maxWidth === 0)
          return result.join("") + moves.join(" ");
        let strip = function() {
          return result.length > 0 && result[result.length - 1] === " " ? (result.pop(), !0) : !1;
        }, wrapComment = function(width, move) {
          for (let token of move.split(" "))
            if (token) {
              if (width + token.length > maxWidth) {
                for (; strip(); )
                  width--;
                result.push(newline), width = 0;
              }
              result.push(token), width += token.length, result.push(" "), width++;
            }
          return strip() && width--, width;
        }, currentWidth = 0;
        for (let i = 0; i < moves.length; i++) {
          if (currentWidth + moves[i].length > maxWidth && moves[i].includes("{")) {
            currentWidth = wrapComment(currentWidth, moves[i]);
            continue;
          }
          currentWidth + moves[i].length > maxWidth && i !== 0 ? (result[result.length - 1] === " " && result.pop(), result.push(newline), currentWidth = 0) : i !== 0 && (result.push(" "), currentWidth++), result.push(moves[i]), currentWidth += moves[i].length;
        }
        return result.join("");
      }
      /**
       * @deprecated Use `setHeader` and `getHeaders` instead. This method will return null header tags (which is not what you want)
       */
      header(...args) {
        for (let i = 0; i < args.length; i += 2)
          typeof args[i] == "string" && typeof args[i + 1] == "string" && (this._header[args[i]] = args[i + 1]);
        return this._header;
      }
      // TODO: value validation per spec
      setHeader(key, value) {
        return this._header[key] = value ?? SEVEN_TAG_ROSTER[key] ?? null, this.getHeaders();
      }
      removeHeader(key) {
        return key in this._header ? (this._header[key] = SEVEN_TAG_ROSTER[key] || null, !0) : !1;
      }
      // return only non-null headers (omit placemarker nulls)
      getHeaders() {
        let nonNullHeaders = {};
        for (let [key, value] of Object.entries(this._header))
          value !== null && (nonNullHeaders[key] = value);
        return nonNullHeaders;
      }
      loadPgn(pgn2, { strict = !1, newlineChar = `\r?
` } = {}) {
        newlineChar !== `\r?
` && (pgn2 = pgn2.replace(new RegExp(newlineChar, "g"), `
`));
        let parsedPgn = peg$parse(pgn2);
        this.reset();
        let headers = parsedPgn.headers, fen = "";
        for (let key in headers)
          key.toLowerCase() === "fen" && (fen = headers[key]), this.header(key, headers[key]);
        if (!strict)
          fen && this.load(fen, { preserveHeaders: !0 });
        else if (headers.SetUp === "1") {
          if (!("FEN" in headers))
            throw new Error("Invalid PGN: FEN tag must be supplied with SetUp tag");
          this.load(headers.FEN, { preserveHeaders: !0 });
        }
        let node2 = parsedPgn.root;
        for (; node2; ) {
          if (node2.move) {
            let move = this._moveFromSan(node2.move, strict);
            if (move == null)
              throw new Error(`Invalid move in PGN: ${node2.move}`);
            this._makeMove(move), this._incPositionCount();
          }
          node2.comment !== void 0 && (this._comments[this.fen()] = node2.comment), node2 = node2.variations[0];
        }
        let result = parsedPgn.result;
        result && Object.keys(this._header).length && this._header.Result !== result && this.setHeader("Result", result);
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
        if (move.flags & BITS.KSIDE_CASTLE)
          output = "O-O";
        else if (move.flags & BITS.QSIDE_CASTLE)
          output = "O-O-O";
        else {
          if (move.flags & BITS.NULL_MOVE)
            return SAN_NULLMOVE;
          if (move.piece !== PAWN) {
            let disambiguator = getDisambiguator(move, moves);
            output += move.piece.toUpperCase() + disambiguator;
          }
          move.flags & (BITS.CAPTURE | BITS.EP_CAPTURE) && (move.piece === PAWN && (output += algebraic(move.from)[0]), output += "x"), output += algebraic(move.to), move.promotion && (output += "=" + move.promotion.toUpperCase());
        }
        return this._makeMove(move), this.isCheck() && (this.isCheckmate() ? output += "#" : output += "+"), this._undoMove(), output;
      }
      // convert a move from Standard Algebraic Notation (SAN) to 0x88 coordinates
      _moveFromSan(move, strict = !1) {
        let cleanMove = strippedSan(move);
        if (strict || (cleanMove === "0-0" ? cleanMove = "O-O" : cleanMove === "0-0-0" && (cleanMove = "O-O-O")), cleanMove == SAN_NULLMOVE)
          return {
            color: this._turn,
            from: 0,
            to: 0,
            piece: "k",
            flags: BITS.NULL_MOVE
          };
        let pieceType = inferPieceType(cleanMove), moves = this._moves({ legal: !0, piece: pieceType });
        for (let i = 0, len = moves.length; i < len; i++)
          if (cleanMove === strippedSan(this._moveToSan(moves[i], moves)))
            return moves[i];
        if (strict)
          return null;
        let piece, matches, from, to, promotion, overlyDisambiguated = !1;
        if (matches = cleanMove.match(/([pnbrqkPNBRQK])?([a-h][1-8])x?-?([a-h][1-8])([qrbnQRBN])?/), matches ? (piece = matches[1], from = matches[2], to = matches[3], promotion = matches[4], from.length == 1 && (overlyDisambiguated = !0)) : (matches = cleanMove.match(/([pnbrqkPNBRQK])?([a-h]?[1-8]?)x?-?([a-h][1-8])([qrbnQRBN])?/), matches && (piece = matches[1], from = matches[2], to = matches[3], promotion = matches[4], from.length == 1 && (overlyDisambiguated = !0))), pieceType = inferPieceType(cleanMove), moves = this._moves({
          legal: !0,
          piece: piece || pieceType
        }), !to)
          return null;
        for (let i = 0, len = moves.length; i < len; i++)
          if (from) {
            if ((!piece || piece.toLowerCase() == moves[i].piece) && Ox88[from] == moves[i].from && Ox88[to] == moves[i].to && (!promotion || promotion.toLowerCase() == moves[i].promotion))
              return moves[i];
            if (overlyDisambiguated) {
              let square = algebraic(moves[i].from);
              if ((!piece || piece.toLowerCase() == moves[i].piece) && Ox88[to] == moves[i].to && (from == square[0] || from == square[1]) && (!promotion || promotion.toLowerCase() == moves[i].promotion))
                return moves[i];
            }
          } else if (cleanMove === strippedSan(this._moveToSan(moves[i], moves)).replace("x", ""))
            return moves[i];
        return null;
      }
      ascii() {
        let s = `   +------------------------+
`;
        for (let i = Ox88.a8; i <= Ox88.h1; i++) {
          if (file(i) === 0 && (s += " " + "87654321"[rank(i)] + " |"), this._board[i]) {
            let piece = this._board[i].type, symbol = this._board[i].color === WHITE ? piece.toUpperCase() : piece.toLowerCase();
            s += " " + symbol + " ";
          } else
            s += " . ";
          i + 1 & 136 && (s += `|
`, i += 8);
        }
        return s += `   +------------------------+
`, s += "     a  b  c  d  e  f  g  h", s;
      }
      perft(depth) {
        let moves = this._moves({ legal: !1 }), nodes = 0, color = this._turn;
        for (let i = 0, len = moves.length; i < len; i++)
          this._makeMove(moves[i]), this._isKingAttacked(color) || (depth - 1 > 0 ? nodes += this.perft(depth - 1) : nodes++), this._undoMove();
        return nodes;
      }
      setTurn(color) {
        return this._turn == color ? !1 : (this.move("--"), !0);
      }
      turn() {
        return this._turn;
      }
      board() {
        let output = [], row = [];
        for (let i = Ox88.a8; i <= Ox88.h1; i++)
          this._board[i] == null ? row.push(null) : row.push({
            square: algebraic(i),
            type: this._board[i].type,
            color: this._board[i].color
          }), i + 1 & 136 && (output.push(row), row = [], i += 8);
        return output;
      }
      squareColor(square) {
        if (square in Ox88) {
          let sq = Ox88[square];
          return (rank(sq) + file(sq)) % 2 === 0 ? "light" : "dark";
        }
        return null;
      }
      history({ verbose = !1 } = {}) {
        let reversedHistory = [], moveHistory = [];
        for (; this._history.length > 0; )
          reversedHistory.push(this._undoMove());
        for (; ; ) {
          let move = reversedHistory.pop();
          if (!move)
            break;
          verbose ? moveHistory.push(new Move(this, move)) : moveHistory.push(this._moveToSan(move, this._moves())), this._makeMove(move);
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
        let currentCount = this._positionCount.get(hash2) ?? 0;
        currentCount === 1 ? this._positionCount.delete(hash2) : this._positionCount.set(hash2, currentCount - 1);
      }
      _pruneComments() {
        let reversedHistory = [], currentComments = {}, copyComment = (fen) => {
          fen in this._comments && (currentComments[fen] = this._comments[fen]);
        };
        for (; this._history.length > 0; )
          reversedHistory.push(this._undoMove());
        for (copyComment(this.fen()); ; ) {
          let move = reversedHistory.pop();
          if (!move)
            break;
          this._makeMove(move), copyComment(this.fen());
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
        let comment = this._comments[this.fen()];
        return delete this._comments[this.fen()], comment;
      }
      getComments() {
        return this._pruneComments(), Object.keys(this._comments).map((fen) => ({ fen, comment: this._comments[fen] }));
      }
      /**
       * @deprecated Renamed to `removeComments` for consistency
       */
      deleteComments() {
        return this.removeComments();
      }
      removeComments() {
        return this._pruneComments(), Object.keys(this._comments).map((fen) => {
          let comment = this._comments[fen];
          return delete this._comments[fen], { fen, comment };
        });
      }
      setCastlingRights(color, rights) {
        for (let side of [KING, QUEEN])
          rights[side] !== void 0 && (rights[side] ? this._castling[color] |= SIDES[side] : this._castling[color] &= ~SIDES[side]);
        this._updateCastlingRights();
        let result = this.getCastlingRights(color);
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
var import_stream = __toESM(require_stream(), 1), import_extension = __toESM(require_extension(), 1), import_permessage_deflate = __toESM(require_permessage_deflate(), 1), import_receiver = __toESM(require_receiver(), 1), import_sender = __toESM(require_sender(), 1), import_subprotocol = __toESM(require_subprotocol(), 1), import_websocket = __toESM(require_websocket(), 1), import_websocket_server = __toESM(require_websocket_server(), 1);

// shared/catalog.ts
var EJERCITOS = [
  { id: "reino", nombre: "Reino de Plata", desc: "Acero pulido y azul real", precio: 0, nivel: 1, metal: 13226458, metal2: 15133166, borde: 9279912, tela: 1458844, tela2: 15262418, oro: 14723909, brillo: 6276351, ojos: 1053720, barba: 7031340, peloReina: 14265436, caballo: 14209736, crin: 15986662, estola: 14723909 },
  { id: "sombra", nombre: "Legi\xF3n Carmes\xED", desc: "Hierro negro y sangre", precio: 0, nivel: 1, metal: 3948102, metal2: 5263450, borde: 9054754, tela: 9178900, tela2: 1776158, oro: 12089644, brillo: 16730652, ojos: 16723984, barba: 1709589, peloReina: 1511695, caballo: 2366232, crin: 789002, estola: 12089644 },
  { id: "jade", nombre: "Guardia de Jade", desc: "Bronce antiguo y verde bosque", precio: 600, nivel: 3, metal: 11569746, metal2: 13608806, borde: 6126154, tela: 1006396, tela2: 14472104, oro: 15781746, brillo: 6094749, ojos: 793104, barba: 9077624, peloReina: 8007446, caballo: 7029286, crin: 2824720, estola: 15781746 },
  { id: "hielo", nombre: "Corte del Invierno", desc: "Plata helada y luz boreal", precio: 1200, nivel: 6, metal: 12047334, metal2: 15004927, borde: 7317968, tela: 6269142, tela2: 16120831, oro: 13624562, brillo: 8253695, ojos: 5628159, barba: 15265522, peloReina: 15660280, caballo: 15331058, crin: 12048878, estola: 9425136 },
  { id: "infernal", nombre: "Horda Infernal", desc: "Obsidiana, brasas y ceniza", precio: 2e3, nivel: 10, metal: 2761252, metal2: 3811880, borde: 13651994, tela: 2755592, tela2: 12863514, oro: 15233580, brillo: 16742932, ojos: 16747036, barba: 12072975, peloReina: 12860432, caballo: 1182989, crin: 14174738, estola: 16742932 },
  { id: "solar", nombre: "Imperio Solar", desc: "Oro macizo y p\xFArpura imperial", precio: 3500, nivel: 15, metal: 15118410, metal2: 16174966, borde: 8007584, tela: 4987512, tela2: 16050898, oro: 16766826, brillo: 16765002, ojos: 2756672, barba: 3810840, peloReina: 2824722, caballo: 15722194, crin: 14726236, estola: 16766826 }
], JUEGOS = {
  ajedrez: { id: "ajedrez", nombre: "Campo de Reyes", lema: "Ajedrez en el campo de batalla", desc: "Diecis\xE9is guerreros de carne y acero por bando. Cada captura es un duelo y suma al marcador.", min: 2, max: 2, color: "#e8b04a", color2: "#7a2314" },
  carreras: { id: "carreras", nombre: "Rueda Suelta", lema: "Carreras con personajes y poderes", desc: "Derrapa, carga el turbo y suelta el poder de tu piloto en el peor momento para los dem\xE1s.", min: 1, max: 6, color: "#ff5d3b", color2: "#ffb52e" },
  royale: { id: "royale", nombre: "Isla Brava", lema: "Battle royale: 16 caen, uno sale", desc: "Elige d\xF3nde aterrizar, abre cofres, junta armas y no dejes que te alcance la tormenta. Cada personaje trae su poder.", min: 1, max: 16, color: "#4be08a", color2: "#0f5f7d" },
  tropezon: { id: "tropezon", nombre: "Tropez\xF3n", lema: "Carrera de obst\xE1culos a empujones", desc: "Corre, brinca y \xE9chate clavados entre martillos, troncos y pisos que se caen. Tres rondas, y la \xFAltima vale doble.", min: 1, max: 12, color: "#ff7ac6", color2: "#5a2bd6" },
  golf: { id: "golf", nombre: "Sartenazo", lema: "Minigolf a golpe de sart\xE9n", desc: "Nueve hoyos con molinos, rampas y tuber\xEDas. Todos tiran a la vez: junta estrellas y m\xE9tela en menos golpes.", min: 1, max: 8, color: "#9be22d", color2: "#0f6b4f" },
  garabato: { id: "garabato", nombre: "Garabato", lema: "Dibuja r\xE1pido, adivina primero", desc: "Uno dibuja y los dem\xE1s escriben qu\xE9 es. Los bots tambi\xE9n dibujan, y de verdad miran lo que haces.", min: 1, max: 10, color: "#4cc3ff", color2: "#e8485e" },
  cultura: { id: "cultura", nombre: "Sabelotodo", lema: "Cultura general de verdad general", desc: "Historia, ciencia, IA, finanzas, literatura, geograf\xEDa y m\xE1s. Responde r\xE1pido y encadena rachas.", min: 1, max: 12, color: "#8b5cff", color2: "#ff4fa0" },
  abismo: { id: "abismo", nombre: "Abismo", lema: "La respuesta m\xE1s rara gana", desc: "Siete preguntas abiertas. Lo que todos dicen apenas te moja; lo que nadie recuerda te hunde hasta 10,935 metros, con cofres, criaturas y metas en el camino.", min: 1, max: 12, color: "#1fd0c4", color2: "#0b3d91" },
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
], KARTS = [
  { id: "k_rojo", nombre: "Rojo carrera", precio: 0, nivel: 1, valor: "#e0322b" },
  { id: "k_azul", nombre: "Azul cobalto", precio: 0, nivel: 1, valor: "#2563eb" },
  { id: "k_lima", nombre: "Lima \xE1cido", precio: 150, nivel: 1, valor: "#9be22d" },
  { id: "k_rosa", nombre: "Rosa chicle", precio: 150, nivel: 2, valor: "#ff4fa0" },
  { id: "k_negro", nombre: "Negro mate", precio: 350, nivel: 4, valor: "#16181d" },
  { id: "k_cobre", nombre: "Cobre", precio: 600, nivel: 7, valor: "#c8743a" },
  { id: "k_oro", nombre: "Oro l\xEDquido", precio: 1800, nivel: 12, valor: "#ffc93c" }
], AVATARES = ["\u{1F98A}:Zorro:0:1", "\u{1F438}:Rana:0:1", "\u{1F419}:Pulpo:0:1", "\u{1F989}:B\xFAho:0:1", "\u{1F43C}:Panda:0:1", "\u{1F996}:Dino:100:1", "\u{1F981}:Le\xF3n:150:2", "\u{1F43A}:Lobo:200:3", "\u{1F988}:Tibur\xF3n:250:4", "\u{1F984}:Unicornio:300:5", "\u{1F916}:Robot:350:6", "\u{1F47B}:Fantasma:400:7", "\u{1F977}:Ninja:500:8", "\u{1F47D}:Alien:600:9", "\u{1F432}:Drag\xF3n:900:11", "\u{1F451}:Corona:2000:16"].map((x) => {
  let [v, nombre, p, n2] = x.split(":");
  return { id: "a_" + nombre.toLowerCase().normalize("NFD").replace(/[^a-z]/g, ""), nombre, precio: +p, nivel: +n2, valor: v };
}), MARCOS = [
  { id: "m_liso", nombre: "Liso", precio: 0, nivel: 1, valor: "#5b6275" },
  { id: "m_mar", nombre: "Marea", precio: 200, nivel: 2, valor: "conic-gradient(#1fd0c4,#2563eb,#1fd0c4)" },
  { id: "m_fuego", nombre: "Brasa", precio: 500, nivel: 5, valor: "conic-gradient(#ff5d3b,#ffd23f,#e0334c,#ff5d3b)" },
  { id: "m_aurora", nombre: "Aurora", precio: 900, nivel: 8, valor: "conic-gradient(#8b5cff,#1fd0c4,#9be22d,#ff4fa0,#8b5cff)" },
  { id: "m_real", nombre: "Realeza", precio: 1800, nivel: 14, valor: "conic-gradient(#ffd76a,#7a5a12,#fff0b8,#b8872a,#ffd76a)" }
], REACCIONES = ["\u{1F602}:Risa:0:1", "\u{1F62E}:Asombro:0:1", "\u{1F44F}:Aplauso:0:1", "\u{1F62D}:Llanto:0:1", "\u{1F525}:Fuego:0:1", "\u{1F60E}:Tranqui:0:1", "\u{1F480}:Calavera:100:2", "\u{1F92F}:Explota:150:3", "\u{1F921}:Payaso:200:4", "\u{1FAE1}:Saludo:200:4", "\u{1F422}:Tortuga:250:5", "\u{1F9E0}:Cerebro:250:5", "\u{1F976}:Hielo:300:7", "\u{1F336}\uFE0F:Picante:300:8", "\u{1F3C6}:Trofeo:600:10"].map((x) => {
  let [v, nombre, p, n2] = x.split(":");
  return { id: "r_" + nombre.toLowerCase(), nombre, precio: +p, nivel: +n2, valor: v };
}), CATALOGO = new Map(
  [["ejercito", EJERCITOS], ["piloto", PILOTOS], ["kart", KARTS], ["avatar", AVATARES], ["marco", MARCOS], ["reaccion", REACCIONES]].flatMap(([tipo, l2]) => l2.map((i) => [i.id, { id: i.id, nombre: i.nombre, precio: i.precio, nivel: i.nivel, tipo }]))
), GRATIS = [...CATALOGO.values()].filter((i) => !i.precio).map((i) => i.id);

// shared/progreso.ts
var xpDeNivel = (n2) => 100 + (n2 - 1) * 45, nivelDe = (xp) => {
  let n2 = 1;
  for (; xp >= xpDeNivel(n2); )
    xp -= xpDeNivel(n2), n2++;
  return { nivel: n2, resto: xp, meta: xpDeNivel(n2) };
}, LIGAS = [
  { id: "bronce", nombre: "Bronce", desde: 0, c1: "#e09a62", c2: "#7a4220", pierde: 0 },
  { id: "plata", nombre: "Plata", desde: 300, c1: "#eef3f8", c2: "#7d8a9c", pierde: 0.3 },
  { id: "oro", nombre: "Oro", desde: 600, c1: "#ffe27a", c2: "#b87a12", pierde: 0.5 },
  { id: "platino", nombre: "Platino", desde: 900, c1: "#a8f5e4", c2: "#2b8f8a", pierde: 0.7 },
  { id: "diamante", nombre: "Diamante", desde: 1200, c1: "#9fe0ff", c2: "#2b62e8", pierde: 0.85 },
  { id: "maestro", nombre: "Maestro", desde: 1600, c1: "#e3a4ff", c2: "#7a24c8", pierde: 1 },
  { id: "leyenda", nombre: "Leyenda", desde: 2e3, c1: "#ff9a7a", c2: "#d01b4a", pierde: 1 }
], ligaDe = (t) => {
  let i = LIGAS.length - 1;
  for (; i && t < LIGAS[i].desde; ) i--;
  let l2 = LIGAS[i], sig = LIGAS[i + 1], ancho = sig ? sig.desde - l2.desde : 1, div = sig ? 3 - Math.min(2, Math.floor((t - l2.desde) / ancho * 3)) : 0;
  return { ...l2, i, div, etiqueta: sig ? `${l2.nombre} ${["", "I", "II", "III"][div]}` : l2.nombre, sig, avance: sig ? (t - l2.desde) / ancho : 1 };
}, TOPE_BOTS = 900, g = (p, j) => p.stats[j]?.g ?? 0, tot = (p, k) => Object.values(p.stats).reduce((s, x) => s + x[k], 0), LOGROS = [
  { id: "primera", nombre: "Primer paso", desc: "Termina tu primera partida", monedas: 50, ok: (p) => tot(p, "j") >= 1 },
  { id: "gana10", nombre: "Racha seria", desc: "Gana 10 partidas", monedas: 150, ok: (p) => tot(p, "g") >= 10 },
  { id: "gana50", nombre: "Imparable", desc: "Gana 50 partidas", monedas: 500, ok: (p) => tot(p, "g") >= 50 },
  { id: "todos", nombre: "Curiosidad total", desc: "Juega cinco juegos distintos", monedas: 200, ok: (p) => Object.values(p.stats).filter((x) => x.j > 0).length >= 5 },
  { id: "rey", nombre: "Jaque al reino", desc: "Gana 5 batallas de ajedrez", monedas: 200, ok: (p) => g(p, "ajedrez") >= 5 },
  { id: "piloto", nombre: "Asfalto en la sangre", desc: "Gana 5 carreras", monedas: 200, ok: (p) => g(p, "carreras") >= 5 },
  { id: "isla", nombre: "\xDAltimo en pie", desc: "Gana una partida de Isla Brava", monedas: 200, ok: (p) => g(p, "royale") >= 1 },
  { id: "cazador", nombre: "Terror de la isla", desc: "Elimina a 6 rivales en una partida de Isla Brava", monedas: 300, ok: (p) => (p.stats.royale?.mejor ?? 0) >= 6 },
  { id: "sabio", nombre: "Enciclopedia con patas", desc: "Haz 9,000 puntos en Sabelotodo", monedas: 250, ok: (p) => (p.stats.cultura?.mejor ?? 0) >= 9e3 },
  { id: "fondo", nombre: "Fosa de las Marianas", desc: "Baja de 5,000 metros en Abismo", monedas: 300, ok: (p) => (p.stats.abismo?.mejor ?? 0) >= 5e3 },
  { id: "bitacora", nombre: "Naturalista", desc: "Junta 10 hallazgos distintos en la bit\xE1cora de Abismo", monedas: 300, ok: (p) => (p.bit?.length ?? 0) >= 10 },
  { id: "bitlleno", nombre: "Museo submarino", desc: "Completa los 21 hallazgos de Abismo", monedas: 1500, ok: (p) => (p.bit?.length ?? 0) >= 21 },
  { id: "fosa", nombre: "Aqu\xED hay dragones", desc: "Llega a La Fosa, a 7,500 metros, en Abismo", monedas: 500, ok: (p) => (p.stats.abismo?.mejor ?? 0) >= 7500 },
  { id: "mecha", nombre: "Pulso de hielo", desc: "Acierta 20 palabras en una partida de Mecha Corta", monedas: 200, ok: (p) => (p.stats.bomba?.mejor ?? 0) >= 20 },
  { id: "tropiezo", nombre: "Pies de plomo", desc: "Gana 3 partidas de Tropez\xF3n", monedas: 200, ok: (p) => g(p, "tropezon") >= 3 },
  { id: "corona", nombre: "No me tiran", desc: "Haz 350 puntos en una partida de Tropez\xF3n", monedas: 300, ok: (p) => (p.stats.tropezon?.mejor ?? 0) >= 350 },
  { id: "sarten", nombre: "Mano de sart\xE9n", desc: "Haz 600 puntos en una partida de Sartenazo", monedas: 300, ok: (p) => (p.stats.golf?.mejor ?? 0) >= 600 },
  { id: "artista", nombre: "De museo", desc: "Haz 1,500 puntos en una partida de Garabato", monedas: 300, ok: (p) => (p.stats.garabato?.mejor ?? 0) >= 1500 },
  { id: "oro", nombre: "Medalla al cuello", desc: "Llega a la liga Oro", monedas: 250, ok: (p) => p.maxTrofeos >= 600 },
  { id: "diamante", nombre: "Bajo presi\xF3n", desc: "Llega a la liga Diamante", monedas: 800, ok: (p) => p.maxTrofeos >= 1200 },
  { id: "constante", nombre: "Costumbre", desc: "Entra 7 d\xEDas seguidos", monedas: 300, ok: (p) => p.racha >= 7 }
], M = [
  { id: "j3", texto: "Termina 3 partidas", meta: 3, monedas: 60, xp: 40, tipo: "juega" },
  { id: "g2", texto: "Gana 2 partidas", meta: 2, monedas: 80, xp: 50, tipo: "gana" },
  { id: "h1", texto: "Juega 1 partida con otra persona", meta: 1, monedas: 80, xp: 50, tipo: "gente" },
  { id: "d3", texto: "Prueba 3 juegos distintos", meta: 3, monedas: 90, xp: 60, tipo: "distintos" },
  { id: "aj", texto: "Gana una batalla en Campo de Reyes", meta: 1, monedas: 80, xp: 50, juego: "ajedrez", tipo: "gana" },
  { id: "ca", texto: "Corre 2 carreras", meta: 2, monedas: 60, xp: 40, juego: "carreras", tipo: "juega" },
  { id: "ro", texto: "Juega 2 partidas de Isla Brava", meta: 2, monedas: 70, xp: 50, juego: "royale", tipo: "juega" },
  { id: "cu", texto: "Juega 2 rondas de Sabelotodo", meta: 2, monedas: 60, xp: 40, juego: "cultura", tipo: "juega" },
  { id: "ab", texto: "Haz una inmersi\xF3n en Abismo", meta: 1, monedas: 50, xp: 30, juego: "abismo", tipo: "juega" },
  { id: "bo", texto: "Juega 2 partidas de Mecha Corta", meta: 2, monedas: 60, xp: 40, juego: "bomba", tipo: "juega" },
  { id: "tz", texto: "Juega 2 partidas de Tropez\xF3n", meta: 2, monedas: 70, xp: 50, juego: "tropezon", tipo: "juega" },
  { id: "go", texto: "Juega una ronda de Sartenazo", meta: 1, monedas: 60, xp: 40, juego: "golf", tipo: "juega" },
  { id: "ga", texto: "Juega una partida de Garabato", meta: 1, monedas: 60, xp: 40, juego: "garabato", tipo: "juega" }
], hash = (s) => {
  let h = 2166136261;
  for (let c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}, misionesDe = (dia) => {
  let a = [...M], r = [], h = hash("m" + dia);
  for (; r.length < 3; )
    r.push(a.splice(h % a.length, 1)[0]), h = Math.imul(h, 16807) >>> 0;
  return r;
}, hoy = (t = Date.now()) => new Date(t - 6 * 36e5).toISOString().slice(0, 10), semanaDe = (t = Date.now()) => {
  let d = new Date(t - 216e5);
  return d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7), d.toISOString().slice(0, 10);
};

// server/almacen.ts
var import_ioredis = __toESM(require_built3()), import_node_crypto = __toESM(require("node:crypto"));
var URL_R = process.env.REDIS_URL || process.env.KV_URL || process.env.UPSTASH_REDIS_URL || "", abre = () => {
  let r = new import_ioredis.default(URL_R, { maxRetriesPerRequest: 2, enableReadyCheck: !1, connectTimeout: 6e3, ...URL_R.startsWith("rediss") ? { tls: {} } : {} });
  return r.on("error", (e2) => console.error("redis", e2.message)), r;
}, redis = URL_R ? abre() : null, redisSub = URL_R ? abre() : null, INST = import_node_crypto.default.randomBytes(6).toString("hex"), SECRETO = process.env.SECRETO_FICHA || "solo-para-desarrollo", firma = (s) => import_node_crypto.default.createHmac("sha256", SECRETO).update(s).digest("base64url"), sella = (p) => {
  let b = Buffer.from(JSON.stringify(p)).toString("base64url");
  return b + "." + firma(b);
}, abreFicha = (t) => {
  let [b, f] = String(t).split(".");
  if (!b || !f) return null;
  let e2 = Buffer.from(firma(b)), g2 = Buffer.from(f);
  if (e2.length !== g2.length || !import_node_crypto.default.timingSafeEqual(e2, g2)) return null;
  try {
    return JSON.parse(Buffer.from(b, "base64url").toString());
  } catch {
    return null;
  }
}, limpiaNombre = (s) => String(s ?? "").replace(/[\p{C}<>]/gu, "").replace(/\s+/g, " ").trim().slice(0, 16), nuevoPerfil = (nombre) => ({ id: import_node_crypto.default.randomBytes(9).toString("base64url"), nombre: limpiaNombre(nombre) || "Invitado", avatar: "a_zorro", marco: "m_liso", xp: 0, monedas: 200, trofeos: 0, maxTrofeos: 0, items: [], equipo: { ejercito: "reino", piloto: "caballero", kart: "k_rojo" }, stats: {}, logros: [], dia: "", racha: 0, misiones: {}, cobradas: [], semana: "", ptsSemana: 0, diaria: "", rev: 0 }), tiene = (p, id) => GRATIS.includes(id) || p.items.includes(id), mem = { perfil: /* @__PURE__ */ new Map(), z: /* @__PURE__ */ new Map(), n: /* @__PURE__ */ new Map() }, leePerfil = async (id) => {
  if (redis) try {
    let s = await redis.get("p:" + id);
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
  return mem.perfil.get(id) ?? null;
}, ficha = (p) => ({ nombre: p.nombre, avatar: p.avatar, marco: p.marco, nivel: nivelDe(p.xp).nivel, trofeos: p.trofeos }), guardaPerfil = async (p) => {
  p.rev++;
  let s = "sem:" + p.semana;
  if (redis)
    try {
      let m = redis.pipeline().set("p:" + p.id, JSON.stringify(p)).hset("rk:n", p.id, JSON.stringify(ficha(p))).zadd("rk:liga", p.trofeos, p.id);
      p.ptsSemana && m.zadd("rk:" + s, p.ptsSemana, p.id).expire("rk:" + s, 86400 * 15), await m.exec();
    } catch (e2) {
      console.error("guardar", e2.message);
    }
  else
    mem.perfil.set(p.id, p), mem.n.set(p.id, ficha(p)), sumaMem("liga", p.id, p.trofeos), p.ptsSemana && sumaMem(s, p.id, p.ptsSemana);
}, sumaMem = (k, id, v) => {
  mem.z.has(k) || mem.z.set(k, /* @__PURE__ */ new Map()), mem.z.get(k).set(id, v);
}, marca = async (k, id, v, modo, ttl = 0) => {
  if (redis) {
    try {
      let m = redis.pipeline();
      modo === "max" ? m.zadd("rk:" + k, "GT", v, id) : m.zincrby("rk:" + k, v, id), ttl && m.expire("rk:" + k, ttl), await m.exec();
    } catch {
    }
    return;
  }
  let a = mem.z.get(k)?.get(id) ?? 0;
  sumaMem(k, id, modo === "max" ? Math.max(a, v) : a + v);
}, cacheTop = /* @__PURE__ */ new Map(), top = async (k, id) => {
  let c = cacheTop.get(k);
  if (!c || Date.now() - c.t > (redis ? 15e3 : 800)) {
    let pares = [], fichas = [];
    if (redis)
      try {
        let r = await redis.zrevrange("rk:" + k, 0, 49, "WITHSCORES");
        for (let i = 0; i < r.length; i += 2) pares.push([r[i], +r[i + 1]]);
        pares.length && (fichas = (await redis.hmget("rk:n", ...pares.map((p) => p[0]))).map((x) => x ? JSON.parse(x) : null));
      } catch {
      }
    else
      pares = [...mem.z.get(k) ?? []].sort((a, b) => b[1] - a[1]).slice(0, 50), fichas = pares.map((p) => mem.n.get(p[0]));
    c = { t: Date.now(), l: pares.map((p, i) => ({ id: p[0], v: p[1], ...fichas[i] })).filter((x) => x.nombre && x.v > 0) }, cacheTop.set(k, c);
  }
  let yo = c.l.findIndex((x) => x.id === id) + 1;
  if (!yo && redis) try {
    let r = await redis.zrevrank("rk:" + k, id);
    yo = r === null ? null : r + 1;
  } catch {
    yo = null;
  }
  return { l: c.l, yo: yo || null, fijo: !!redis };
}, alDia = (p) => {
  let d = hoy(), sem = semanaDe(), bono = 0;
  if (p.items ??= [], p.misiones ??= {}, p.cobradas ??= [], p.diaria ??= "", p.semana !== sem && (p.semana = sem, p.ptsSemana = 0), p.dia !== d) {
    let ayer = hoy(Date.now() - 864e5);
    p.racha = p.dia === ayer ? p.racha + 1 : 1, p.dia = d, p.misiones = {}, p.cobradas = [], bono = 20 + Math.min(7, p.racha) * 15, p.monedas += bono;
  }
  return bono;
};

// shared/abismo.ts
var ZONAS = [
  { id: "arrecife", nombre: "Arrecife", desde: 0 },
  { id: "algas", nombre: "Bosque de algas", desde: 700 },
  { id: "naufragio", nombre: "Cementerio de barcos", desde: 1700 },
  { id: "medusas", nombre: "Jard\xEDn de medusas", desde: 2900 },
  { id: "ciudad", nombre: "Ciudad hundida", desde: 4200 },
  { id: "fumarolas", nombre: "Fumarolas", desde: 5700 },
  { id: "fosa", nombre: "La Fosa", desde: 7500 }
];
var H = (zona, ...l2) => l2.map(([id, nombre], r) => ({ id, nombre, zona, r })), HALLAZGOS = [
  ...H(0, ["payaso", "Pez payaso"], ["tortuga", "Tortuga marina"], ["caballito", "Caballito dorado"]),
  ...H(1, ["estrella", "Estrella de mar"], ["pulpo", "Pulpo curioso"], ["nautilo", "Nautilo arco\xEDris"]),
  ...H(2, ["botella", "Mensaje en una botella"], ["ancla", "Ancla del capit\xE1n"], ["calavera", "Calavera con corona"]),
  ...H(3, ["medusa", "Medusa luna"], ["calamar", "Calamar de cristal"], ["reina", "Medusa reina"]),
  ...H(4, ["anfora", "\xC1nfora intacta"], ["mascara", "M\xE1scara de jade"], ["tridente", "Tridente de oro"]),
  ...H(5, ["cangrejo", "Cangrejo de lava"], ["rape", "Pez linterna"], ["perla", "Perla de fuego"]),
  ...H(6, ["dumbo", "Pulpo dumbo"], ["isopodo", "Is\xF3podo gigante"], ["kraken", "Ojo del kraken"])
], RAREZA = [{ n: "Com\xFAn", c: "#8fe3ff", mo: 25 }, { n: "Raro", c: "#c08bff", mo: 60 }, { n: "Legendario", c: "#ffd23f", mo: 150 }];
var MONEDAS_META = [20, 40, 80], METAS = [
  { id: "m1500", nivel: 0, txt: "Baja de 1,500 m", n: 1500, v: (_, p) => p },
  { id: "cof1", nivel: 0, txt: "Abre 2 cofres", n: 2, v: (c) => c.cof },
  { id: "via2", nivel: 0, txt: "Encuentra 2 hallazgos", n: 2, v: (c) => c.via.length },
  { id: "may500", nivel: 0, txt: "Da una respuesta de 500 m", n: 500, v: (c) => c.may },
  { id: "m2900", nivel: 1, txt: "Llega al Jard\xEDn de medusas", n: 2900, v: (_, p) => p },
  { id: "ra3", nivel: 1, txt: "Haz una racha de 3", n: 3, v: (c) => c.raM },
  { id: "ban2", nivel: 1, txt: "Planta 2 banderas", n: 2, multi: !0, v: (c) => c.ban },
  { id: "may800", nivel: 1, txt: "Da una respuesta de 800 m", n: 800, v: (c) => c.may },
  { id: "sin5", nivel: 1, txt: "Da 5 respuestas que nadie repita", n: 5, multi: !0, v: (c) => c.sin },
  { id: "m4200", nivel: 2, txt: "Llega a la Ciudad hundida", n: 4200, v: (_, p) => p },
  { id: "gor3", nivel: 2, txt: "Da 3 respuestas de 700 m", n: 3, v: (c) => c.gor },
  { id: "cof5", nivel: 2, txt: "Abre 5 cofres", n: 5, v: (c) => c.cof },
  { id: "ra5", nivel: 2, txt: "Haz una racha de 5", n: 5, v: (c) => c.raM }
];
var RARA = 350;

// shared/metas.ts
var PAGA_META = [20, 40, 80], l = (nivel, ...x) => x.map(([txt, k, n2, multi]) => ({ id: k + n2, nivel, txt, k, n: n2, multi })), METAS_DE = {
  ajedrez: [...l(0, ["Captura 3 piezas", "cap", 3], ["Enr\xF3cate", "enr", 1], ["Da un jaque", "jaq", 1]), ...l(1, ["Captura 7 piezas", "cap", 7], ["Da 4 jaques", "jaq", 4], ["Captura una torre", "cap_r", 1]), ...l(2, ["Captura a la dama rival", "cap_q", 1], ["Corona un pe\xF3n", "cor", 1], ["Da jaque mate", "mate", 1])],
  carreras: [...l(0, ["Gana 3 turbos derrapando", "der", 3], ["Usa tu poder 2 veces", "pod", 2], ["Rebasa 3 veces", "reb", 3, !0]), ...l(1, ["Gana 8 turbos derrapando", "der", 8], ["Usa tu poder 4 veces", "pod", 4], ["Termina en el podio", "top3", 1, !0]), ...l(2, ["Gana la carrera", "top1", 1, !0], ["Gana 15 turbos derrapando", "der", 15], ["Rebasa 10 veces", "reb", 10, !0])],
  cultura: [...l(0, ["Acierta 4 preguntas", "bien", 4], ["Acierta una en menos de 4 segundos", "rap", 1], ["Acierta con tu x2", "dob", 1]), ...l(1, ["Haz una racha de 3", "rac", 3], ["Acierta 6 preguntas", "bien", 6], ["Acierta 3 en menos de 4 segundos", "rap", 3]), ...l(2, ["Haz una racha de 5", "rac", 5], ["Acierta 2 dif\xEDciles", "dif", 2], ["Acierta 8 preguntas", "bien", 8])],
  bomba: [...l(0, ["Acierta 4 palabras", "pal", 4], ["Di una palabra de 8 letras", "lar", 8], ["Responde en menos de 4 segundos", "rap", 1]), ...l(1, ["Acierta 9 palabras", "pal", 9], ["Di una palabra de 10 letras", "lar", 10], ["Responde 4 veces en menos de 4 segundos", "rap", 4]), ...l(2, ["Gana una vida extra", "vid", 1], ["Di una palabra de 12 letras", "lar", 12], ["Acierta 16 palabras", "pal", 16])],
  royale: [...l(0, ["Abre 2 cofres", "cof", 2], ["Elimina a un rival", "baj", 1], ["Haz 100 de da\xF1o", "dan", 100]), ...l(1, ["Abre 5 cofres", "cof", 5], ["Elimina a 3 rivales", "baj", 3], ["Llega entre los 5 \xFAltimos", "top5", 1]), ...l(2, ["Elimina a 5 rivales", "baj", 5], ["S\xE9 quien queda en pie", "top1", 1], ["Haz 500 de da\xF1o", "dan", 500])]
}, eligeMetas = (j, n2) => {
  let m = METAS_DE[j];
  if (!m) return [];
  let r = [], ks = /* @__PURE__ */ new Set();
  for (let nivel of [0, 1, 2]) {
    let p = m.filter((x2) => x2.nivel === nivel && (n2 > 1 || !x2.multi)), q = p.filter((x2) => !ks.has(x2.k)), x = (q.length ? q : p)[Math.floor(Math.random() * (q.length || p.length))];
    x && (r.push(x.id), ks.add(x.k));
  }
  return r;
};

// server/tipos.ts
var azar = (a) => a[Math.floor(Math.random() * a.length)], baraja = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}, puestos = (l2) => {
  let o = [...l2].sort((a, b) => b.pts - a.pts);
  return o.map((x) => {
    let pos = 1 + o.filter((y) => y.pts > x.pts).length;
    return { pid: x.pid, pts: x.pts, pos, gano: pos === 1 && x.pts > 0 };
  });
};

// server/games/ajedrez.ts
var import_chess = __toESM(require_chess()), VAL = { p: 1, n: 3, b: 3, r: 5, q: 9 }, juego = (s) => {
  let c = new import_chess.Chess();
  for (let m of s.pgn) c.move(m);
  return c;
}, vivo = /* @__PURE__ */ new WeakMap(), tab = (s) => {
  let c = vivo.get(s);
  return c || vivo.set(s, c = juego(s)), c;
}, acaba = (c, gana, por2) => {
  let s = c.s;
  s.fin || (s.fin = { gana, por: por2 }, gana >= 0 && (s.pts[gana] += por2 === "mate" ? 100 : 60), c.todos({ k: "fin", fin: s.fin, pts: s.pts }), c.fin(c.jug.map((j, i) => ({ pid: j.pid, pts: s.pts[i], pos: gana < 0 || gana === i ? 1 : 2, gano: gana === i }))));
}, ajedrez = {
  crear(jug, op, now) {
    let h = jug.findIndex((j) => !j.bot), quiere = (op.color === "b" || op.color === "n") && jug.some((j) => j.bot) ? op.color === "b" ? 0 : 1 : Math.random() < 0.5 ? 0 : 1;
    h !== quiere && jug.reverse();
    let min = [0, 3, 5, 10, 15].includes(+op.min) ? +op.min : 10;
    return { pgn: [], fen: new import_chess.Chess().fen(), reloj: [min * 6e4, min * 6e4], turno: 0, desde: now + 3500, limite: min, inc: min && min <= 5 ? 2e3 : 0, pts: [0, 0], caidos: [[], []], ult: null, tablas: "", fin: null };
  },
  msg(c, pid, m, now) {
    let s = c.s;
    if (s.fin) return;
    let i = c.jug.findIndex((j) => j.pid === pid);
    if (!(i < 0))
      if (m.k === "mov") {
        if (m.bot && c.jug[1 - i].bot && (i = 1 - i), i !== s.turno) return;
        let g2 = tab(s), r;
        try {
          r = g2.move({ from: String(m.de), to: String(m.a), promotion: "qrbn".includes(m.pr) ? m.pr : "q" });
        } catch {
          return;
        }
        s.limite && (s.reloj[i] = Math.max(0, s.reloj[i] - Math.max(0, now - s.desde)) + s.inc), s.desde = now, s.turno = 1 - i, s.pgn.push(r.san), s.fen = g2.fen(), s.tablas = "";
        let gano = 0;
        r.captured && (gano += VAL[r.captured] * 10, s.caidos[i].push(r.captured), c.suma(c.jug[i].pid, "cap"), c.suma(c.jug[i].pid, "cap_" + r.captured)), r.promotion && (gano += 20, c.suma(c.jug[i].pid, "cor")), g2.isCheck() && (gano += 5, c.suma(c.jug[i].pid, "jaq")), /^O-O/.test(r.san) && c.suma(c.jug[i].pid, "enr"), g2.isCheckmate() && c.suma(c.jug[i].pid, "mate"), s.pts[i] += gano, s.ult = { de: r.from, a: r.to, san: r.san, pieza: r.piece, cap: r.captured, pr: r.promotion, fl: r.flags, i }, c.todos({ k: "mov", ...s.ult, n: s.pgn.length, fen: s.fen, reloj: s.reloj, desde: s.desde, now, pts: s.pts, gano, jaque: g2.isCheck(), caidos: s.caidos }), g2.isCheckmate() ? acaba(c, i, "mate") : g2.isStalemate() ? acaba(c, -1, "ahogado") : g2.isThreefoldRepetition() ? acaba(c, -1, "repetici\xF3n") : g2.isInsufficientMaterial() ? acaba(c, -1, "material insuficiente") : g2.isDraw() && acaba(c, -1, "regla de 50 jugadas");
      } else m.k === "rinde" ? acaba(c, 1 - i, "rendici\xF3n") : m.k === "tablas" ? c.jug[1 - i].bot ? s.pgn.length > 30 && Math.abs(s.pts[0] - s.pts[1]) < 30 ? acaba(c, -1, "acuerdo") : c.a(pid, { k: "aviso", t: "Tu rival rechaza las tablas" }) : s.tablas && s.tablas !== pid ? acaba(c, -1, "acuerdo") : (s.tablas = pid, c.todos({ k: "ofrece", pid })) : m.k === "no" && (s.tablas = "", c.todos({ k: "ofrece", pid: "" }));
  },
  tick(c, now) {
    let s = c.s;
    !s.fin && s.limite && s.reloj[s.turno] - (now - s.desde) <= 0 && (s.reloj[s.turno] = 0, acaba(c, 1 - s.turno, "tiempo"));
  },
  sale(c, pid) {
    let i = c.jug.findIndex((j) => j.pid === pid);
    i >= 0 && acaba(c, 1 - i, "abandono");
  },
  vista(c, _p, now) {
    return { ...c.s, now };
  }
};

// server/games/carreras.ts
var acaba2 = (c) => {
  let s = c.s;
  if (s.fin) return;
  s.fin = !0;
  let l2 = [...c.jug].sort((a, b) => {
    let x = s.autos[a.pid], y = s.autos[b.pid];
    return (x.fin ? 0 : 1) - (y.fin ? 0 : 1) || (x.fin && y.fin ? x.fin - y.fin : y.prog - x.prog);
  });
  c.fin(l2.map((j, i) => ({ pid: j.pid, pos: i + 1, pts: s.autos[j.pid].fin, gano: i === 0 && s.autos[j.pid].fin > 0, mejor: void 0 })));
}, mueve = (c, pid, de, e2) => {
  if (de !== pid && !(c.jug.find((j) => j.pid === de)?.bot && c.jug.find((j) => !j.bot && j.ok)?.pid === pid)) return;
  let a = c.s.autos[de];
  a && Array.isArray(e2) && e2.length === 9 && e2.every(Number.isFinite) && (a.e = e2, a.prog = e2[6], c.s.sucio = !0);
}, carreras = {
  crear(jug, op, now) {
    let pista2 = [0, 1, 2].includes(+op.pista) ? +op.pista : Math.floor(Math.random() * 3), vueltas = [1, 2, 3, 5].includes(+op.vueltas) ? +op.vueltas : 3;
    return { pista: pista2, vueltas, sale: now + 9e3, autos: Object.fromEntries(jug.map((j) => [j.pid, { e: [], prog: 0, fin: 0 }])), orden: jug.map((j) => j.pid), lug: [], cierra: 0, sucio: !1, ult: 0, min: 14e3 * vueltas, fin: !1 };
  },
  msg(c, pid, m, now) {
    let s = c.s;
    if (s.fin) return;
    if (m.k === "e" && Array.isArray(m.l)) {
      for (let x of m.l.slice(0, 12)) Array.isArray(x) && mueve(c, pid, x[0], x[1]);
      return;
    }
    let quien2 = m.de && c.jug.find((j) => j.pid === m.de)?.bot && c.jug.find((j) => !j.bot && j.ok)?.pid === pid ? m.de : pid, a = s.autos[quien2];
    if (a) {
      if (m.k === "der") return c.suma(pid, "der");
      if (m.k === "pod") return c.suma(pid, "pod");
      if (m.k === "ev") c.todos({ k: "ev", de: quien2, t: String(m.t).slice(0, 12), a: m.a, p: Array.isArray(m.p) ? m.p.slice(0, 4).map(Number) : void 0 });
      else if (m.k === "meta" && !a.fin && now - s.sale > s.min) {
        a.fin = now - s.sale;
        let pos = Object.values(s.autos).filter((x) => x.fin).length;
        c.todos({ k: "meta", pid: quien2, t: a.fin, pos }), s.cierra || (s.cierra = now + 25e3), c.jug.every((j) => s.autos[j.pid].fin || s.autos[j.pid].dnf) ? s.cierra = now + 1800 : c.jug.every((j) => j.bot || s.autos[j.pid].fin || s.autos[j.pid].dnf) && (s.cierra = Math.min(s.cierra, now + 6e3));
      }
    }
  },
  tick(c, now) {
    let s = c.s;
    if (!s.fin) {
      if (s.sucio && now - s.ult > 75 && (s.ult = now, s.sucio = !1, c.todos({ k: "e", t: now - s.sale, a: Object.fromEntries(c.jug.filter((j) => s.autos[j.pid].e.length).map((j) => [j.pid, s.autos[j.pid].e])) })), now - s.sale > 6e3 && Math.floor(now / 500) !== Math.floor((now - 50) / 500)) {
        let o = c.jug.filter((j) => !s.autos[j.pid].fin).sort((a, b) => s.autos[b.pid].prog - s.autos[a.pid].prog).map((j) => j.pid);
        for (let j of c.jug) if (!j.bot && s.lug.includes(j.pid) && o.includes(j.pid)) {
          let n2 = s.lug.filter((p, i) => i < s.lug.indexOf(j.pid) && o.indexOf(p) > o.indexOf(j.pid)).length;
          n2 && c.suma(j.pid, "reb", n2);
        }
        s.lug = o;
      }
      (s.cierra && now > s.cierra || now > s.sale + s.vueltas * 15e4) && acaba2(c);
    }
  },
  sale(c, pid, now) {
    let a = c.s.autos[pid];
    a && !a.fin && (a.dnf = !0, c.todos({ k: "fuera", pid })), c.jug.every((j) => j.bot || c.s.autos[j.pid].dnf || c.s.autos[j.pid].fin) && (c.s.cierra ||= now + 1e3);
  },
  vista(c, _p, now) {
    let s = c.s;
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
}, PREGUNTAS = Object.keys(T).flatMap((cat) => T[cat].split(`
`).map((l2, i) => {
  let [d, q, ok, ...no] = l2.split("|");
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
var Q = new Map(PREGUNTAS.map((p) => [p.id, p])), DUR = 14e3, abre2 = (c, now) => {
  let s = c.s, p = Q.get(s.qs[s.n]);
  s.fase = "previa", s.hasta = now + 2200, s.orden = baraja([p.ok, ...p.no]), s.resp = {}, s.doble = [], s.botT = {}, s.sum = {};
  for (let j of c.jug) j.bot && (s.botT[j.pid] = now + 2200 + 2500 + Math.random() * 9e3 / (1 + j.bot * 0.3));
  c.todos({ k: "estado", ...pub(c, now) });
}, pub = (c, now) => {
  let s = c.s, p = Q.get(s.qs[s.n]);
  return { n: s.n, de: s.qs.length, fase: s.fase, falta: s.hasta - now, dur: s.dur, cat: p.cat, dif: p.dif, q: p.q, op: s.fase === "previa" ? null : s.orden, pts: s.pts, racha: s.racha, ya: Object.keys(s.resp), ...s.fase === "revela" || s.fase === "fin" ? { ok: s.orden.indexOf(p.ok), resp: s.resp, sum: s.sum } : {} };
}, cierra = (c, now) => {
  let s = c.s, p = Q.get(s.qs[s.n]), ok = s.orden.indexOf(p.ok);
  for (let j of c.jug) {
    let r = s.resp[j.pid];
    if (r && r.r === ok) {
      s.racha[j.pid] = (s.racha[j.pid] ?? 0) + 1, s.bien[j.pid] = (s.bien[j.pid] ?? 0) + 1;
      let g2 = Math.round((400 + 100 * p.dif + 500 * (1 - r.t / s.dur) + Math.min(5, s.racha[j.pid] - 1) * 60) * (s.doble.includes(j.pid) ? 2 : 1));
      s.sum[j.pid] = g2, s.pts[j.pid] += g2, c.suma(j.pid, "bien"), c.suma(j.pid, "rac", s.racha[j.pid], !0), r.t < 4e3 && c.suma(j.pid, "rap"), s.doble.includes(j.pid) && c.suma(j.pid, "dob"), p.dif > 2 && c.suma(j.pid, "dif");
    } else
      s.racha[j.pid] = 0, s.sum[j.pid] = 0;
  }
  s.fase = "revela", s.hasta = now + 5200, c.todos({ k: "estado", ...pub(c, now) });
}, cultura = {
  crear(jug, op, now) {
    let todas = Object.keys(CATEGORIAS), ask = (Array.isArray(op.cats) ? op.cats : []).filter((x) => todas.includes(x)), cats = ask.length ? ask : todas, n2 = [7, 10, 15].includes(+op.n) ? +op.n : 10, qs = [], cola = [];
    for (; qs.length < n2; ) {
      cola.length || (cola = baraja([...cats]));
      let cat = cola.pop(), l2 = PREGUNTAS.filter((p) => p.cat === cat && !qs.includes(p.id));
      l2.length && qs.push(azar(l2).id);
    }
    let cero = () => Object.fromEntries(jug.map((j) => [j.pid, 0]));
    return { qs, n: -1, fase: "previa", hasta: now + 3200, dur: DUR, orden: [], pts: cero(), racha: cero(), bien: cero(), resp: {}, com: Object.fromEntries(jug.map((j) => [j.pid, { m: 1, d: 1 }])), doble: [], botT: {}, sum: {} };
  },
  msg(c, pid, m, now) {
    let s = c.s;
    if (!(s.n < 0 || s.fase !== "pregunta" || s.resp[pid] || !(pid in s.pts)))
      if (m.k === "resp" && m.r >= 0 && m.r < 4)
        s.resp[pid] = { r: m.r | 0, t: Math.max(0, s.dur - (s.hasta - now)) }, c.todos({ k: "ya", pid });
      else if (m.k === "mitad" && s.com[pid].m > 0) {
        s.com[pid].m--;
        let p = Q.get(s.qs[s.n]);
        c.a(pid, { k: "mitad", fuera: baraja([0, 1, 2, 3].filter((i) => s.orden[i] !== p.ok)).slice(0, 2) });
      } else m.k === "doble" && s.com[pid].d > 0 && (s.com[pid].d--, s.doble.push(pid), c.a(pid, { k: "doble" }));
  },
  tick(c, now) {
    let s = c.s;
    if (s.fase !== "fin") {
      if (s.fase === "pregunta") {
        let p = Q.get(s.qs[s.n]);
        for (let j of c.jug) if (j.bot && !s.resp[j.pid] && now >= s.botT[j.pid]) {
          let sabe = Math.random() < [0, 0.42, 0.6, 0.8][j.bot] - (p.dif - 2) * 0.12, ok = s.orden.indexOf(p.ok);
          s.resp[j.pid] = { r: sabe ? ok : azar([0, 1, 2, 3].filter((i) => i !== ok)), t: s.dur - (s.hasta - now) }, c.todos({ k: "ya", pid: j.pid });
        }
        if (now >= s.hasta || c.jug.every((j) => s.resp[j.pid] || !j.bot && !j.ok)) return cierra(c, now);
      }
      if (!(now < s.hasta)) {
        if (s.n < 0)
          return s.n = 0, abre2(c, now);
        s.fase === "previa" ? (s.fase = "pregunta", s.hasta = now + s.dur, c.todos({ k: "estado", ...pub(c, now) })) : s.fase === "revela" && (s.n + 1 < s.qs.length ? (s.n++, abre2(c, now)) : (s.fase = "fin", c.fin(puestos(c.jug.map((j) => ({ pid: j.pid, pts: s.pts[j.pid] }))).map((p) => ({ ...p, mejor: p.pts })))));
      }
    }
  },
  vista(c, pid, now) {
    return c.s.n < 0 ? { k: "estado", n: -1, falta: c.s.hasta - now, pts: c.s.pts } : { k: "estado", ...pub(c, now), com: pid ? c.s.com[pid] : null, mia: pid ? c.s.resp[pid]?.r : null };
  }
};

// server/abismo-extra.ts
var EXTRA = {
  "Un pa\xEDs de Am\xE9rica Latina": "Hait\xED/Haiti,Rep\xFAblica Dominicana/RD/Dominican Republic,Belice/Belize,Guyana,Surinam,Trinidad y Tobago/Trinidad,Jamaica,Guayana Francesa",
  "Un pa\xEDs de \xC1frica": "Rep\xFAblica Democr\xE1tica del Congo/RDC/RD Congo/DRC,Rep\xFAblica Centroafricana/Centro\xE1frica/RCA,Santo Tom\xE9 y Pr\xEDncipe/Santo Tom\xE9,Sahara Occidental/S\xE1hara Occidental",
  "Un pa\xEDs de Asia": "Emiratos \xC1rabes Unidos/EAU/UAE/Dubai,Corea del Sur/Korea,Hong Kong,Macao,Timor Oriental/Timor Leste,Arabia Saudita/Arabia,Birmania/Burma,Palestina/Gaza",
  "Un pa\xEDs de Europa": "Inglaterra/England/UK/Gran Breta\xF1a/Great Britain,Holanda/Holland,Rep\xFAblica Checa/Czech Republic,Escocia/Scotland,Gales/Wales,Irlanda del Norte/Northern Ireland,Bielorrusia/Belar\xFAs,Vaticano/Santa Sede,Kazajist\xE1n/Kazakhstan",
  "Una capital europea": "Londres/London,Roma/Rome,Lisboa/Lisbon,Atenas/Athens,Mosc\xFA/Moscow,Viena/Vienna,Bruselas/Brussels,Praga/Prague,Varsovia/Warsaw,Estocolmo/Stockholm,Copenhague/Copenhagen,Kiev/Kyiv,Bucarest/Bucharest,Reikiavik/Reykjavik,Belgrado/Belgrade,Vaticano/Ciudad del Vaticano,Edimburgo/Edinburgh,Cardiff,Belfast,Ankara,Tiflis/Tbilisi,Erev\xE1n/Yerevan,Bak\xFA,Astan\xE1",
  "Un estado de M\xE9xico": "Nuevo Le\xF3n/NL,Quintana Roo/QRoo/Q Roo,Estado de M\xE9xico/Edomex/Edo Mex,Baja California/BC/Baja California Norte,Ciudad de M\xE9xico/DF/Distrito Federal/Mexico City,San Luis Potos\xED/San Luis,Jalisco/Jal,Veracruz/Ver,Michoac\xE1n/Mich,Tamaulipas/Tamps,Quer\xE9taro/Qro,Guanajuato/Gto,Aguascalientes/Ags,Chihuahua/Chih,Coahuila/Coah,Durango/Dgo,Sinaloa/Sin,Sonora/Son,Zacatecas/Zac,Tabasco/Tab,Campeche/Camp,Nayarit/Nay,Colima/Col,Tlaxcala/Tlax,Morelos/Mor,Hidalgo/Hgo,Guerrero/Gro,Oaxaca/Oax,Puebla/Pue,Yucat\xE1n/Yuc,Chiapas/Chis",
  "Un r\xEDo del mundo": "Amazonas/Amazon,Nilo/Nile,Bravo/R\xEDo Grande,T\xE1mesis/Thames,Sena/Seine,Danubio/Danube,Yangts\xE9/Yangtse/Azul,Rin/Rhine,Tajo/Tagus,\xC9ufrates/Euphrates,Amarillo/Yellow River,La Plata/R\xEDo de la Plata/Plata,Mapocho,Maipo,Atoyac,Santiago,Nazas,Conchos,Yaqui,Fuerte,Mayo,Coatzacoalcos,Tula,Suchiate,Moctezuma,Hondo,Pilcomayo,Bermejo,Madeira,Negro,Xing\xFA,Tapaj\xF3s,Tocantins,San Francisco,Putumayo,Caquet\xE1,Ucayali,Mara\xF1\xF3n,Cauca,Atrato,Apure,Caron\xED,Esequibo,Salado,Mi\xF1o,Segura,J\xFAcar,Turia,Manzanares,Pisuerga,Tormes,Genil,Llobregat,Guadiana,Garona/Garonne,Mosa/Meuse,Mosela,Meno/Main,Neckar,Isar,Spree,\xD3der,Drava,Sava,Tisza,Adigio,Rubic\xF3n,Shannon,Severn,Mersey,Clyde,Neva,Kama,Ural,Dni\xE9ster,Bug,Amur,Irtish,Angara,Perla/Pearl,Rojo/Red River,Chao Phraya,Brahmaputra,Yamuna,Godavari,Krishna,Senegal,Volta,Orange,Okavango,Ubangi,Darling,Ohio,Potomac,Columbia,Snake,Arkansas,Tennessee,San Lorenzo/Saint Lawrence,Mackenzie,Fraser,Platte,Sacramento,Pecos,Gila,Delaware,Han,Urubamba,Mantaro,R\xEDmac,Guayas,Napo,Beni,Mamor\xE9,Tuxpan,Nautla,Verde,San Juan,San Pedro,Culiac\xE1n,Humaya,Tamazula,Sin\xFA,Meta,Guaviare,Arauca,Loa,Baker,Futaleuf\xFA,Itata,Maule,Tolt\xE9n,Limay,Chubut",
  "Una isla del mundo": "Haw\xE1i/Hawaii,Groenlandia/Greenland,Islandia/Iceland,Sicilia/Sicily,Isla de Pascua/Easter Island/Pascua,Creta/Crete,Cerde\xF1a/Sardinia,C\xF3rcega/Corsica,Chipre/Cyprus,Rodas/Rhodes,La Espa\xF1ola/Hispaniola/Rep\xFAblica Dominicana/Hait\xED,Gran Breta\xF1a/Great Britain/Inglaterra,Irlanda/Ireland,Jap\xF3n/Japan,Manhattan,Long Island,Staten Island,Maui,Oahu,Kauai,Alcatraz,Gal\xE1pagos,Bahamas,Bermudas/Bermuda,Maldivas/Maldives,Seychelles,Mauricio/Mauritius,Reuni\xF3n,Fiyi/Fiji,Samoa,Tonga,Guam,Palaos/Palau,Singapur/Singapore,Taiw\xE1n/Formosa,Hong Kong,Filipinas/Philippines,Luz\xF3n,Mindanao,Ceb\xFA,Boracay,Palawan,Lombok,Komodo,Flores,C\xE9lebes/Sulawesi,Timor,Phuket,Koh Samui,Phi Phi/Koh Phi Phi,Langkawi,Hainan,Kyushu,Shikoku,Okinawa,Iwo Jima,Sajal\xEDn,Nueva Zelanda/New Zealand,Moorea,Vanuatu,Nueva Caledonia,Salom\xF3n,Guadalcanal,Kiribati,Tuvalu,Nauru,Granada/Grenada,Santa Luc\xEDa/Saint Lucia,Dominica,Guadalupe,Antigua,Barbuda,Tobago,Bonaire,San Mart\xEDn/Saint Martin,Anguila,Montserrat,San Bartolom\xE9/St Barts,Caim\xE1n/Gran Caim\xE1n/Cayman,Turcas y Caicos,Islas V\xEDrgenes/Virgin Islands,Roat\xE1n,Utila,Ometepe,San Andr\xE9s,Providencia,Margarita,Los Roques,Gorgona,Coco/Isla del Coco,Tortuga,Fernando de Noronha,Florian\xF3polis,Ilha Grande/Isla Grande,Isla del Sol,Taquile,Malvinas/Falkland/Falklands,Tierra del Fuego,Juan Fern\xE1ndez/Robinson Crusoe,Formentera,La Palma,La Gomera,El Hierro,La Graciosa,Azores,Elba,Ischia,Stromboli,Lampedusa,Murano,Burano,Venecia,Lesbos,Naxos,Paros,Milos,Kos,Samos,Qu\xEDos,Delos,Zakynthos/Zante,Cefalonia,Eubea,Hvar,Krk,Gozo,Man/Isla de Man,Skye,Wight,Jersey,Guernsey,Orcadas,Shetland,H\xE9bridas,Feroe,Gotland,Baffin,Ellesmere,Victoria,Vancouver,Pr\xEDncipe Eduardo,Kodiak,Aleutianas,Santa Elena,Ascensi\xF3n,Cabo Verde,Gor\xE9e,Comoras,Mayotte,Djerba,Bahr\xE9in,Ormuz,Andam\xE1n,Diego Garc\xEDa,Navidad/Christmas Island,Contoy,Tibur\xF3n,Esp\xEDritu Santo,Mar\xEDas/Islas Mar\xEDas,Marietas,Janitzio,Carmen/Ciudad del Carmen,Sacrificios,San Juan de Ul\xFAa,Revillagigedo,Socorro,Clipperton",
  "Una moneda oficial del mundo": "D\xF3lar/Dollar/USD,Euro/EUR,Peso/MXN,Libra/Pound/GBP,Yen/JPY,Yuan/CNY,Franco/Franc/CHF,Rublo/Ruble,Rupia/Rupee,Corona/Krona/Krone,S\xE9quel/Sh\xE9quel,D\xEDrham/Dirham,Chel\xEDn/Shilling,Zloty/Esloti,Hryvnia/Grivnia,Forinto/Forint,Rufiyaa,Afgani,Metical,Ariary,Kuna,Lek,Dram,Manat,Som,Sum,Somoni,Riel,Pataca,Leone,Loti,Lilangeni,Nakfa,Uguiya,Vatu,Tala,Denar,Marco,Escudo,Kwanza,Kyat",
  "Un elemento qu\xEDmico": "Hidr\xF3geno/Hydrogen/H,Helio/Helium/He,Litio/Lithium/Li,Berilio/Beryllium/Be,Boro/Boron/B,Carbono/Carbon/Carb\xF3n,Nitr\xF3geno/Nitrogen/N,Ox\xEDgeno/Oxygen/O,Fl\xFAor/Fluorine/F,Ne\xF3n/Ne,Sodio/Sodium/Na,Magnesio/Magnesium/Mg,Aluminio/Aluminum/Al,Silicio/Silicon/Si,F\xF3sforo/Phosphorus/P,Azufre/Sulfur/S,Cloro/Chlorine/Cl,Arg\xF3n/Ar,Potasio/Potassium/K,Calcio/Calcium/Ca,Escandio/Scandium/Sc,Titanio/Titanium/Ti,Vanadio/Vanadium/V,Cromo/Chromium/Cr,Manganeso/Manganese/Mn,Hierro/Iron/Fe,Cobalto/Cobalt/Co,N\xEDquel/Nickel/Ni,Cobre/Copper/Cu,Zinc/Zn,Galio/Gallium/Ga,Germanio/Germanium/Ge,Ars\xE9nico/Arsenic/As,Selenio/Selenium/Se,Bromo/Bromine/Br,Kript\xF3n/Krypton/Kr,Rubidio/Rubidium/Rb,Estroncio/Strontium/Sr,Itrio/Yttrium/Y,Circonio/Zirconio/Zirconium/Zr,Niobio/Niobium/Nb,Molibdeno/Molybdenum/Mo,Tecnecio/Technetium/Tc,Rutenio/Ruthenium/Ru,Rodio/Rhodium/Rh,Paladio/Palladium/Pd,Plata/Silver/Ag,Cadmio/Cadmium/Cd,Indio/Indium/In,Esta\xF1o/Tin/Sn,Antimonio/Antimony/Sb,Telurio/Teluro/Te,Yodo/Iodo/Iodine/I,Xen\xF3n/Xe,Cesio/Cesium/Cs,Bario/Barium/Ba,Lantano/La,Cerio/Ce,Praseodimio/Pr,Neodimio/Nd,Prometio/Promecio/Pm,Samario/Sm,Europio/Eu,Gadolinio/Gd,Terbio/Tb,Disprosio/Dy,Holmio/Ho,Erbio/Er,Tulio/Tm,Iterbio/Yb,Lutecio/Lu,Hafnio/Hf,T\xE1ntalo/Tantalio/Ta,Wolframio/Volframio/Tungsten/W,Renio/Re,Osmio/Os,Iridio/Iridium/Ir,Platino/Platinum/Pt,Oro/Gold/Au,Mercurio/Mercury/Hg,Talio/Tl,Plomo/Lead/Pb,Bismuto/Bi,Polonio/Po,Astato/At,Rad\xF3n/Rn,Francio/Fr,Radio/Radium/Ra,Actinio/Ac,Torio/Th,Protactinio/Pa,Uranio/Uranium/U,Neptunio/Np,Plutonio/Plutonium/Pu,Americio/Am,Curio/Cm,Berkelio/Bk,Californio/Cf,Einstenio/Es,Fermio/Fm,Mendelevio/Md,Nobelio/No,Lawrencio/Laurencio/Lr,Rutherfordio/Rf,Dubnio/Db,Seaborgio/Sg,Bohrio/Bh,Hasio/Hs,Meitnerio/Mt,Darmstatio/Darmstadtio/Ds,Roentgenio/Rg,Copernicio/Cn,Nihonio/Nh,Flerovio/Fl,Moscovio/Mc,Livermorio/Lv,Teneso/Ts,Oganes\xF3n/Og",
  "Un hueso del cuerpo humano": "Cr\xE1neo/Skull/Calavera,Costilla/Rib,Radio/Radius,Clav\xEDcula/Clavicle,Columna/Columna vertebral/Espina dorsal/Spine,R\xF3tula/Patela/Rodilla,Mand\xEDbula/Quijada/Jaw/Maxilar inferior,Om\xF3plato/Paletilla,Falange/Dedo/Falangina/Falangeta,V\xE9rtebra/Cervical/Lumbar/Dorsal/Tor\xE1cica,Cadera/Hip/Il\xEDaco/Coxal,Coxis/Tailbone/Rabadilla,Carpo/Mu\xF1eca,Tarso/Tobillo,Calc\xE1neo/Tal\xF3n,Nasal/Nariz/Tabique,P\xF3mulo/Malar,Maxilar/Maxilar superior,Temporal/Sien,Frontal/Frente,Cuneiforme/Cu\xF1a,Capitado/Hueso grande/Grande,Cornete/Cornete inferior,Sesamoideo,Mastoides,Ap\xF3fisis xifoides/Xifoides,Manubrio,Troc\xE1nter,Acromion,Ol\xE9cranon/Codo",
  "Una cient\xEDfica o un cient\xEDfico famoso": "Hip\xF3crates,Galeno,Andreas Vesalio,William Harvey,Robert Hooke,Antonie van Leeuwenhoek/Leeuwenhoek,Robert Koch,Edward Jenner,Jonas Salk,Joseph Lister,Ignaz Semmelweis,Christiaan Huygens,Tycho Brahe,Giordano Bruno,Edmond Halley,William Herschel,Caroline Herschel,Pierre Curie,Ir\xE8ne Joliot-Curie/Joliot Curie,Henri Becquerel,Wilhelm R\xF6ntgen/Roentgen,J. J. Thomson,James Chadwick,Otto Hahn,John Dalton,Amedeo Avogadro,Joseph Priestley,Henry Cavendish,Linus Pauling,Fritz Haber,Dorothy Hodgkin,Robert Bunsen,Alfred Nobel,Louis de Broglie/De Broglie,Wolfgang Pauli,Max Born,John von Neumann/Von Neumann,Kurt G\xF6del,Bernhard Riemann,Pierre de Fermat,Leibniz,Ren\xE9 Descartes,Joseph Fourier,Pierre-Simon Laplace,Lagrange,Fibonacci,Tales de Mileto/Tales,Dem\xF3crito,Erat\xF3stenes,Hiparco,Al-Juarismi/Al Khwarizmi,Avicena,Georges Lema\xEEtre,Peter Higgs,Murray Gell-Mann/Gell Mann,Edward Teller,Kip Thorne,Roger Penrose,Neil deGrasse Tyson,Michio Kaku,Brian Cox,Bill Nye,Brian Greene,Richard Dawkins,Alfred Russel Wallace,Jean-Baptiste Lamarck,Georges Cuvier,Mary Anning,Dian Fossey,Rachel Carson,Jacques Cousteau,David Attenborough,Tim Berners-Lee/Berners Lee,Grace Hopper,Charles Babbage,Claude Shannon,Linus Torvalds,Geoffrey Hinton,Yann LeCun,Yoshua Bengio,Demis Hassabis,Marvin Minsky,Margaret Hamilton,Hedy Lamarr,Mae Jemison,Dorothy Vaughan,Mary Jackson,Henrietta Leavitt,Cecilia Payne,Maryam Mirzajani/Mirzakhani,Sof\xEDa Kovalevskaya,Sophie Germain,\xC9milie du Ch\xE2telet,Jennifer Doudna,Emmanuelle Charpentier,Katalin Karik\xF3,Tu Youyou,Donna Strickland,Andrea Ghez,Wernher von Braun/Von Braun,Konstant\xEDn Tsiolkovski,Robert Goddard,Alexander Graham Bell/Graham Bell,Samuel Morse,Guglielmo Marconi,Hermanos Wright/Wright,James Watt,James Joule,Lord Kelvin,Anders Celsius,Daniel Fahrenheit,Heinrich Hertz,Georg Ohm,Charles Coulomb,Benjamin Franklin,Ludwig Boltzmann,Ernst Mach,Christian Doppler,L\xE9on Foucault,Iv\xE1n P\xE1vlov,B. F. Skinner,Jean Piaget,Carl Jung,Oliver Sacks,Alfred Wegener,Bernardo Houssay,Luis Leloir,C\xE9sar Milstein,Ren\xE9 Favaloro,Carlos Finlay,Manuel Elkin Patarroyo,Rodolfo Llin\xE1s,Humberto Maturana,Julieta Fierro,Jos\xE9 Antonio Alzate,Matilde Montoya,Susana L\xF3pez Charret\xF3n,Eva Ram\xF3n Gallegos,Margarita Salas,Mariano Barbacid,Karl Landsteiner,Frederick Banting,Christiaan Barnard,Anthony Fauci,Imhotep,Aryabhata,Satyendra Nath Bose",
  "Una luna o planeta del sistema solar": "Luna/Moon,Tierra/Earth,Marte/Mars,Saturno/Saturn,Mercurio/Mercury,Neptuno/Neptune,Urano/Uranus,Plut\xF3n/Pluto,Gan\xEDmedes/Ganymede,Calisto/Callisto,Enc\xE9lado/Enceladus,Caronte/Charon,Rea/Rhea,Febe/Phoebe,Quaoar,Orcus,Gonggong,Vesta,Elara,Pas\xEDfae,Sinope,Lisitea,Carme,Anank\xE9,Leda,Tebe,Adrastea,Metis,Telesto,Calipso,Helena,Dafnis,Cordelia,Ofelia,Bianca,Cr\xE9sida,Desd\xE9mona,Julieta,Porcia,Rosalinda,Belinda,Perdita,Cupido,Mab,Sicorax,Calib\xE1n,Pr\xF3spero,Setebos,N\xE1yade,Talasa,Despina,Galatea,Halimede,Disnomia,Namaka",
  "Un mam\xEDfero que empiece con C": "Capibara/Carpincho/Chig\xFCire,Cobayo/Conejillo de indias,Cerdo/Cochino/Chancho/Cuino,Chango/Chimpancito,Ceb\xFA,Chivo,Cachorro,Can,Coat\xED/Cuat\xED/Cusumbo,Cacomixtle/Cacomiztle,Cabra mont\xE9s,Cordero,Canguro rojo,Chita/Cheetah,Caballito,Cimarr\xF3n/Carnero cimarr\xF3n,Cobo,Corzuela,Coend\xFA,Cachicamo,Calder\xF3n/Ballena piloto,Corsac,Culpeo,C\xE9rvido,Cervatillo,Canguro rata,Canguro arbor\xEDcola",
  "Una raza de perro": "Pastor alem\xE1n/German shepherd,Labrador/Labrador retriever,Husky/Husky siberiano/Siberian husky,Poodle/French poodle,Bulldog/French bulldog,Salchicha/Perro salchicha/Dachsund,Xoloitzcuintle/Xoloescuincle/Pel\xF3n mexicano,Pastor belga/Malinois,San Bernardo/Saint Bernard,Gran dan\xE9s/Dogo alem\xE1n/Great dane,D\xE1lmata/Dalmatian,Pug/Carlino,Pomerania/Pomeranian/Lul\xFA/Spitz,Yorkshire/Yorkie,Pitbull/Pit bull,American Staffordshire/Staffordshire/Amstaff,American bully/Bully,Doberman/Pinscher,Shih tzu/Shitzu,Pastor australiano/Australian shepherd/Aussie,Boyero australiano/Blue heeler/Heeler,Boyero de Berna/Bern\xE9s/Bernese,Airedale terrier/Airedale,West highland/Westie,Scottish terrier/Terrier escoc\xE9s,Fox terrier,Terrier,Boston terrier,Cairn terrier,Mast\xEDn napolitano,Mast\xEDn tibetano,Bullmastiff,Dogo de Burdeos,Presa canario/Dogo canario,Fila brasile\xF1o,Tosa inu,Antiguo pastor ingl\xE9s/Bobtail,Pastor de los Pirineos/Gran Pirineo,Pastor cauc\xE1sico,Kangal/Pastor de Anatolia,Pastor de Shetland/Sheltie,Puli,Braco alem\xE1n/Braco,Springer spaniel/Springer,Cavalier king Charles/Cavalier/King Charles,Perro de agua,Bloodhound/Sabueso,Foxhound,Greyhound/Galgo ingl\xE9s,Galgo italiano,Saluki,Lobero irland\xE9s/Wolfhound,Rhodesian ridgeback/Ridgeback,Perro del fara\xF3n/Fara\xF3n,Crestado chino,Peruano sin pelo,Affenpinscher,Grif\xF3n de Bruselas/Grif\xF3n,Bich\xF3n habanero/Habanero,Coton de Tulear,Spitz japon\xE9s,Spitz alem\xE1n,Schipperke,Keeshond,Lagotto romagnolo/Lagotto,Goldendoodle,Labradoodle,Cockapoo,Maltipoo,Mestizo/Criollo/Callejero,Kelpie,Catahoula,Boerboel,Bedlington terrier,Norfolk terrier,Kerry blue terrier,Silky terrier,Boyero de Flandes/Bouvier,Beauceron,Briard",
  "Un ave": "\xC1guila/Eagle/Aguilucho/\xC1guila real/\xC1guila calva,\xC1guila arp\xEDa/Arp\xEDa/Harp\xEDa,Paloma/Pigeon/Pich\xF3n/Dove,T\xF3rtola,Gallina/Chicken/Pollo/Hen,Loro/Parrot/Papagayo,Pato/Duck,B\xFAho/Owl,Colibr\xED/Hummingbird/Chuparrosa/Picaflor,Cuervo/Crow/Raven,Perico/Periquito/Parakeet,Ping\xFCino/Penguin,Halc\xF3n/Falcon/Hawk,Avestruz/Ostrich,Pavo real/Peacock,Cisne/Swan,Gaviota/Seagull,Gorri\xF3n/Sparrow,P\xE1jaro carpintero/Woodpecker,Buitre/Vulture,Ganso/Goose/Oca,Zopilote/Gallinazo/Aura,Cacat\xFAa/Ninfa,Golondrina/Swallow,Garza/Heron,Cig\xFCe\xF1a/Stork,Pavo/Turkey,Urraca/Magpie,Petirrojo/Robin,Correcaminos/Roadrunner,Grulla/Crane,Zanate/Tordo,Agapornis/Inseparable,Frailecillo/Puffin,Pinz\xF3n/Finch,Diamante mandar\xEDn,Cenzontle/Sinsonte/Mockingbird,Dodo,Moa,Loro yaco/Yaco,Arrendajo/Blue jay/Chara,Ave del para\xEDso,Ave lira,C\xE1lao,Turaco,Kookaburra/Cucaburra,Cuco/Cuc\xFA/Cuclillo,Calandria,Alondra,Vencejo,Lavandera,Herrerillo,Carbonero,Curruca,Zorzal,Reyezuelo,Oriol/Bolsero,T\xE1ngara,Azulejo,Alcaud\xF3n,Papamoscas,Benteveo/Bienteveo,Tejedor,Chotacabras,Gu\xE1charo,Trog\xF3n,Momoto,Tijereta,P\xE1jaro bobo/Bobo de patas azules/Bobo,Charr\xE1n,Chorlito,Playero,Correlimos,Zarapito,Alcarav\xE1n,Avoceta,Focha,Gallareta,Jacana,Somormujo,Zampull\xEDn,Colimbo,Cerceta,Pato mandar\xEDn,Esp\xE1tula,Jabir\xFA,Marab\xFA,P\xE1jaro secretario/Secretario,Azor,Ratonero,Cern\xEDcalo,Caracara,\xC1guila pescadora/Osprey,Mochuelo,Autillo,C\xE1rabo,Urogallo,Gallina de Guinea/Guinea,Hocofais\xE1n,Tinam\xFA,Kea,Takahe,Corneja,Grajo,Junco,Petrel,Pardela,Min\xE1,Tero,Chimango,Carancho,Chingolo,Chaj\xE1,Loica",
  "Una fruta": "Manzana/Apple,Pl\xE1tano/Guineo/Cambur/Banano,Naranja/Orange,Fresa/Strawberry,Uva/Grape,Pera/Pear,Sand\xEDa/Watermelon/Patilla,Pi\xF1a/Pineapple/Anan\xE1/Anan\xE1s,Papaya/Lechosa,Durazno/Peach,Lim\xF3n/Lemon,Cereza/Cherry/Guinda,Mandarina/Tangerine/Clementina,Guayaba/Guava,Coco/Coconut,Toronja/Grapefruit,Ciruela/Plum,Maracuy\xE1/Parchita/Passion fruit/Fruta de la pasi\xF3n,Frambuesa/Raspberry,Mora/Blackberry,Ar\xE1ndano/Blueberry/Mora azul/Cranberry,Granada/Pomegranate,Higo/Fig/Breva,Aguacate/Avocado,Tuna/Prickly pear/Higo chumbo,Pitahaya/Dragon fruit/Fruta del drag\xF3n,Chabacano/Apricot/Damasco,Guan\xE1bana/Soursop,Lima/Lime,Caqui/Kaki/Persim\xF3n,Yaca/Jackfruit/Jaca,Lichi/Litchi/Lychee,Carambola/Starfruit/Fruta estrella,Mangost\xE1n/Mangostino,Zapote/Zapote negro,Chicozapote/Chico zapote,Noni,Uchuva/Physalis/Aguaymanto,Lulo/Naranjilla,Tomate de \xE1rbol/Tamarillo,Granadilla,Curuba,Boroj\xF3,Copoaz\xFA,A\xE7a\xED/Asa\xED,Camu camu,Guaran\xE1,Jobo,Mara\xF1\xF3n/Caj\xFA,Xoconostle,Garambullo,Anona,Atemoya,Jocote,Icaco,Guam\xFAchil,Tomate/Tomato/Jitomate,Aceituna/Oliva/Olive,Pepino/Cucumber,Calabaza,Fruta del pan/Breadfruit,Grosella/Currant,Sa\xFAco/Elderberry,Goji,Madro\xF1o,Endrina,Azufaifa/J\xEDnjol/Jujube,Bergamota,Yuzu,Cidra,Mano de Buda,Naranja agria,Tangelo,Paraguaya,Pl\xE1tano macho/Plantain,Santol,Ackee,Kiwano,Pepino dulce,Babaco,Chontaduro,Algarroba,Nuez,Mirtilo,Jabuticaba,Pitanga,Caimito,Cacao,Mamoncillo/Quenepa",
  "Un lenguaje de programaci\xF3n": "JavaScript/JS/Node/Node js/React,TypeScript/TS,Python/Py,C++/CPP/C plus plus/C mas mas,C#/CSharp,Basic/VB/VBA/VB NET,HTML/HTML5/CSS,SQL/MySQL/PL SQL/T-SQL/PostgreSQL,Ensamblador/ASM/Assembler,Objective-C/ObjC,Matlab/Octave,Bash/Shell/SH/Zsh,Delphi/Object Pascal,GDScript/Godot,Mathematica/Wolfram,Arduino,LabVIEW,Verilog/VHDL,WebAssembly/WASM,LaTeX/TeX,PSeInt,FoxPro/Visual FoxPro,Luau/Roblox,Blueprints,SAS,SPSS,Snap,Turbo Pascal,B,BCPL,Maple,Clipper,Regex",
  "Una empresa de tecnolog\xEDa": "Google/Alphabet,Meta/Instagram/WhatsApp,Microsoft/Windows/Xbox/LinkedIn,Amazon/AWS/Twitch,HP/HPE/Compaq,Sony/PlayStation,Twitter/X com,Mercado Libre/MercadoLibre/Mercado Pago,Yahoo,eBay,Reddit,Snapchat/Snap,Pinterest,Telegram,Discord,Lyft,DiDi,DoorDash,Booking,Expedia,Roku,Hulu,Epic Games/Epic,Valve/Steam,Electronic Arts/EA,Activision/Blizzard,Ubisoft,Rockstar/Rockstar Games,Riot Games/Riot,Roblox,Unity,Capcom,Konami,Sega,Bandai Namco/Namco,Square Enix,Atari,Supercell,Mojang,GoDaddy,Hostinger,WordPress/Automattic,Wix,Squarespace,Canva,Notion,Trello,Asana,HubSpot,Zendesk,Intuit,Workday,ServiceNow,Splunk,Datadog,Elastic,HashiCorp,Docker,GitLab,JetBrains,Netlify,Heroku,DigitalOcean/Digital Ocean,Supabase,Upstash,Redis,Firebase,Okta,CrowdStrike,Palo Alto Networks/Palo Alto,Fortinet,McAfee,Norton/Symantec,Kaspersky,Avast,ESET,Bitdefender,Block/Square,Revolut,Nubank/Nu,Clip,Bitso,Coinbase,Binance,Klarna,Globant,Softtek,Telcel/Am\xE9rica M\xF3vil/Telmex/Claro,Telef\xF3nica/Movistar,AT&T/ATT,Verizon,T-Mobile,Vodafone,Orange,Comcast,Starlink,Blue Origin,Rivian,BYD,Waymo,Boston Dynamics,DJI,GoPro,Garmin,Fitbit,Bose,JBL,Beats,Razer,Corsair,Kingston,MSI,Gigabyte,Western Digital,Seagate,SanDisk,Alienware,Realme,OnePlus/One Plus,Oppo,Vivo,Honor,ZTE,TCL,Hisense,Alcatel,HTC,Nothing,Kodak,Nikon,Fujifilm,Epson,Brother,Hitachi,NEC,Sharp,Casio,Pioneer,Bosch,Honeywell,General Electric/GE,Applied Materials,Infineon,MediaTek,Realtek,Marvell,TP-Link,Netgear,Ubiquiti,VMware,Citrix,Autodesk,Accenture,Infosys,Rakuten,Naver,Kakao,Yandex,JD,Pinduoduo/Temu,Shein,NetEase,Weibo,WeChat,Grab,Shopee,Despegar,Platzi,Mistral,xAI,Perplexity,Hugging Face,DeepMind,Cerebras,Groq,Midjourney,Cursor,Replit,Deezer,SoundCloud,Shazam,Tinder,Duolingo,Coursera,Udemy,Dyson,Mozilla/Firefox,Opera,Brave,DuckDuckGo,Skype,Vimeo,Waze,Yelp,Netscape,AOL,MySpace,Commodore",
  "Un modelo, asistente o empresa de IA": "ChatGPT/Chat GPT/Chat/GPT-3/GPT-4/GPT 4o/GPT-5/o1/o3,Claude/Claude Opus/Claude Sonnet/Claude Haiku/Claude Code/Opus/Sonnet/Haiku,Gemini/Google Gemini/Google,Copilot/Microsoft Copilot/GitHub Copilot/Bing/Microsoft,Stable Diffusion/SDXL,Mistral/Le Chat/Mistral AI,Character AI/Character,Google Assistant/Asistente de Google,Apple Intelligence/Apple,Nvidia,Luma/Dream Machine,Imagen,Hailuo/MiniMax,Seedance,Wan,Hunyuan/Tencent,Doubao/ByteDance,Yi,GLM/Zhipu/ChatGLM,Baichuan,Pi/Inflection,AI21/Jamba,Reka,Groq,Cerebras,Together AI/Together,Replicate,Scale AI,Safe Superintelligence/SSI,World Labs,Figure AI/Figure,Boston Dynamics,Optimus/Tesla,Waymo,Devin/Cognition,Windsurf/Codeium,Replit,Bolt,Lovable,v0,Tabnine,Aider,Cline,AutoGPT/Auto GPT,LangChain,LlamaIndex,CrewAI,Ollama,LM Studio,Poe,Phind,Elicit,Grammarly,QuillBot,DeepL,Jasper,Copy AI,Notion AI,Canva,Leonardo/Leonardo AI,Ideogram,Recraft,Krea,Remini,FaceApp,Civitai,ComfyUI,ControlNet,Synthesia,Descript,CapCut,Otter,Suno/Suno AI,Gamma,Watson/IBM Watson/IBM,Granite,T5,StyleGAN/GAN,ResNet,AlexNet,ImageNet,MuZero,AlphaStar,AlphaCode,Gato,Gopher,Bloom,Alpaca,Vicuna,Dolly,Orca,Hermes,Qwen/Alibaba/QwQ,Ernie/Baidu,Tay,Clippy,HAL 9000/HAL,Skynet,Jarvis,Cleverbot,SimSimi,Palantir,Rabbit/Rabbit R1,Humane,Stockfish,Leela,Neuralink,Unitree,Sophia,Asimo",
  "Una palabra del vocabulario de la IA": "Red neuronal/Neural network,Inteligencia artificial/IA/AI/Inteligencia,Datos/Data/Dato/Big data,Modelo/Model/Modelo de lenguaje,Entrenamiento/Training/Entrenar/Preentrenamiento,Machine learning/ML/Aprendizaje de m\xE1quina/Aprendizaje,Deep learning/DL,LLM/Large language model/Modelo grande de lenguaje,Agente/Agent/Agentes,Alucinaci\xF3n/Hallucination,Prompt/Prompting/Prompt engineering/Ingenier\xEDa de prompts,Chatbot/Bot/Chat,Algoritmo/Algorithm,Sesgo/Bias,Generativa/GenAI/Generative AI/Generativo,Contexto/Context/Ventana de contexto,Inferencia/Inference,Atenci\xF3n/Attention/Autoatenci\xF3n,Difusi\xF3n/Diffusion,Gradiente/Descenso de gradiente/Gradient descent,Aprendizaje por refuerzo/Reinforcement learning/RL,Aprendizaje supervisado/Supervised learning/Supervisado,Aprendizaje no supervisado/No supervisado,Transferencia/Transfer learning,Zero shot,Few shot,Cadena de pensamiento/Chain of thought,Razonamiento/Reasoning,Visi\xF3n por computadora/Computer vision/Visi\xF3n artificial/Visi\xF3n,Procesamiento de lenguaje natural/PLN/NLP/Lenguaje natural/Lenguaje,Reconocimiento de voz/Voz/Speech to text,Reconocimiento facial/Reconocimiento,Multimodal,Capa/Layer/Capa oculta,Neurona/Neuron,Peso/Weight,Par\xE1metro/Parameter,Activaci\xF3n/Funci\xF3n de activaci\xF3n,Funci\xF3n de p\xE9rdida/Loss/Funci\xF3n de costo,Clasificaci\xF3n/Classification/Clasificador,Regresi\xF3n lineal/Regression,Clustering/Agrupamiento/K-means,\xC1rbol de decisi\xF3n/Decision tree,Random forest/Bosque aleatorio,SVM,PCA,Naive Bayes/Bayes,XGBoost,CNN/Red convolucional,RNN/Red recurrente,LSTM,GAN/Red generativa antag\xF3nica,Discriminador,Generador,Codificador/Encoder,Decodificador/Decoder,TensorFlow,PyTorch,Keras,GPU/Tarjeta gr\xE1fica/Chip,TPU,CPU,C\xF3mputo/Computaci\xF3n,Matriz,Base de datos vectorial/Vector database,Recuperaci\xF3n/Retrieval,Dataset/Conjunto de datos,Validaci\xF3n,Prueba/Test,Precisi\xF3n/Accuracy,Recall/Exhaustividad,Matriz de confusi\xF3n,M\xE9trica,Evaluaci\xF3n/Evals,Etiqueta/Label/Etiquetado,Caracter\xEDstica/Feature/Variable,Predicci\xF3n/Prediction,Patr\xF3n,Probabilidad,Estad\xEDstica,Ruido/Noise,Semilla/Seed,Muestreo/Sampling,Iteraci\xF3n,Tasa de aprendizaje/Learning rate,Optimizador/Optimizaci\xF3n,Regularizaci\xF3n,Subajuste/Underfitting,Datos sint\xE9ticos,Checkpoint,C\xF3digo abierto/Open source,API,Automatizaci\xF3n,Robot/Rob\xF3tica,Aut\xF3nomo/Veh\xEDculo aut\xF3nomo,Asistente/Asistente virtual,Copiloto,Deepfake,Superinteligencia,Singularidad,Conciencia,Prueba de Turing/Test de Turing/Turing,\xC9tica,Seguridad/Safety,Alineaci\xF3n/Alignment,Guardrails,Jailbreak,Inyecci\xF3n de prompts/Prompt injection,Interpretabilidad/Explicabilidad,Caja negra/Black box,Regulaci\xF3n,Privacidad,Memoria,Herramienta/Tool,Sistema experto,L\xF3gica difusa,Algoritmo gen\xE9tico,Heur\xEDstica,Miner\xEDa de datos/Data mining,Ciencia de datos/Data science,Simulaci\xF3n,Recompensa/Reward,Q learning,DPO,PPO,Leyes de escala/Scaling laws,Latencia,Espacio latente/Latente,Logits,Normalizaci\xF3n,Cach\xE9,Nube/Cloud,Centro de datos/Data center,Vibe coding,Slop,Imagen/Generaci\xF3n de im\xE1genes,Traducci\xF3n,Recomendaci\xF3n,An\xE1lisis de sentimiento,Corpus",
  "Un t\xE9rmino de finanzas personales o inversi\xF3n": "Ahorro/Savings/Ahorrar,Inversi\xF3n/Investment/Invertir,Acciones/Stocks/Stock,Inter\xE9s/Interest/Tasa de inter\xE9s,Deuda/Debt/Endeudamiento,Cr\xE9dito/Credit/Historial crediticio/Score,Banco/Bank/Banca,Bolsa/Bolsa de valores/BMV/Stock market/Wall Street/Nasdaq,Presupuesto/Budget,Dinero/Money/Efectivo/Cash,Tarjeta/Tarjeta de cr\xE9dito/Tarjeta de d\xE9bito/D\xE9bito,Pr\xE9stamo/Loan,Inflaci\xF3n/Inflation,Deflaci\xF3n,Bono/Bond,Hipoteca/Mortgage,Impuesto/Tax/ISR/IVA/SAT,Ingreso/Income,Sueldo/Salario/N\xF3mina,Aguinaldo,Gasto/Expense/Egreso/Gasto hormiga/Gastos hormiga,Fondo de inversi\xF3n/Fondo mutuo/Mutual fund,Criptomoneda/Crypto/Cripto,Bitcoin/BTC,Ethereum/ETH,Seguro/Insurance/P\xF3liza,Riesgo/Risk,Afore/Fondo de retiro/Retiro/Jubilaci\xF3n,Rendimiento/Return/Yield/Rentabilidad/ROI/Retorno,Activo/Asset,Pasivo/Liability,Ingreso pasivo/Ingresos pasivos,Liquidez/Liquidity,Portafolio/Portfolio,Utilidad/Ganancia/Profit/Beneficio,Margen,P\xE9rdida/Stop loss,Plusval\xEDa/Ganancia de capital,Fondo de emergencia/Emergency fund,Apalancamiento/Leverage,Broker/Corredor/Casa de bolsa,Bur\xF3 de cr\xE9dito/Bur\xF3,Divisa/Forex/Tipo de cambio/Moneda/D\xF3lar,Commodities/Materias primas,Oro,Petr\xF3leo,Opciones/Call/Put,Patrimonio/Riqueza,Flujo de efectivo/Cash flow/Flujo,Tasa/Rate/TIIE,Fibra/REIT,\xCDndice/S&P 500/Dow Jones/Fondo indexado,OPI/Oferta p\xFAblica inicial,Startup/Venture capital/Capital de riesgo,Capital privado/Private equity,CAT/Costo anual total/TAE,Aval/Fiador,Garant\xEDa/Colateral,Plazo/Plazo fijo/Pagar\xE9/CDT,Cuenta/Cuenta de ahorro/Cuenta corriente,Cheque/Chequera,Transferencia/SPEI,Comisi\xF3n/Fee,Cuota,Mensualidad/Meses sin intereses/MSI,Pago m\xEDnimo,Fecha de corte/Corte,Recesi\xF3n/Crisis,Econom\xEDa,PIB/GDP/Producto interno bruto,Mercado/Mercado de valores,Oferta/Demanda/Oferta y demanda,Trading/Trader/Day trading,Bull market/Alcista,Bear market/Bajista,Burbuja,Quiebra/Bancarrota,Subsidio,Arrendamiento/Leasing/Renta,Bienes ra\xEDces/Real estate/Inmueble,Herencia/Testamento,Contabilidad/Estado de cuenta,EBITDA,PER,Valor presente neto/VPN/VAN,TIR/Tasa interna de retorno,Alfa,Beta,Dollar cost averaging/DCA,Rebalanceo,An\xE1lisis t\xE9cnico,An\xE1lisis fundamental,Swap,Forward,Cup\xF3n,Udibonos/Udibono/UDI,Calificaci\xF3n/Rating,Impago/Morosidad/Default,Refinanciamiento/Refinanciar,Consolidaci\xF3n,Bola de nieve,Independencia financiera/Libertad financiera/FIRE,Educaci\xF3n financiera,Meta,Emprendimiento/Negocio,Valuaci\xF3n/Valor/Precio,DeFi,NFT,Wallet/Billetera,Fintech,Sofipo,Banco central/Banxico/Fed,Pol\xEDtica monetaria,Fraude/Esquema Ponzi/Ponzi,Tanda,Alcanc\xEDa,Deducible/Deducci\xF3n,Factura/CFDI,Renta fija,Renta variable,Blue chip,Recompra,Fusi\xF3n,Adquisici\xF3n,Monopolio",
  "Una marca o empresa multimillonaria que no sea de tecnolog\xEDa": "Coca-Cola/Coca/Coke,McDonald's/McDonald/Mc Donalds,Walmart/Sams/Bodega Aurrera,Disney/Marvel/Pixar,Zara/Bershka/Pull and Bear,Bimbo/Marinela,Louis Vuitton/LV/Dior/Sephora,Mercedes-Benz/Daimler,Volkswagen/VW,JP Morgan/Chase,L'Or\xE9al/Maybelline,H&M/HyM/H y M,Procter & Gamble/Gillette,American Express/Amex,KFC/Kentucky,Pizza Hut,Domino's/Dominos/Dominos Pizza,Subway,Little Caesars,Wendy's/Wendys,Taco Bell,Dunkin/Dunkin Donuts,Krispy Kreme,Tim Hortons,Popeyes,Papa John's/Papa Johns,Vips/Alsea,Nescaf\xE9/Nespresso,Red Bull,Monster,Gatorade,Corona/Grupo Modelo/Budweiser,Tecate,Jos\xE9 Cuervo/Cuervo,Bacard\xED,Diageo/Johnnie Walker,Jack Daniel's/Jack Daniels,Kraft/Kraft Heinz/Heinz,Mondelez/Oreo,Hershey/Hersheys,General Mills,Maseca/Gruma,Sigma/Fud/Alfa,Bachoco,Herdez,La Coste\xF1a,Jumex,Sabritas/Lays/Doritos,Barcel/Takis,Nutella/Kinder,M&M/Snickers,Lindt,Haribo,Philip Morris/Marlboro,Audi,Porsche,Lamborghini,Bugatti,Seat,Skoda,Bentley,Rolls-Royce/Rolls Royce,Mini Cooper/Mini,Fiat/Stellantis,Jeep,Dodge,Chrysler,Peugeot,Renault,Citro\xEBn,Volvo,Jaguar,Land Rover/Range Rover,Aston Martin,McLaren,Maserati,Alfa Romeo,Lexus,Mazda,Subaru,Mitsubishi,Suzuki,Kia,Chevrolet/General Motors/GM/Chevy,Harley-Davidson/Harley,Yamaha,Kawasaki,Ducati,Italika,Michelin,Goodyear,Bridgestone/Firestone,Pirelli,John Deere,Under Armour,Reebok,New Balance,Converse,Vans,Fila,Asics,Skechers,Crocs,Lululemon,The North Face/North Face,Lacoste,Levi's/Levis,Calvin Klein,Tommy Hilfiger/Tommy,Ralph Lauren/Polo,Guess,Gap,Uniqlo,Primark,Forever 21,Victoria's Secret/Victorias Secret,Prada,Versace,Armani,Dolce & Gabbana/Dolce Gabbana,Balenciaga,Yves Saint Laurent/YSL,Burberry,Fendi,Valentino,Givenchy,Michael Kors,Coach,Tiffany,Cartier,Bulgari,Pandora,Swarovski,Omega,Patek Philippe,TAG Heuer,Ray-Ban/Ray Ban,Oakley,MAC,Est\xE9e Lauder,Clinique,Revlon,Avon/Natura,Mary Kay,Nivea,Dove,Pampers,Huggies/Kimberly Clark/Kleenex,Liverpool/Suburbia,Palacio de Hierro/El Palacio de Hierro,Coppel,Elektra/Banco Azteca,Sears/Sanborns,Soriana,Chedraui,La Comer,HEB,Seven Eleven/7 Eleven,Circle K,Carrefour,Tesco,Lidl,Aldi,Mercadona,El Corte Ingl\xE9s,Falabella,Best Buy,Macy's/Macys,Office Depot,Decathlon,Miniso,Banorte,Banamex/Citibanamex/Citi,Inbursa,Scotiabank,Bank of America,Wells Fargo,Morgan Stanley,Barclays,Deutsche Bank,UBS,ING,Ita\xFA,Vanguard,Blackstone,AXA,GNP,MetLife,Mapfre,Moderna,AstraZeneca,Merck,Novartis,Sanofi,GSK,Eli Lilly/Lilly,Abbott,Medtronic,Farmacias Similares/Similares/Dr Simi,Farmacias Guadalajara,BP,Total,Repsol,Gazprom,Ecopetrol,PDVSA,CFE,Iberdrola,Endesa,Holcim,DuPont/Dow,Monsanto,Raytheon,Northrop Grumman,Embraer,Aerom\xE9xico,Volaris,Viva Aerobus/Viva,American Airlines,Delta,United Airlines/United,Southwest,Emirates,Lufthansa,Air France,KLM,Iberia,British Airways,Ryanair,LATAM,Avianca,Marriott,Hilton,Hyatt,Holiday Inn,Royal Caribbean,Estafeta,Mattel/Barbie/Hot Wheels,Hasbro,Funko,Warner/Warner Bros/HBO,Universal,Paramount,Fox,Cin\xE9polis,Cinemex,NFL,NBA,FIFA,Real Madrid,F\xF3rmula 1,Bic,Faber-Castell,Tupperware,Whirlpool,Mabe,Deloitte,PwC,KPMG,EY,McKinsey,Tata,Muji,Shiseido",
  "Una autora o un autor de cualquier \xE9poca": "Gabriel Garc\xEDa M\xE1rquez/Gabo,William Shakespeare/Sheikspir/Shekspir/Chespir,Dan Brown,John Green,George R. R. Martin/George Martin,C. S. Lewis/Lewis,Suzanne Collins,Stephenie Meyer,Rick Riordan,Colleen Hoover,Sarah J. Maas,Brandon Sanderson,Patrick Rothfuss,Neil Gaiman,Terry Pratchett,Ursula K. Le Guin/Ursula Le Guin/Le Guin,Frank Herbert,Philip K. Dick,Arthur C. Clarke,H. G. Wells,H. P. Lovecraft,Aldous Huxley,Douglas Adams,Liu Cixin/Cixin Liu,Stanislaw Lem,Carlos Ruiz Zaf\xF3n/Ruiz Zaf\xF3n,Arturo P\xE9rez-Reverte/P\xE9rez Reverte,Ken Follett,John Grisham,Danielle Steel,Nicholas Sparks,Michael Crichton,Khaled Hosseini,Stieg Larsson,Raymond Chandler,Arthur Conan Doyle/Conan Doyle,Robert Louis Stevenson,Alexandre Dumas/Alejandro Dumas,Honor\xE9 de Balzac,Gustave Flaubert,Stendhal,\xC9mile Zola,Guy de Maupassant,Charles Baudelaire,Arthur Rimbaud,Paul Verlaine,Moli\xE8re,Voltaire,Montaigne,Marqu\xE9s de Sade,Jean-Paul Sartre,Simone de Beauvoir/Beauvoir,Marguerite Duras,Marguerite Yourcenar,Michel Houellebecq,Annie Ernaux,Samuel Beckett,Bertolt Brecht,Thomas Mann,Hermann Hesse,G\xFCnter Grass,Stefan Zweig,Rainer Maria Rilke,Hermanos Grimm/Grimm,Hans Christian Andersen,Charles Perrault,Esopo,Lewis Carroll,J. M. Barrie,Roald Dahl,Astrid Lindgren,Michael Ende,Dr. Seuss,Ana Frank/Anna Frank/Anne Frank,Louisa May Alcott,Bram Stoker,Charlotte Bront\xEB,Emily Bront\xEB/Bront\xEB,George Eliot,Thomas Hardy,Joseph Conrad,Rudyard Kipling,Lord Byron,John Keats,William Blake,Walt Whitman,T. S. Eliot,Ezra Pound,Sylvia Plath,W. B. Yeats,George Bernard Shaw,Jonathan Swift,Daniel Defoe,Geoffrey Chaucer,John Milton,F. Scott Fitzgerald/Scott Fitzgerald,William Faulkner,John Steinbeck,J. D. Salinger,Truman Capote,Harper Lee,Tennessee Williams,Arthur Miller,Herman Melville,Nathaniel Hawthorne,Henry James,Jack London,Henry David Thoreau,Kurt Vonnegut,Jack Kerouac,Charles Bukowski,Philip Roth,Cormac McCarthy,Paul Auster,David Foster Wallace,Joan Didion,Susan Sontag,Maya Angelou,Alice Walker,Zadie Smith,Sally Rooney,Kazuo Ishiguro,Salman Rushdie,Alice Munro,J. M. Coetzee,Chinua Achebe,Naguib Mahfuz,Orhan Pamuk,Gibran Jalil Gibran/Khalil Gibran,Omar Jayam,Rumi,Rabindranath Tagore,Arundhati Roy,Yukio Mishima,Yasunari Kawabata,Banana Yoshimoto,Matsuo Bash\u014D,Osamu Dazai,Sun Tzu,Confucio,Lao Tse,Aleksandr Pushkin,Nikol\xE1i G\xF3gol,Vladimir Nabokov,Mija\xEDl Bulg\xE1kov,Aleksandr Solzhenitsyn,M\xE1ximo Gorki,Svetlana Alexi\xE9vich,Olga Tokarczuk,Wis\u0142awa Szymborska,Henrik Ibsen,Jon Fosse,L\xE1szl\xF3 Krasznahorkai,Italo Calvino,Luigi Pirandello,Primo Levi,Elena Ferrante,Giovanni Boccaccio,Francesco Petrarca,Alessandro Baricco,Carlo Collodi,Fernando Pessoa,Lu\xEDs de Cam\xF5es,Machado de Assis,Jorge Amado,S\xF3focles,Eur\xEDpides,Esquilo,Arist\xF3fanes,Plat\xF3n,Arist\xF3teles,Safo,Hes\xEDodo,Her\xF3doto,Ovidio,Horacio,S\xE9neca,Cicer\xF3n,San Agust\xEDn,Calder\xF3n de la Barca/Calder\xF3n,Tirso de Molina,Luis de G\xF3ngora,Garcilaso de la Vega/Garcilaso,San Juan de la Cruz,Santa Teresa/Santa Teresa de Jes\xFAs,Gustavo Adolfo B\xE9cquer,Jos\xE9 Zorrilla,Benito P\xE9rez Gald\xF3s,Leopoldo Alas Clar\xEDn,Emilia Pardo Baz\xE1n/Pardo Baz\xE1n,Miguel de Unamuno,Antonio Machado,P\xEDo Baroja,Azor\xEDn,Ram\xF3n del Valle-Incl\xE1n/Valle Incl\xE1n,Juan Ram\xF3n Jim\xE9nez,Rafael Alberti,Luis Cernuda,Miguel Hern\xE1ndez,Camilo Jos\xE9 Cela,Miguel Delibes,Carmen Laforet,Ana Mar\xEDa Matute,Rosa Montero,Almudena Grandes,Javier Mar\xEDas,Javier Cercas,Fernando Aramburu,Irene Vallejo,Rub\xE9n Dar\xEDo,Jos\xE9 Mart\xED,Alejo Carpentier,Jos\xE9 Lezama Lima/Lezama Lima,Reinaldo Arenas,Nicol\xE1s Guill\xE9n,Leonardo Padura,Junot D\xEDaz,Miguel \xC1ngel Asturias,Augusto Monterroso,Rigoberta Mench\xFA,Ernesto Cardenal,Gioconda Belli,Roque Dalton,R\xF3mulo Gallegos,Jorge Isaacs,\xC1lvaro Mutis,Fernando Vallejo,Mario Mendoza,C\xE9sar Vallejo,Ricardo Palma,Jos\xE9 Mar\xEDa Arguedas,Alfredo Bryce Echenique/Bryce Echenique,Augusto Roa Bastos/Roa Bastos,Vicente Huidobro,Nicanor Parra,Jos\xE9 Donoso,Pedro Lemebel,Alejandro Zambra,Luis Sep\xFAlveda,Juan Carlos Onetti,Horacio Quiroga,Alfonsina Storni,Jos\xE9 Hern\xE1ndez,Ernesto Sabato,Adolfo Bioy Casares/Bioy Casares,Silvina Ocampo,Roberto Arlt,Manuel Puig,Ricardo Piglia,Rodolfo Walsh,Juan Gelman,Quino,Claudia Pi\xF1eiro,C\xE9sar Aira,Jorge Bucay,Alfonso Reyes,Salvador Novo,Manuel Acu\xF1a,Amado Nervo,Ram\xF3n L\xF3pez Velarde/L\xF3pez Velarde,Efra\xEDn Huerta,Jos\xE9 Revueltas,Mariano Azuela,Mart\xEDn Luis Guzm\xE1n,Jos\xE9 Vasconcelos,Ignacio Manuel Altamirano,Jos\xE9 Joaqu\xEDn Fern\xE1ndez de Lizardi/Fern\xE1ndez de Lizardi,Elena Garro,In\xE9s Arredondo,Amparo D\xE1vila,Jorge Ibarg\xFCengoitia,Fernando del Paso/Del Paso,Sergio Pitol,Salvador Elizondo,Jos\xE9 Agust\xEDn,Carlos Monsiv\xE1is,Juan Villoro,Jorge Volpi,Enrique Serna,Xavier Velasco,Paco Ignacio Taibo,Guillermo Arriaga,Yuri Herrera,Valeria Luiselli,Cristina Rivera Garza/Rivera Garza,Brenda Navarro,Dahlia de la Cerda,Margo Glantz,Sof\xEDa Segovia,Carlos Cuauht\xE9moc S\xE1nchez/Cuauht\xE9moc S\xE1nchez,Bernal D\xEDaz del Castillo,Dale Carnegie,Napoleon Hill,Stephen Covey,Robert Kiyosaki,James Clear,Mark Manson,Yuval Noah Harari,Malcolm Gladwell,Robert Greene,Daniel Kahneman,Walter Isaacson,Viktor Frankl,Eckhart Tolle,Osho,Carl Sagan,Stephen Hawking,Karl Marx,Friedrich Nietzsche,Sigmund Freud,Stan Lee,Alan Moore,Marjane Satrapi,Akira Toriyama,Eiichiro Oda,R. L. Stine,Anne Rice,Andrzej Sapkowski,Leigh Bardugo,Cassandra Clare,Rebecca Yarros,Laura Gallego,Dolores Redondo,Mar\xEDa Due\xF1as,Santiago Posteguillo,Juan G\xF3mez-Jurado/G\xF3mez Jurado",
  "Un libro o novela cl\xE1sica": "Don Quijote/Don Quixote/Quijote,Cien a\xF1os de soledad/One hundred years of solitude/100 a\xF1os de soledad,El Principito/The Little Prince,Romeo y Julieta/Romeo and Juliet,La Odisea/The Odyssey,La Il\xEDada/The Iliad,1984/Mil novecientos ochenta y cuatro,Orgullo y prejuicio/Pride and Prejudice,La Divina Comedia/Infierno/Dante's Inferno,Crimen y castigo/Crime and Punishment,La metamorfosis/The Metamorphosis,El se\xF1or de los anillos/Lord of the Rings/La comunidad del anillo/Las dos torres/El retorno del rey,Alicia en el pa\xEDs de las maravillas/Alice in Wonderland/Alicia,Rebeli\xF3n en la granja/Animal Farm,La vuelta al mundo en 80 d\xEDas/La vuelta al mundo en ochenta d\xEDas,Guerra y paz/War and Peace/La guerra y la paz,Un mundo feliz/Brave New World,Matar a un ruise\xF1or/To Kill a Mockingbird,El gran Gatsby/The Great Gatsby/Gatsby,Mujercitas/Little Women,Cumbres borrascosas/Wuthering Heights,Veinte mil leguas de viaje submarino/20000 leguas de viaje submarino/20 mil leguas de viaje submarino,El extranjero/The Stranger,El viejo y el mar/The Old Man and the Sea,Harry Potter/La piedra filosofal/El prisionero de Azkaban,Viaje al centro de la Tierra,La isla misteriosa,De la Tierra a la Luna,Miguel Strogoff,La isla del tesoro/Treasure Island,Dr. Jekyll y Mr. Hyde/Jekyll y Hyde/El extra\xF1o caso del Dr. Jekyll y Mr. Hyde,Los tres mosqueteros/The Three Musketeers,Robinson Crusoe,Los viajes de Gulliver/Gulliver,Oliver Twist,Grandes esperanzas/Great Expectations,David Copperfield,Historia de dos ciudades,Cuento de Navidad/Canci\xF3n de Navidad/A Christmas Carol,Tom Sawyer/Las aventuras de Tom Sawyer,Huckleberry Finn/Las aventuras de Huckleberry Finn,Peter Pan,Pinocho,El mago de Oz/The Wizard of Oz,Heidi,Ana de las tejas verdes,El libro de la selva/The Jungle Book,El jard\xEDn secreto,La historia interminable/La historia sin fin,Las cr\xF3nicas de Narnia/Narnia,Charlie y la f\xE1brica de chocolate,Matilda,Coraz\xF3n/Coraz\xF3n diario de un ni\xF1o,Platero y yo,El diario de Ana Frank/Ana Frank,El guardi\xE1n entre el centeno/The Catcher in the Rye,El se\xF1or de las moscas/Lord of the Flies,La naranja mec\xE1nica/A Clockwork Orange,De ratones y hombres,Las uvas de la ira,El sonido y la furia,Mientras agonizo,Por qui\xE9n doblan las campanas,Adi\xF3s a las armas,En el camino/On the Road,A sangre fr\xEDa,Desayuno en Tiffany's,La campana de cristal,La letra escarlata,La llamada de lo salvaje,Colmillo blanco,Lo que el viento se llev\xF3/Gone with the Wind,Los pilares de la Tierra,El nombre de la rosa,El c\xF3digo Da Vinci,El perfume,El alquimista,Siddhartha,El lobo estepario,Demian,Fausto,Werther/Las desventuras del joven Werther,Muerte en Venecia,As\xED habl\xF3 Zaratustra/Zaratustra,El castillo,La peste,La ca\xEDda,La n\xE1usea,Rojo y negro,Pap\xE1 Goriot,Nan\xE1,Germinal,Nuestra Se\xF1ora de Par\xEDs/El jorobado de Notre Dame,El fantasma de la \xF3pera,Las flores del mal,C\xE1ndido,El Decamer\xF3n,Los cuentos de Canterbury,Las mil y una noches/Arabian Nights,El para\xEDso perdido,La Eneida,Edipo Rey/Edipo,Ant\xEDgona,Medea,La Rep\xFAblica,El banquete,F\xE1bulas de Esopo,El arte de la guerra/The Art of War,Tao Te Ching,Gilgamesh/Epopeya de Gilgamesh,La Biblia/Bible,El Cor\xE1n,Popol Vuh,Chilam Balam,Mahabharata,Ramayana,Beowulf,Cantar de mio Cid/Mio Cid/El Cid,Otelo,El rey Lear,Sue\xF1o de una noche de verano,La tempestad,La vida es sue\xF1o,Fuenteovejuna,Don Juan Tenorio/Don Juan,El Busc\xF3n,Novelas ejemplares,Rimas y leyendas,La Regenta,Fortunata y Jacinta,Niebla,Luces de bohemia,La casa de Bernarda Alba,Bodas de sangre,Yerma,Romancero gitano,Poeta en Nueva York,La familia de Pascual Duarte/Pascual Duarte,La colmena,Nada,Los santos inocentes,La sombra del viento,Confabulario,El laberinto de la soledad,La regi\xF3n m\xE1s transparente,La muerte de Artemio Cruz/Artemio Cruz,Los recuerdos del porvenir,Noticias del Imperio,Las muertas,Arr\xE1ncame la vida,La noche de Tlatelolco,El periquillo sarniento,Los bandidos de R\xEDo Fr\xEDo,El Zarco,Bestiario,Historias de cronopios y de famas,El t\xFAnel,Sobre h\xE9roes y tumbas,Mart\xEDn Fierro,Facundo,El beso de la mujer ara\xF1a,Don Segundo Sombra,La vor\xE1gine,Mar\xEDa,Do\xF1a B\xE1rbara,El se\xF1or presidente,Hombres de ma\xEDz,Azul,El reino de este mundo,Paradiso,Conversaci\xF3n en La Catedral,La fiesta del chivo,La casa verde,Los r\xEDos profundos,El coronel no tiene quien le escriba,La hojarasca,Del amor y otros demonios,El oto\xF1o del patriarca,Relato de un n\xE1ufrago,Veinte poemas de amor y una canci\xF3n desesperada/20 poemas de amor,Canto general,Altazor,2666,Cuentos de la selva,Las venas abiertas de Am\xE9rica Latina,Ensayo sobre la ceguera,El gatopardo,Las ciudades invisibles,El idiota,Los demonios,Memorias del subsuelo,Noches blancas,El jugador,La muerte de Iv\xE1n Ilich,Almas muertas,Doctor Zhivago,Archipi\xE9lago Gulag,El jard\xEDn de los cerezos,Casa de mu\xF1ecas,Esperando a Godot,La insoportable levedad del ser,Kokoro,Indigno de ser humano,Tokio blues/Norwegian Wood,La historia de Genji,Viaje al Oeste,Sentido y sensibilidad,Emma,Persuasi\xF3n,Las olas,Orlando,Una habitaci\xF3n propia,El amante de Lady Chatterley,El sabueso de los Baskerville/Sherlock Holmes/Estudio en escarlata,Diez negritos/Y no qued\xF3 ninguno,Asesinato en el Orient Express,Muerte en el Nilo,La guerra de los mundos/War of the Worlds,La m\xE1quina del tiempo,El hombre invisible,Dune,Fundaci\xF3n,Yo robot,2001 Odisea del espacio,Cr\xF3nicas marcianas,Soy leyenda,Solaris,Neuromante,La llamada de Cthulhu/Cthulhu,El cuervo,El gato negro,El coraz\xF3n delator,El resplandor/The Shining,It/Eso,Carrie,Hojas de hierba,Walden,El capital,El pr\xEDncipe,Utop\xEDa,El origen de las especies,Meditaciones,El segundo sexo,El hombre en busca de sentido,Los juegos del hambre/The Hunger Games,Crep\xFAsculo/Twilight,Percy Jackson,Juego de tronos/Canci\xF3n de hielo y fuego,Ben-Hur,Ivanhoe,Sandok\xE1n,Tarz\xE1n,El Zorro",
  "Una obra de Shakespeare": "Romeo y Julieta/Romeo and Juliet,Otelo/Othello,El rey Lear/King Lear,Sue\xF1o de una noche de verano/A Midsummer Night's Dream,El mercader de Venecia/Merchant of Venice,Julio C\xE9sar/Julius Caesar,La tempestad/The Tempest,Mucho ruido y pocas nueces/Much Ado About Nothing,La fierecilla domada/Taming of the Shrew/La doma de la brav\xEDa,Ricardo III/Richard III/Ricardo 3,Ricardo II/Ricardo 2,Enrique IV/Enrique 4,Enrique V/Henry V/Enrique 5,Enrique VI/Enrique 6,Enrique VIII/Enrique 8,Antonio y Cleopatra/Antony and Cleopatra,Noche de reyes/Twelfth Night,La comedia de las equivocaciones/Comedy of Errors,Como gust\xE9is/As You Like It/Como les guste,Medida por medida/Measure for Measure,Tito Andr\xF3nico/Titus Andronicus,Cuento de invierno/The Winter's Tale,A buen fin no hay mal principio/All's Well That Ends Well,El rey Juan/King John,Los dos nobles caballeros,Eduardo III,Cardenio,Sonetos/Sonnets,Venus y Adonis,La violaci\xF3n de Lucrecia",
  "Un dios, diosa o tit\xE1n de la mitolog\xEDa griega": "Dioniso/Dionisio/Dionisos/Dionysus,Cronos/Crono/Kronos,Atenea/Athena/Palas Atenea,Afrodita/Aphrodite,Artemisa/Artemis,Apolo/Apollo,Hefesto/Hefestos/Hephaestus,Eros/Cupido,T\xE1natos/Thanatos,Hipnos/Hypnos,H\xE9cate/Hekate,Rea/Rhea,Temis/Themis,Caos/Chaos,Asclepio/Esculapio,Heracles/H\xE9rcules,Tique/Tyche,Menecio,Asteria,Palas,Perses,Astreo,Aristeo,Pr\xEDapo,Himeneo,Anteros,Fobos,Deimos,Harmon\xEDa,Enio,Eris/Discordia,Moiras/Cloto/L\xE1quesis/\xC1tropos,Erinias/Furias/Alecto/Megera/Tis\xEDfone,Gracias/C\xE1rites/Aglaya/Tal\xEDa,Musas/Cal\xEDope/Cl\xEDo/Erat\xF3/Euterpe/Melp\xF3mene/Terps\xEDcore/Urania,Horas/Dice/Irene/Eunomia,Nereo,Galatea,Glauco,Trit\xF3n,Forcis,Ceto,Noto,Euro,Astrea,Hemera,Anank\xE9,Chronos,Fanes,Moros,Caronte,Lisa,Kratos/Cratos,B\xEDa,Zelo,Estigia/Styx,Maya,Calipso,Circe,Cl\xEDmene,Metis,Eur\xEDnome,Hig\xEDa/Higiea,Panacea,Cibeles,Adonis,Psique,Selene/Selena,Mnem\xF3sine/Mnemosyne",
  "Un dios o diosa que no sea de Grecia ni de Roma": "Ra/Am\xF3n-Ra/Re,Thor/Tor,Quetzalc\xF3atl/Serpiente emplumada,Al\xE1/Allah,Jehov\xE1/Yahv\xE9/Dios/Jes\xFAs/Cristo,Vishnu/Visn\xFA,Shiva/Siva,Kukulk\xE1n/Kukulc\xE1n/Gucumatz,Parvati,Rama,Sita,Agni,Surya,Varuna,Vayu,Yama,Rudra,Chandra,At\xF3n/Atum,Jepri/Khepri,Maat,Nut,Geb,Shu,Tefnut,Bes,Taweret,Jonsu/Khonsu/Khonshu,Mut,Min,Jnum/Khnum,Apofis/Apep,Ammit,Serket,Serapis,Hapi,Wadjet,Tonantzin,X\xF3lotl,Xiuhtecuhtli/Huehuet\xE9otl,Cent\xE9otl/Cinteotl,Chicomec\xF3atl,Xilonen,Cihuac\xF3atl,Metztli,Mixc\xF3atl,Camaxtli,Tlahuizcalpantecuhtli,Yacatecuhtli,Chantico,Cipactli,Macuilx\xF3chitl,Hunab Ku,Ixtab,Yum Kaax,Ek Chuah,Hunahp\xFA,Ixbalanqu\xE9,Hurak\xE1n,Cocijo,Curicaueri,Mama Quilla,Mama Cocha,Illapa,Pachac\xE1mac,Supay,Bachu\xE9,Ch\xEDa,Tup\xE1,Ngenech\xE9n,Tsukuyomi,Inari,Hachiman,Ebisu,Benzaiten,Hotei,Kannon,Ryujin,Guanyin,Emperador de Jade,Sun Wukong/Wukong,N\xFCwa/Nuwa,Pangu,Nezha,Vidar,Vali,Hodr,Idunn,Sif,Ran,Aegir,Mimir,Ymir,Skadi,Ullr,Forseti,Nornas,Fenrir,Jormungandr,Dagda,Brigid,Cernunnos,Dana/Danu,Epona,Taranis,Nuada,Balor,Cu Chulainn,Veles,Svarog,Chernobog,Morana,Astart\xE9,Enlil,Anu,Gilgamesh,Tiamat,Nergal,Ereshkigal,Shamash,Sin,Tammuz,Pazuzu,Ashur,Anat,Moloch,Dag\xF3n,Melkart,Tanit,Ahura Mazda,Ahriman,Mitra,Anahita,Og\xFAn,Osh\xFAn/Och\xFAn/Oxum,Obatal\xE1,Eleggu\xE1/Eshu,Orula,Oy\xE1,Olodumare/Olorun,Papa Legba/Legba,Bar\xF3n Samedi,Damballa,Maui,Pele,Tangaroa,Tane,Tiki,Sedna,Coyote,Wakan Tanka,Manit\xFA,Kokopelli,Y\xFAcahu,Santa Muerte",
  "Una pintora o un pintor": "Miguel \xC1ngel/Michelangelo,Leonardo da Vinci/Leonardo,Rafael/Raphael/Rafael Sanzio,Frida Kahlo/Frida/Kahlo,El Bosco/Bosch/Hieronymus Bosch,Tiziano/Titian,Renoir/Pierre-Auguste Renoir,Durero/D\xFCrer,Toulouse-Lautrec/Lautrec,Jan van Eyck/Van Eyck,Hans Holbein,Lucas Cranach,Frans Hals,Anton van Dyck/Van Dyck,Judith Leyster,Masaccio,Fra Angelico,Paolo Uccello,Piero della Francesca,Mantegna,Perugino,Ghirlandaio,Giorgione,Bellini,Correggio,Parmigianino,Bronzino,Giorgio Vasari,Arcimboldo,Veron\xE9s/Paolo Veronese,Annibale Carracci,Guido Reni,Tiepolo,Canaletto,Lavinia Fontana,Cimabue,Duccio,Nicolas Poussin,Georges de La Tour,Antoine Watteau,Fran\xE7ois Boucher,Fragonard,Chardin,Jacques-Louis David,Ingres,Eug\xE8ne Delacroix,G\xE9ricault,Camille Corot,Gustave Courbet,Jean-Fran\xE7ois Millet,Rosa Bonheur,Camille Pissarro,Alfred Sisley,Gustave Caillebotte,Georges Seurat,Paul Signac,Henri Rousseau,Odilon Redon,Gustave Moreau,Pierre Bonnard,Suzanne Valadon,Andr\xE9 Derain,Raoul Dufy,Georges Braque,Juan Gris,Fernand L\xE9ger,Robert Delaunay,Sonia Delaunay,Marcel Duchamp,Francis Picabia,Max Ernst,Man Ray,Giorgio de Chirico/De Chirico,Umberto Boccioni,Giorgio Morandi,Kazimir Mal\xE9vich,Aivazovski,Ili\xE1 Repin,Otto Dix,George Grosz,Ernst Ludwig Kirchner,Franz Marc,Emil Nolde,Oskar Kokoschka,K\xE4the Kollwitz,James Ensor,Paul Delvaux,M. C. Escher,Willem de Kooning/De Kooning,Lee Krasner,Helen Frankenthaler,Cy Twombly,Robert Rauschenberg,Jasper Johns,Roy Lichtenstein,Keith Haring,David Hockney,Gerhard Richter,Bob Ross,Norman Rockwell,Grant Wood,Andrew Wyeth,John Singer Sargent,James Whistler,Winslow Homer,Damien Hirst,Takashi Murakami,Yoshitomo Nara,Utamaro,Hiroshige,John Constable,Thomas Gainsborough,Joshua Reynolds,William Hogarth,William Blake,Dante Gabriel Rossetti,John Everett Millais,John William Waterhouse,Jos\xE9 de Ribera,Mariano Fortuny,Ram\xF3n Casas,Ignacio Zuloaga,Julio Romero de Torres,Maruja Mallo,Antoni T\xE0pies,Antonio L\xF3pez,Miquel Barcel\xF3,Saturnino Herr\xE1n,Miguel Cabrera,Jos\xE9 Guadalupe Posada,Hermenegildo Bustos,Jes\xFAs Helguera,Ra\xFAl Anguiano,Jorge Gonz\xE1lez Camarena/Gonz\xE1lez Camarena,Pedro Coronel,Rafael Coronel,Jos\xE9 Luis Cuevas,Vicente Rojo,Manuel Felgu\xE9rez,Gunther Gerzso,Nahui Olin,Olga Costa,Alfredo Ramos Mart\xEDnez,D\xE9bora Arango,Alejandro Obreg\xF3n,Armando Rever\xF3n,Carlos Cruz-Diez/Cruz Diez,Amelia Pel\xE1ez,Roberto Matta,Xul Solar,Antonio Berni,Benito Quinquela Mart\xEDn/Quinquela Mart\xEDn,Candido Portinari,Romero Britto,Fernando de Szyszlo",
  "Un instrumento musical": "Guitarra/Guitar/Guitarra el\xE9ctrica,Viol\xEDn/Violin,Bater\xEDa/Drums,Tarola/Redoblante,Flauta/Flute/Flauta dulce/Flauta transversal,Trompeta/Trumpet,Saxof\xF3n/Sax/Saxo/Saxophone,Bajo/Bass,Tambor/Drum/Tambora,Arpa/Harp,Violonchelo/Cello,Acorde\xF3n/Accordion,Tromb\xF3n/Trombone,Teclado/Keyboard/Sintetizador,Ukelele/Ukulele,Pandero/Tambourine,\xD3rgano/Organ,Xil\xF3fono/Xylophone/Metal\xF3fono,Arm\xF3nica/Harmonica,Tri\xE1ngulo/Triangle,Gaita/Bagpipes,Platillos/Cymbals/C\xEDmbalo,Clavec\xEDn/Harpsichord/Clavicordio,Corno franc\xE9s/French horn/Trompa,Corno ingl\xE9s,Voz/Voice,Bombo,Cencerro/Cowbell,Campana/Campanas/Campanas tubulares,Cascabel/Cascabeles,Sonaja/Sonajero,Silbato,Claves,Matraca,Palo de lluvia,Gong,Cuatro/Cuatro venezolano,Tres/Tres cubano,Tiple,Bandola,Bandurria,Bajo sexto,Huapanguera,Leona,Tarka,Trutruca,Kultr\xFAn,Siku/Flauta de pan,Caracol,Quijada/Quijada de burro,Cuica,Agog\xF3,Surdo,Bat\xE1,Bodhr\xE1n,Tin whistle/Flauta irlandesa,Concertina,C\xEDtara/Zither,Dulcimer,Saz,Rabel,Viola da gamba/Viola de gamba,Sarod,Sarangi,Veena,Tanpura,Dhol,Bansuri,Duduk,Ney,Darbuka/Derbake,Qanun,Santur,Pipa,Guzheng,Guqin,Dizi,Suona,Sheng,Biwa,Shakuhachi,Taiko,Gayageum,Gamel\xE1n,Angklung,Morin khuur,Kantele,Nyckelharpa,Balaf\xF3n,Mbira,Vuvuzela,Fiscorno/Flugelhorn,Eufonio,Clar\xEDn,Clarinete bajo,Contrafagot,Dulzaina,Txistu,Txalaparta,Organillo,Pianola,Melotr\xF3n,Moog,Keytar,Sampler/Caja de ritmos,Tornamesa/DJ,Ondas Martenot,Mel\xF3dica,Kazoo,Arpa de boca,Handpan/Hang,Steel drum/Steelpan,Lap steel,Dobro,Caja china,Yunque,Carill\xF3n,Cr\xF3talos/Chinchines",
  "Una civilizaci\xF3n o imperio antiguo": "Romana/Romanos/Rome,Egipcia/Egipcios/Egypt/Antiguo Egipto,Griega/Griegos/Greece,Maya/Mayas,Azteca/Aztecas/Imperio azteca/Mexicas,Inca/Incas/Imperio inca/Tahuantinsuyo,China/Chinos/Dinast\xEDa Han/Han/Dinast\xEDa Ming/Ming/Qin,Persa/Persas/Imperio persa/Aquem\xE9nida,Olmeca/Olmecas,Tolteca/Toltecas,Zapoteca/Zapotecas/Monte Alb\xE1n,Mixteca/Mixtecas,Teotihuacana/Teotihuac\xE1n,Mongol/Mongoles,Vikinga/Vikingo/N\xF3rdica/Normandos,Babilonia/Babilonios/Babylon/Caldea,Bizantino/Bizancio/Bizantina,Sumeria/Sumerios/Sumer/Uruk,Fenicia/Fenicios,Asiria/Asirios,Otomano/Otomanos,Cartago/Cartagineses/P\xFAnica,Celta/Galos/Galia,\xCDberos/Celt\xEDberos,Esparta/Espartanos,Atenas/Atenienses,Macedonia/Imperio macedonio,Minoica/Creta/Minoicos,Mic\xE9nica/Micenas/Mic\xE9nicos,Etrusca/Etruscos,Hitita/Hititas,Hebrea/Hebreos/Israel/Jud\xEDa,Acadia/Acadios/Imperio acadio,Chim\xFA/Chan Chan,Tarasca/Tarascos/Pur\xE9pechas,Totonaca/Totonacas/El Taj\xEDn,Chichimeca/Chichimecas,Tepaneca,Tlaxcalteca/Tlaxcaltecas,Otom\xED,Paquim\xE9,Tairona,Quimbaya,San Agust\xEDn,Ta\xEDna/Ta\xEDnos/Caribes,Mapuche/Mapuches,Guaran\xED,Aimara,Cahokia/Misisipiana,Anasazi/Pueblo,Iroquesa,India/Hind\xFA/Mohenjo Daro/V\xE9dica,Chola,Kush\xE1n,Mogol/Mughal,Japonesa/Jap\xF3n/Samur\xE1i,Coreana/Silla/Joseon,Champa,Jemer/Angkor,Srivijaya,Majapahit,Siam,Escita/Escitas,Huna/Hunos,Goda/Godos/Visigodos/Ostrogodos/V\xE1ndalos,Germ\xE1nica/Germanos/Francos/Sajones,Tracia/Tracios,Dacia,Frigia,Media/Medos,Urartu,Mitani,Ebla,Ugarit,Cana\xE1n/Cananeos,Filisteos,Arameos,Nabatea/Nabateos/Petra,Palmira,Sel\xE9ucida,Ptolemaica,\xC1rabe/Califato/Omeya/Abas\xED,Sely\xFAcida,Saf\xE1vida,Meroe,Etiop\xEDa/Abisinia,Ghana/Imperio de Ghana,Ben\xEDn/Yoruba/Ashanti,Congo,Zul\xFA/Zul\xFAes,Swahili,Rapa Nui/Polinesia,Aborigen,Maor\xED/Maor\xEDes,Sacro Imperio/Sacro Imperio Romano Germ\xE1nico,Imperio espa\xF1ol/Espa\xF1a,Imperio brit\xE1nico/Inglaterra,Imperio portugu\xE9s,Imperio franc\xE9s/Francia,Imperio ruso/Rusia,Austroh\xFAngaro,Atl\xE1ntida,Tartessos/Tartesos,Lusitana,Saba,Chachapoyas,Cholula/Xochicalco/Cacaxtla,Lenca,Pipil,Quich\xE9",
  "Una persona que haya gobernado un pa\xEDs": "Andr\xE9s Manuel L\xF3pez Obrador/Obrador/Andr\xE9s Manuel,Claudia Sheinbaum/Claudia,Fidel Castro/Fidel/Castro,Porfirio D\xEDaz/Porfirio,Isabel II/Elizabeth II/Queen Elizabeth/Reina Isabel II,Carlos III/King Charles/Rey Carlos,John F. Kennedy/JFK,L\xE1zaro C\xE1rdenas/C\xE1rdenas,Vicente Fox/Fox,Enrique Pe\xF1a Nieto/EPN,Ernesto Zedillo,Miguel de la Madrid/De la Madrid,Jos\xE9 L\xF3pez Portillo/L\xF3pez Portillo,Luis Echeverr\xEDa,Gustavo D\xEDaz Ordaz/D\xEDaz Ordaz,Adolfo L\xF3pez Mateos/L\xF3pez Mateos,Adolfo Ruiz Cortines/Ruiz Cortines,Miguel Alem\xE1n,Manuel \xC1vila Camacho/\xC1vila Camacho,Pascual Ortiz Rubio/Ortiz Rubio,Abelardo Rodr\xEDguez,Emilio Portes Gil/Portes Gil,Plutarco El\xEDas Calles,\xC1lvaro Obreg\xF3n,Adolfo de la Huerta,Venustiano Carranza,Victoriano Huerta,Pedro Lascur\xE1in,Sebasti\xE1n Lerdo de Tejada/Lerdo de Tejada,Ignacio Comonfort,Miguel Miram\xF3n,Guadalupe Victoria,Vicente Guerrero,Anastasio Bustamante,Valent\xEDn G\xF3mez Far\xEDas/G\xF3mez Far\xEDas,Nicol\xE1s Bravo,Cuauht\xE9moc,Cuitl\xE1huac,Nezahualc\xF3yotl,Pakal,Atahualpa,Hu\xE1scar,Pachac\xFAtec,Jimmy Carter,Gerald Ford,Lyndon B. Johnson/Lyndon Johnson,Dwight Eisenhower,Harry Truman,Franklin D. Roosevelt/Franklin Roosevelt/FDR,Theodore Roosevelt,Herbert Hoover,Calvin Coolidge,Woodrow Wilson,William McKinley,Ulysses S. Grant,Andrew Jackson,James Monroe,James Madison,Thomas Jefferson,John Adams,Justin Trudeau,Mark Carney,Keir Starmer,Rishi Sunak,Liz Truss,Boris Johnson,Theresa May,David Cameron,Gordon Brown,Tony Blair,John Major,Neville Chamberlain,Isabel I/Elizabeth I,Jorge VI,Eduardo VIII,Jorge III,Carlos I,Oliver Cromwell,Ricardo Coraz\xF3n de Le\xF3n/Ricardo I,Ricardo III,Mar\xEDa Estuardo,Mar\xEDa Antonieta,Pedro S\xE1nchez,Mariano Rajoy,Jos\xE9 Luis Rodr\xEDguez Zapatero,Jos\xE9 Mar\xEDa Aznar,Felipe Gonz\xE1lez,Adolfo Su\xE1rez,Felipe VI/Rey Felipe,Juan Carlos I/Juan Carlos/Rey Juan Carlos,Isabel la Cat\xF3lica/Isabel de Castilla/Reyes Cat\xF3licos,Fernando el Cat\xF3lico,Felipe II,Fernando VII,Carlos IV,Alfonso X el Sabio/Alfonso X,Manuel Aza\xF1a,Fran\xE7ois Hollande,Nicolas Sarkozy,Jacques Chirac,Fran\xE7ois Mitterrand,Napole\xF3n III,Luis XVI/Louis XVI,Luis XV,Luis XIII,Robespierre,Olaf Scholz,Friedrich Merz,Gerhard Schr\xF6der,Helmut Kohl,Willy Brandt,Konrad Adenauer,Otto von Bismarck/Bismarck,Guillermo II/Kaiser Guillermo,Paul von Hindenburg/Hindenburg,Federico el Grande,Giorgia Meloni,Silvio Berlusconi,Matteo Renzi,Mario Draghi,Oliveira Salazar/Salazar,Alexis Tsipras,Recep Tayyip Erdo\u011Fan/Erdogan,Atat\xFCrk/Mustafa Kemal Ataturk,Solim\xE1n el Magn\xEDfico/Solim\xE1n,Volod\xEDmir Zelenski/Zelensky/Zelenskyy,Aleksandr Lukashenko,Viktor Orb\xE1n,Lech Walesa,V\xE1clav Havel,Nicolae Ceau\u0219escu/Ceausescu,Josip Broz Tito/Tito,Slobodan Milo\u0161evi\u0107/Milosevic,Bor\xEDs Yeltsin,Dmitri Medv\xE9dev,Leonid Br\xE9zhnev,Nikita Jrushchov/Jruschov/Kruschev,Nicol\xE1s II/Zar Nicol\xE1s,Pedro el Grande,Iv\xE1n el Terrible,Xi Jinping,Deng Xiaoping,Mao Zedong/Mao Tse Tung,Chiang Kai-shek,Puyi,Qin Shi Huang,Kublai Kan/Kublai Khan,Kim Jong-un/Kim Jong Un/Kim,Kim Jong-il/Kim Jong Il,Kim Il-sung,Shinzo Abe,Fumio Kishida,Sanae Takaichi,Hirohito,Meiji,Naruhito,Tokugawa Ieyasu/Tokugawa,Narendra Modi,Jawaharlal Nehru,Ashoka,Akbar,Imran Khan,Benazir Bhutto,Aung San Suu Kyi,Ferdinand Marcos,Coraz\xF3n Aquino,Rodrigo Duterte,Sukarno,Suharto,Lee Kuan Yew,Pol Pot,Ho Chi Minh,Jacinda Ardern,Anthony Albanese,Benjamin Netanyahu,Golda Meir,Isaac Rabin,Ben-Guri\xF3n/David Ben Gurion,Shimon Peres,Ariel Sharon,Yasir Arafat,Bashar al-\xC1sad/Al Assad/Assad,Jomeini/Ayatol\xE1 Jomeini/Khomeini,Jamenei/Khamenei,Ahmadineyad/Ahmadinejad,Mohamed bin Salm\xE1n/Mohammed bin Salman,Hosni Mubarak,Gamal Abdel Nasser,Anwar el-Sadat,Keops,Akenat\xF3n,Nefertiti,Hatshepsut,Ptolomeo,Haile Selassie,Robert Mugabe,Idi Amin,Cyril Ramaphosa,F. W. de Klerk/De Klerk,Kwame Nkrumah,Patrice Lumumba,Mobutu,Thomas Sankara,Paul Kagame,Mansa Musa,George Weah,Cristina Fern\xE1ndez de Kirchner/Cristina Kirchner/Cristina Fern\xE1ndez,N\xE9stor Kirchner,Mauricio Macri,Alberto Fern\xE1ndez,Carlos Menem,Ra\xFAl Alfons\xEDn,Fernando de la R\xFAa/De la R\xFAa,Isabel Per\xF3n,Jorge Rafael Videla,Leopoldo Galtieri,Hip\xF3lito Yrigoyen,Domingo Faustino Sarmiento,Bartolom\xE9 Mitre,Bernardino Rivadavia,Juan Manuel de Rosas,Jos\xE9 de San Mart\xEDn/San Mart\xEDn,Jair Bolsonaro,Dilma Rousseff/Dilma,Michel Temer,Fernando Henrique Cardoso,Get\xFAlio Vargas,Pedro II,Gabriel Boric,Sebasti\xE1n Pi\xF1era,Jos\xE9 Antonio Kast,Ricardo Lagos,Patricio Aylwin,Eduardo Frei,Bernardo O'Higgins,Jos\xE9 Mujica/Pepe Mujica,Tabar\xE9 V\xE1zquez,Luis Lacalle Pou/Lacalle Pou,Yamand\xFA Orsi,Fernando Lugo,Alfredo Stroessner,Santiago Pe\xF1a,Luis Arce,Jeanine \xC1\xF1ez,Rodrigo Paz,Antonio Jos\xE9 de Sucre,Alberto Fujimori,Alejandro Toledo,Alan Garc\xEDa,Ollanta Humala,Pedro Pablo Kuczynski,Mart\xEDn Vizcarra,Pedro Castillo,Dina Boluarte,Rafael Correa,Len\xEDn Moreno,Guillermo Lasso,Daniel Noboa,Eloy Alfaro,Gustavo Petro,Iv\xE1n Duque,Juan Manuel Santos,\xC1lvaro Uribe,Andr\xE9s Pastrana,C\xE9sar Gaviria,Ernesto Samper,Santander/Francisco de Paula Santander,Carlos Andr\xE9s P\xE9rez,Marcos P\xE9rez Jim\xE9nez/P\xE9rez Jim\xE9nez,Juan Vicente G\xF3mez,Jos\xE9 Antonio P\xE1ez,Miguel D\xEDaz-Canel/D\xEDaz Canel,Ra\xFAl Castro,Fulgencio Batista,Rafael Le\xF3nidas Trujillo,Leonel Fern\xE1ndez,Luis Abinader,Joaqu\xEDn Balaguer,Juan Bosch,Fran\xE7ois Duvalier,Jean-Bertrand Aristide,Daniel Ortega,Anastasio Somoza,Violeta Chamorro,Mauricio Funes,Xiomara Castro,Juan Orlando Hern\xE1ndez,Manuel Zelaya,Francisco Moraz\xE1n,Bernardo Ar\xE9valo,Alejandro Giammattei,Jimmy Morales,Jacobo \xC1rbenz,Efra\xEDn R\xEDos Montt/R\xEDos Montt,Rodrigo Chaves,Laura Chinchilla,\xD3scar Arias,Jos\xE9 Figueres,Jos\xE9 Ra\xFAl Mulino,Ricardo Martinelli,Manuel Noriega,Omar Torrijos,Tiberio,Cal\xEDgula,Claudio,Vespasiano,Trajano,Adriano,Marco Aurelio,C\xF3modo,Caracalla,Diocleciano,Constantino,Justiniano,Marco Antonio,Pericles,Le\xF3nidas,Filipo II,Alejandro Magno/Alexander the Great/Alejandro,Ciro el Grande/Ciro,Dar\xEDo,Jerjes,Hammurabi,Nabucodonosor,Atila,Tamerl\xE1n,Saladino,Rey David/David,Rey Salom\xF3n/Salom\xF3n,Herodes,Leopoldo II,Mar\xEDa Teresa de Austria,Francisco Jos\xE9,Papa Francisco/Francisco,Juan Pablo II,Benedicto XVI,Le\xF3n XIV",
  "Una fil\xF3sofa o un fil\xF3sofo": "Plat\xF3n/Plato,Nietzsche/Niche/Nietsche/Nitche,Arist\xF3teles/Aristotle,Confucio/Confucius,Simone de Beauvoir/Beauvoir,Friedrich Engels,Vladimir Lenin,Antonio Gramsci,Rosa Luxemburgo,Theodor Adorno,Max Horkheimer,Walter Benjamin,Herbert Marcuse,Erich Fromm,Georg Luk\xE1cs,Louis Althusser,Hans-Georg Gadamer,Paul Ricoeur,Emmanuel L\xE9vinas,Maurice Merleau-Ponty/Merleau Ponty,Henri Bergson,Gaston Bachelard,Roland Barthes,Jacques Lacan,F\xE9lix Guattari,Jean Baudrillard,Jean-Fran\xE7ois Lyotard,Guy Debord,Jacques Ranci\xE8re,Alain Badiou,Bruno Latour,Pierre Bourdieu,Julia Kristeva,Giorgio Agamben,Antonio Negri,Umberto Eco,Giambattista Vico,Giordano Bruno,Blaise Pascal,Montaigne,Denis Diderot,Auguste Comte,Alexis de Tocqueville,Proudhon,Mija\xEDl Bakunin,Kropotkin,Emma Goldman,Max Stirner,Ludwig Feuerbach,Fichte,Schelling,Friedrich Schiller,Goethe,Wilhelm Dilthey,Max Weber,Max Scheler,Karl Jaspers,Edith Stein,Gottlob Frege,Rudolf Carnap,G. E. Moore,Elizabeth Anscombe,Iris Murdoch,Willard Quine,Saul Kripke,Hilary Putnam,Richard Rorty,John Searle,Daniel Dennett,David Chalmers,Thomas Nagel,Derek Parfit,Robert Nozick,Michael Sandel,Alasdair MacIntyre,Charles Taylor,Nick Bostrom,Cornel West,Angela Davis,bell hooks,Nancy Fraser,Donna Haraway,Silvia Federici,Paul B. Preciado,Gayatri Spivak,Frantz Fanon,Edward Said,Thomas Kuhn,Imre Lakatos,Paul Feyerabend,Mario Bunge,Charles Peirce,William James,John Dewey,Ralph Waldo Emerson,Henry David Thoreau,Ayn Rand,Alan Watts,Jeremy Bentham,George Berkeley,Edmund Burke,Thomas Paine,Herbert Spencer,Friedrich Hayek,Isaiah Berlin,Carl Schmitt,Oswald Spengler,Hans Jonas,Peter Sloterdijk,Zygmunt Bauman,Emil Cioran,Miguel de Unamuno,Xavier Zubiri,Fernando Savater,Gustavo Bueno,Amelia Valc\xE1rcel,Antonio Escohotado,Francisco Su\xE1rez,Luis Vives,Baltasar Graci\xE1n,Ramon Llull,Bartolom\xE9 de las Casas,Sor Juana,Antonio Caso,Luis Villoro,Bol\xEDvar Echeverr\xEDa,Adolfo S\xE1nchez V\xE1zquez/S\xE1nchez V\xE1zquez,Mauricio Beuchot,Graciela Hierro,Jos\xE9 Carlos Mari\xE1tegui,Jos\xE9 Ingenieros,Dar\xEDo Sztajnszrajber,Paulo Freire,Rita Segato,Anax\xEDmenes,Leucipo,Jen\xF3fanes,Gorgias,Ant\xEDstenes,Aristipo,Hiparquia,Teofrasto,Pirr\xF3n,Zen\xF3n de Citio,Crisipo,Lucrecio,Plutarco,Fil\xF3n de Alejandr\xEDa/Fil\xF3n,Porfirio,Proclo,Diotima,Jenofonte,San Anselmo,Pedro Abelardo,Hildegarda de Bingen/Hildegarda,Alberto Magno,San Buenaventura,Roger Bacon,Maestro Eckhart,Christine de Pizan,Al-Farabi,Algazel,Ibn Jald\xFAn,Buda/Siddhartha Gautama,Krishnamurti,Gandhi/Mahatma Gandhi,Osho,Lao Tse/Laozi,Zhuangzi/Chuang Tzu,Mozi,Xunzi,Alain de Botton,Roger Scruton,Jordan Peterson,Sam Harris",
  "Un idioma o lengua del mundo": "Espa\xF1ol/Castellano,Chino/Chinese/Chino mandar\xEDn,Lengua de se\xF1as/LSM/Lenguaje de se\xF1as/Lengua de signos/Sign language,Quich\xE9,Kaqchikel,Mam,Tojolabal,Zoque,Chontal,Huave,Chinanteco,Tlapaneco,Amuzgo,Triqui,Cuicateco,Chatino,Popoluca,Tepehu\xE1n,Cora,Pame,Kikap\xFA,Pima,Kumiai,Mayo,Huasteco,Wayuunaiki/Way\xFAu,Ember\xE1,Shuar,Ash\xE1ninka,Shipibo,Gar\xEDfuna,Miskito,Papiamento,Criollo haitiano/Creole,Patois,Rapanui,Toba/Qom,Wich\xED,Tup\xED,Yanomami,Cherokee,Lakota,Apache,Hopi,Cree,Inuktitut/Inuit,Yidis/Yiddish,Ladino,Aragon\xE9s,Asturiano/Bable,Valenciano,Siciliano,Napolitano,Flamenco,Fris\xF3n,Man\xE9s,C\xF3rnico,Ga\xE9lico/Gaelic,Sami/Lap\xF3n,Roman\xED/Cal\xF3,Azer\xED,Past\xFAn/Pashto,Javan\xE9s,Balin\xE9s,Bisaya/Cebuano,Hmong,Ainu,Samoano,Tahitiano,Chamorro,W\xF3lof,Fula,Bambara,Twi,Ewe,Lingala,Tswana,Shona,Tigri\xF1a,Oromo,Bereber/Amazigh,Copto,Sumerio,Acadio,Fenicio,G\xF3tico,N\xF3rdico antiguo,Pali,Interlingua,Klingon,\xC9lfico/Quenya/Sindarin,Dothraki,Alto valyrio,Na'vi,Morse,Braille,Toki pona,Silbo gomero",
  "Un platillo o antojito mexicano": "Tacos/Tacos al pastor/Pastor/Al pastor/Tacos dorados/Tacos de canasta/Suadero,Tamales/Guajolota,Mole/Mole poblano/Mole negro/Mole verde,Mole de olla,Pipi\xE1n,Pozole/Posole/Pozole rojo/Pozole verde,Enchiladas/Enchilada/Enchiladas suizas,Queso fundido/Choriqueso,Sincronizadas/Sincronizada/Gringas/Gringa,Sopes/Sope/Picaditas,Burritos/Burrito/Chimichanga,Birria/Quesabirria,Barbacoa/Consom\xE9,Menudo/Pancita/Mondongo,Alambre,Costra,Esquites/Dorilocos/Tostilocos,Molletes/Mollete,Huevos rancheros/Huevos divorciados/Huevos motule\xF1os/Huevos a la mexicana/Huevos con chorizo,Carne asada/Parrillada,Tampique\xF1a/Carne a la tampique\xF1a,Sopa de fideo/Fideo/Fideo seco,Arroz/Arroz rojo,Arroz con leche,Frijoles/Frijoles refritos/Frijoles puercos,Frijol con puerco,Nachos/Totopos,Fajitas,Chile con carne/Chili,Rajas/Rajas con crema,Nopales/Ensalada de nopales,Milanesa,Alb\xF3ndigas,Picadillo,Bistec/Bistec a la mexicana,Chicharr\xF3n en salsa/Chicharr\xF3n en salsa verde,Poc chuc,Relleno negro,Kibis,Marquesitas,Tripa/Tacos de tripa,Cabeza,Lengua,Buche,Cortadillo,Asado de puerco/Asado de boda,Caldo de pollo/Caldo,Caldo de camar\xF3n/Caldo de mariscos,Vuelve a la vida,Camarones/Camarones a la diabla,C\xF3ctel de camar\xF3n/C\xF3ctel,Pescado zarandeado,Pescado a la talla,Tacos de pescado,Taco gobernador,Empanadas/Empanada,Volovanes,Pastel azteca,Bud\xEDn azteca,Tortitas de papa,Huauzontles,Tortilla/Tortillas,Salsa/Pico de gallo/Salsa macha,Atole/Champurrado/Pinole,Churros,Bu\xF1uelos,Pan de muerto,Rosca de reyes,Conchas/Pan dulce,Flan,Jericalla,Capirotada,Cajeta,Tres leches/Pastel de tres leches,Alegr\xEDas,Palanqueta,Cocada,Calabaza en tacha,Crema de elote,Flor de calabaza/Sopa de flor de calabaza,Lentejas/Sopa de lentejas,Costillas en salsa verde,Chuletas,Chorizo/Chorizo con papa/Longaniza,Gusanos de maguey/Chinicuiles,Jumiles,Hormigas chicatanas/Chicatanas,Verdolagas/Quelites,Bacalao/Bacalao a la vizca\xEDna,Calabacitas,Hot dog/Dogos/Hot dogs,Coyotas,Caldo de queso,Percher\xF3n,Chivichanga,Codzitos,Mucbipollo/Pib,Cocido/Puchero,Moronga,Pacholas,Doblada,Chanclas,Itacate,Huachinango/Huachinango a la veracruzana,Jaibas rellenas,Caldillo durangue\xF1o,Tatemado,Guacamayas,Tejate,Pozol,Tepache,Ate con queso/Ate,Chongos zamoranos,Morisqueta",
  "Una especia o hierba para cocinar": "Sal/Salt,Pimienta/Pepper/Pimienta negra/Pimienta blanca,Canela/Cinnamon,Cilantro/Coriander,Perejil/Parsley,Comino/Cumin,Ajo/Garlic/Ajo en polvo,Cebolla en polvo/Cebolla,Laurel/Hoja de laurel,Albahaca/Basil,Tomillo/Thyme,Clavo/Clavo de olor,Romero/Rosemary,Azafr\xE1n/Saffron,Jengibre/Ginger,C\xFArcuma/Turmeric,Piment\xF3n/Paprika,Menta/Mint/Yerbabuena/Hierba buena,Nuez moscada/Nutmeg,Eneldo/Dill,Hoja santa/Hierba santa/Acuyo,Mostaza/Mustard,Estrag\xF3n/Tarragon,Salvia/Sage,Achiote/Annatto,Ajonjol\xED/Sesame,Chile/Chili/Aj\xED/Chile de \xE1rbol/Chile piqu\xEDn/Piqu\xEDn/Chipotle/Guajillo/Pasilla/Habanero/Taj\xEDn,Hinojo/Fennel,Ceboll\xEDn/Ciboulette/Chives/Cebollino,Garam masala/Masala,Cayena/Pimienta de cayena,Pimienta gorda/Allspice/Pimienta de Jamaica,Hierba lim\xF3n/Lemongrass/T\xE9 lim\xF3n/Citronela,Alcaravea/Caraway,Epazote/Paico,P\xE1palo/P\xE1paloquelite,Chepil/Chipil\xEDn,Hoja de aguacate,Jamaica/Hibisco,Toronjil/Melisa,Manzanilla,Ruda,Hierbaluisa/Cedr\xF3n,Ajenjo/Estafiate,Apio/Sal de apio,R\xE1bano picante,Cacao,Az\xFAcar/Piloncillo,Glutamato/Glutamato monos\xF3dico/Ajinomoto,Cubito/Consom\xE9 en polvo/Knorr,Hierbas finas/Finas hierbas/Hierbas provenzales/Hierbas italianas,Cinco especias/Cinco especias chinas,Ras el hanout,Adobo/Recado rojo,Sazonador,Chimichurri,Furikake,Togarashi,Shiso,Lima kaffir,Pandan,Granos del para\xEDso,Pimienta rosa,Pimienta larga,Haba tonka,Ajowan,Linaza,Ch\xEDa,Diente de le\xF3n,Lavanda/Lavender,Hisopo,Huacatay,Echalote,Berro,Poleo/Pennyroyal",
  "Un deporte ol\xEDmpico de verano": "F\xFAtbol/Futbol/Soccer/Football,Nataci\xF3n/Swimming,Atletismo/Athletics/Marat\xF3n/100 metros/Carrera/Correr/Relevos/Salto de altura/Salto de longitud/Salto con garrocha/Garrocha/Salto triple/Lanzamiento de bala/Lanzamiento de disco/Lanzamiento de jabalina/Jabalina/Lanzamiento de martillo/Decatl\xF3n/Heptatl\xF3n/Vallas,Baloncesto/Basketball/Basquet/Basket/Baloncesto 3x3,Gimnasia/Gymnastics/Barras asim\xE9tricas/Anillas,Voleibol/Volleyball/V\xF3ley/Volibol,Voleibol de playa/Beach volleyball,Tenis/Tennis,Boxeo/Boxing/Box,Clavados/Diving,Ciclismo/Cycling/Ciclismo de monta\xF1a/Ciclismo de pista,Taekwondo/Tae kwon do,Esgrima/Fencing/Florete/Sable,B\xE9isbol/Baseball,Tiro con arco/Archery,Halterofilia/Weightlifting/Pesas,Lucha/Wrestling/Lucha libre/Lucha ol\xEDmpica,Remo/Rowing,Surf/Surfing,Skateboarding/Skateboard,Tenis de mesa/Table tennis,Equitaci\xF3n/Hipismo/Ecuestre/Doma/Salto ecuestre,Escalada/Climbing/Escalada deportiva,Rugby/Rugby 7,Tiro/Shooting,Vela/Sailing/Windsurf/Kitesurf,Canotaje/Canoa/Kayak/Kayak slalom,Nataci\xF3n art\xEDstica/Nado art\xEDstico/Nataci\xF3n sincronizada,Breaking/Breakdance,Marcha/Caminata/Marcha atl\xE9tica,Trampol\xEDn/Cama el\xE1stica,Aguas abiertas,Polo,Jalar la cuerda/Tira y afloja/Tug of war,Pelota vasca,Croquet,Judo/Yudo,Flag football/Tocho/Tocho bandera",
  "Un pa\xEDs que haya jugado un Mundial de futbol masculino": "Estados Unidos/EUA/EEUU/USA,Inglaterra/England,Holanda/Holland,Corea del Sur/Corea/Korea,Escocia/Scotland,Gales/Wales,Rep\xFAblica Checa/Chequia/Czech Republic,Uni\xF3n Sovi\xE9tica/URSS/USSR,Costa de Marfil/Ivory Coast,Emiratos \xC1rabes Unidos/EAU/UAE/Emiratos,Irlanda del Norte/Northern Ireland,Alemania Oriental/RDA,Trinidad y Tobago/Trinidad,Zaire/RD Congo,Arabia Saudita/Arabia Saud\xED/Arabia,Serbia/Serbia y Montenegro,Bosnia/Bosnia y Herzegovina,Nueva Zelanda/New Zealand",
  "Un juego de mesa o de cartas": "Ajedrez/Chess,P\xF3ker/Texas Hold'em/Texas,Damas/Checkers,Batalla naval/Battleship,Solitario/Solitaire,Blackjack/21,Conecta 4/Connect 4/Conecta cuatro,Gato/Tic tac toe/Ta te ti,Adivina qui\xE9n/Guess Who,Loter\xEDa/Bingo,Calabozos y Dragones/DnD/Rol/Juego de rol,Magic/MTG,Pok\xE9mon/Cartas Pok\xE9mon,Yu-Gi-Oh/Yugioh,Hearthstone,Phase 10,Skip-Bo,Cards Against Humanity/Cartas contra la humanidad,Guerra,Burro/Burro castigado,Viuda/Viuda negra,Corazones/Hearts,Espadas,Cribbage,Gin Rummy/Gin,Continental,Carioca,Chinch\xF3n,Cuarenta,Whist,Tarot,Siete y media,Culo/Presidente,Mentiroso/Desconf\xEDo,Memoria/Memorama,Hipop\xF3tamos glotones/Hungry Hungry Hippos,Ratonera,Candy Land,Sorry,Ludo/Parcheesi,Boggle,Apalabrados,Basta/Tutti Frutti/Scattergories,Ahorcado/Hangman,Timbiriche,Tab\xFA,Charadas/Caras y gestos/M\xEDmica,Qui\xE9n quiere ser millonario,100 mexicanos dijeron,La herencia de la t\xEDa Agata/T\xEDa Agata,El juego de la vida/Game of Life,Turista mundial,Scotland Yard,Mysterium/Misterium,Unlock,Exit,Arkham Horror,Eldritch Horror,Zombicide,Axis & Allies,Diplomacy,Twilight Struggle,Warhammer/Warhammer 40K,HeroQuest,Root,Scythe,Small World,Puerto Rico,Brass,Everdell,Ark Nova,Cascadia,Patchwork,Jaipur,Dominion,Love Letter,Munchkin,Bang,Saboteur,Sushi Go,Unstable Unicorns,Taco gato cabra queso pizza,Halli Galli,King of Tokyo,Hanabi,The Mind,Just One,Spyfall,The Resistance/Avalon,Secret Hitler,Perudo/Dudo/Cachito,Yahtzee/Generala,Dados/Craps,Cubilete,Gomoku,Xiangqi/Ajedrez chino,Hnefatafl,Molino,Abalone,Blokus,Qwirkle,Quoridor,Santorini,Tangram,Rompecabezas/Puzzle,Sudoku,Laberinto,Zorro y gallinas,Canicas/Matatena,Futbolito/Futbol\xEDn,Billar,Crokinole,Carrom,7 Wonders/Siete maravillas,Citadels/Ciudadelas,Bohnanza,Skyjo,Escape Room,Verdad o reto,Yo nunca nunca",
  'Una profesi\xF3n u oficio que termine en "ista"': "Masajista,Socorrista,Rescatista",
  "Algo que encuentras en una cocina": "Estufa/Stove/Parrilla/Hornilla/Quemador/Vitrocer\xE1mica,Refrigerador/Fridge/Frigor\xEDfico/Heladera,Congelador/Freezer/Hielo/Hielera,Cuchillo/Knife,Plato/Plate/Taz\xF3n/Bowl/Vajilla/Trastes,Cuchara/Spoon/Cubiertos/Cuchara de palo/Cucharita,Olla/Pot/Cazuela,Horno/Oven,Tenedor/Fork,Vaso/Glass/Copa,Microondas/Microwave/Micro/Horno de microondas,Licuadora/Blender/Procesador de alimentos/Procesador,Mesa/Table/Barra/Encimera/Isla,Fregadero/Sink/Grifo/Llave,Taza/Cup/Mug/Taza medidora,Comida/Food/Despensa/Ingredientes,Agua/Water/Garraf\xF3n,Tostador/Toaster,Sandwichera/Wafflera,Cafetera/Caf\xE9/Coffee,Tabla de picar/Cutting board,Batidora/Mixer,Trapo/Toalla/Toallas,Jab\xF3n/Soap/Detergente,Silla/Chair/Banco,Esponja/Sponge/Fibra/Estropajo,Alacena/Gabinete/Estante/Caj\xF3n/Repisa/Mueble,Az\xFAcar/Sugar/Azucarera,Pimienta/Pimentero,Servilleta/Servilletero/Toallas de papel/Papel absorbente,Colador/Strainer/Cedazo,Esp\xE1tula/Spatula/Pala,Rallador/Rayador,Cerillos/Encendedor/F\xF3sforos,Gas/Tanque de gas,Aceite/Oil/Aceite de oliva/Manteca/Mantequilla/Butter,Vinagre,Exprimidor/Extractor de jugos,Metate,Pelador/Pelapapas,Mandil/Apron,B\xE1scula/Balanza,Olla expr\xE9s/Olla express,Molde/Charola/Refractario/Bandeja,Tetera/T\xE9/Hervidor,Guantes/Agarradera/Manopla,Pinzas/Tijeras,Termo/Botella/Lonchera,Bote de basura/Basura/Bolsas/Bolsa,Freidora/Air fryer,Papel aluminio/Aluminio/Papel encerado/Papel film,Tupper/Tupperware/T\xF3per/Recipiente/Contenedor/Frasco,Escurridor/Escurreplatos,Palillos/Popotes/Popote,Mantel/Portavasos/Individuales,Escoba/Trapeador/Recogedor/Cubeta,Ventana/Puerta/Piso/Pared/Azulejo/L\xE1mpara/Foco/Cortina,Extintor,Televisi\xF3n/Radio,Recetario/Receta/Libro de recetas,Planta/Florero,Fruta/Frutas/Frutero/Manzana/Lim\xF3n/Aguacate,Verdura/Verduras/Cebolla/Ajo/Jitomate/Tomate/Papa/Zanahoria/Chile/Lechuga/Cilantro,Pan/Bread/Tortilla/Tortillas/Galletas/Panera,Tortilladora/Prensa para tortillas,Carne/Pollo/Pescado/Jam\xF3n/Salchicha,Leche/Milk/Queso/Crema/Yogurt,Huevo/Huevos/Egg,Arroz/Frijol/Frijoles/Pasta/Harina/Cereal/Avena,Especias/Condimentos/Canela/Or\xE9gano,Salsa/Catsup/Mayonesa/Mostaza/Miel,Lata/At\xFAn,Refresco/Jugo/Cerveza/Vino,Arrocera/Olla arrocera,Asador,Thermomix/Robot de cocina,Molino/Moledora,Mazo/Aplanador,Afilador,Soplete,Cucaracha/Hormiga/Mosca,Chef/Cocinero/Mam\xE1/Persona,Jarro,Ensaladera/Salsera,Coctelera,Cortador de pizza,Cortador de galletas,Brocha,Manga pastelera,Cocina integral"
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
Estufa,Refrigerador/Nevera/Refri,Cuchillo,Plato,Cuchara,Sart\xE9n,Olla,Horno,Tenedor,Vaso,Microondas,Licuadora,Mesa,Fregadero/Lavabo/Tarja,Taza,Comida,Agua,Tostador/Tostadora,Cafetera,Tabla de picar/Tabla,Batidora,Trapo,Jab\xF3n,Silla,Esponja,Alacena,Sal,Servilleta/Servilletas,Colador,Esp\xE1tula,Cuchar\xF3n,Rallador,Abrelatas,Gas,Aceite,Exprimidor,Comal,Molcajete,Pelador,Sacacorchos,Campana/Campana extractora,Lavavajillas/Lavaplatos,Rodillo,Mandil/Delantal,Embudo,Tortillero,Especiero,Cacerola,Salero,Jarra,Termo,Bote de basura/Basurero,Freidora/Freidora de aire,Papel aluminio,B\xE1scula,Olla expr\xE9s/Olla de presi\xF3n,Destapador,Molde,Mortero,Tetera,Guantes/Guante,Budinera,Machacador,Batidor/Batidor de globo,Wok,Mandolina,Pinzas,Im\xE1n,Vaporera,Molinillo,Cazo,Prensa francesa,Chaira,Escurridor,Reloj,Term\xF3metro,Palillos,Descorazonador,Mezzaluna,Sif\xF3n,Extractor`, norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’ʻ`´.]/g, "").replace(/&/g, " y ").replace(/[^a-z0-9+#]+/g, " ").trim(), sinArt = (s) => s.replace(/^(el|la|los|las|un|una|unos|unas|lo|the|a|an) (?=.)/, ""), suena = (s) => s.replace(/ /g, "").replace(/ph/g, "f").replace(/sch|sh|ch/g, "x").replace(/h/g, "").replace(/qu(?=[ei])|ck|q/g, "k").replace(/c(?=[eiy])|z/g, "s").replace(/c/g, "k").replace(/g(?=[ei])/g, "j").replace(/gu(?=[ei])/g, "g").replace(/v|w/g, "b").replace(/ll/g, "y").replace(/y/g, "i").replace(/(.)\1+/g, "$1"), VACIAS = new Set("de del la las el los lo y e a al en con of the and i ii iii iv v vi vii viii ix x xi xii xiii xiv xv xvi xxiii jr san santa santo rey reina papa von van der den bin grande magno don".split(" ")), PERSONAS = /científic|autora|pintora|gobernado|filósof/, nombres = (tipo, cods) => {
  let es = new Intl.DisplayNames("es-MX", { type: tipo, fallback: "none" }), en = new Intl.DisplayNames("en", { type: tipo, fallback: "none" }), es2 = new Intl.DisplayNames("es", { type: tipo, fallback: "none" });
  return cods.flatMap((c) => {
    try {
      let a = es.of(c), b = en.of(c);
      return a && b ? [[a, es2.of(c) ?? a, b, c]] : [];
    } catch {
      return [];
    }
  });
}, AZ = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"], PAISES = nombres("region", AZ.flatMap((a) => AZ.map((b) => a + b))), LENGUAS = nombres("language", "aa ab af ak am an ar as av ay az ba be bg bi bm bn bo br bs ca ce ch co cs cu cv cy da de dv dz ee el en eo es et eu fa ff fi fj fo fr fy ga gd gl gn gu gv ha he hi ho hr ht hu hy hz ia id ig ii ik is it iu ja jv ka kg ki kk kl km kn ko kr ks ku kv kw ky la lb lg li ln lo lt lu lv mg mh mi mk ml mn mr ms mt my na nb nd ne ng nl nn nr nv ny oc oj om or os pa pi pl ps pt qu rm rn ro ru rw sa sc sd se sg si sk sl sm sn so sq sr ss st su sv sw ta te tg th ti tk tl tn to tr ts tt tw ty ug uk ur uz ve vi vo wa wo xh yi yo za zh zu ast yue haw ceb fil nah scn hsb chr lkt".split(" ")), MONEDAS = nombres("currency", Intl.supportedValuesOf("currency")), L = T2.split(`
`), RETOS = [];
for (let i = 0; i + 1 < L.length; i += 2) {
  let [tema, q] = L[i].split("|"), ix = /* @__PURE__ */ new Map(), fon = /* @__PURE__ */ new Map(), r = [], liga = (a, k) => {
    let n2 = norm(a);
    for (let c of [n2, sinArt(n2)]) {
      c && !ix.has(c) && ix.set(c, k);
      let f = suena(c);
      f.length > 3 && !fon.has(f) && fon.set(f, k);
    }
  }, mete = (al, p) => {
    let k;
    for (let a of al)
      if (k = ix.get(norm(a)) ?? ix.get(sinArt(norm(a))), k !== void 0) break;
    k === void 0 ? (k = r.length, r.push({ n: al[0], al, m: 0, p })) : r[k].al.push(...al);
    for (let a of al) liga(a, k);
  }, lista2 = (s) => s.split(",").map((x) => x.trim()).filter(Boolean).map((x) => x.split("/").map((y) => y.trim()).filter(Boolean)), base = lista2(L[i + 1]);
  base.forEach((al, j) => mete(al, j / base.length));
  let ex = lista2(EXTRA[q] ?? "");
  if (ex.forEach((al, j) => mete(al, 0.4 + 0.6 * j / ex.length)), /^Un país|^Una isla/.test(q)) for (let n2 of PAISES) {
    let k = ix.get(norm(n2[0])) ?? ix.get(norm(n2[1]));
    if (k !== void 0) for (let a of q.startsWith("Una") ? n2.slice(0, 3) : n2) liga(a, k);
  }
  if (/idioma/.test(q) && LENGUAS.forEach((n2, j) => mete(n2.slice(0, 3).map((x) => x[0].toUpperCase() + x.slice(1)), 0.5 + 0.5 * j / LENGUAS.length)), /moneda/.test(q)) for (let n2 of MONEDAS) {
    let k = ix.get(norm(n2[1]).split(" ")[0]);
    if (k !== void 0) {
      for (let a of n2) liga(a, k);
      liga(norm(n2[2]).split(" ").pop(), k);
    }
  }
  PERSONAS.test(q) && r.forEach((x, k) => {
    for (let a of [...x.al]) {
      let w = norm(a).split(" ").filter((y) => y.length > 1);
      for (let j = 1; j < w.length; j++) {
        let c = w.slice(j).join(" ");
        !VACIAS.has(w[j]) && c.length > 2 && liga(c, k), w.length > 2 && w[j].length > 3 && !VACIAS.has(w[j]) && liga(w[0] + " " + w[j], k);
      }
    }
  });
  let ord = r.map((x, k) => ({ x, k })).sort((a, b) => a.x.p - b.x.p || a.k - b.k), pos = new Map(ord.map((o, j) => [o.k, j]));
  for (let M2 of [ix, fon]) for (let [a, k] of M2) M2.set(a, pos.get(k));
  let rs = ord.map(({ x }, k) => ({ n: x.n, al: x.al, m: Math.round((30 + 970 * Math.pow(k / (r.length - 1), 0.85)) / 5) * 5 }));
  RETOS.push({ id: i / 2, tema, q, r: rs, ix, fon, ista: q.includes('"ista"') });
}
var dist = (a, b, max) => {
  if (Math.abs(a.length - b.length) > max) return 9;
  let pp = [], p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let c = [i], mn = i;
    for (let j = 1; j <= b.length; j++)
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)), i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] && (c[j] = Math.min(c[j], pp[j - 2] + 1)), mn = Math.min(mn, c[j]);
    if (mn > max && Math.min(...p) > max) return 9;
    pp = p, p = c;
  }
  return p[b.length];
}, NO_ISTA = /^(arista|pista|lista|vista|revista|entrevista|conquista|reconquista|autopista|amatista|batista|ballista|provista|prevista|imprevista|desprovista|egoista|optimista|pesimista|machista|racista|fascista|nazista|sexista|elitista|clasista|sadista|masoquista|chovinista|oportunista|anarquista|comunista|socialista|capitalista|feminista|nacionalista|marxista|leninista|stalinista|estalinista|franquista|peronista|realista|idealista|materialista|perfeccionista|conformista|exhibicionista|narcisista|antirracista|budista|bautista|derechista|izquierdista|centrista|extremista|populista|separatista|absolutista|imperialista|colonialista|vanguardista|modernista|impresionista|expresionista|surrealista|cubista|minimalista|determinista|fatalista|altruista|animista|ateista|deista|teista|calvinista)$/, buscar = (R, txt, dicc) => {
  let k = norm(txt).slice(0, 60), s = sinArt(k);
  if (!s) return null;
  for (let c of [k, s, s.replace(/es$/, ""), s.replace(/s$/, ""), s + "s", s + "es"]) {
    let i = c ? R.ix.get(c) : void 0;
    if (i !== void 0) return R.r[i];
  }
  if (R.ista) {
    let w2 = s.replace(/s$/, "");
    if (/^[a-z]+ista$/.test(w2) && w2.length > 6 && !NO_ISTA.test(w2) && dicc?.has(w2)) return { n: w2[0].toUpperCase() + w2.slice(1), al: [], m: 700 };
    if (!/ista$/.test(w2)) return null;
  }
  if (s.length > 3) for (let c of [s, s.replace(/e?s$/, ""), s.replace(/s$/, "")]) {
    let f = suena(c), i = f.length > 3 ? R.fon.get(f) : void 0;
    if (i !== void 0) return R.r[i];
  }
  let max = s.length >= 9 ? 2 : s.length >= 5 ? 1 : 0;
  if (max) {
    let best = 9, bi = -1, empate = !1;
    for (let [a, i] of R.ix) {
      if (a.length < 4) continue;
      let d = dist(s, a, max);
      d < best ? (best = d, bi = i, empate = !1) : d === best && i !== bi && (empate = !0);
    }
    if (best <= max && !empate) return R.r[bi];
    let f = suena(s);
    if (f.length > 5) {
      best = 9, empate = !1;
      for (let [a, i] of R.fon) {
        let d = dist(f, a, 1);
        d < best ? (best = d, bi = i, empate = !1) : d === best && i !== bi && (empate = !0);
      }
      if (best < 2 && !empate) return R.r[bi];
    }
  }
  if (R.ista) return null;
  let w = s.split(" ").filter((x) => !VACIAS.has(x)), largo = w.join("").length;
  if (!w.length || largo < 4) return null;
  let en = /* @__PURE__ */ new Set(), mas = "", mi = -1;
  for (let [a, i] of R.ix) {
    let p = a.split(" ");
    p.length > 1 && w.every((x) => p.includes(x)) && en.add(i), a.length > 3 && a.length > mas.length && !VACIAS.has(a) && w.length < 6 && ` ${s} `.includes(` ${a} `) && (mas = a, mi = i);
  }
  return mi >= 0 ? R.r[mi] : en.size === 1 ? R.r[[...en][0]] : null;
};

// server/games/bomba.ts
var import_node_fs = __toESM(require("node:fs")), import_node_path = __toESM(require("node:path")), import_node_zlib = __toESM(require("node:zlib"));

// shared/silabas.ts
var SILABAS = {
  facil: "ab ac ad ag ai aj al am an ap ar as at ba be bi bo ca ce ci co cu da de di do ea ec ed ee eg ei el em en er es et fa fi ga go gu ha he hi ia ic id ie if ig il im in io ir is it iz ja je la le li lo ma me mi mo na ne ni no ob oc ol om on or os ot pa pe pi po pu qu ra re ri ro ru sa se si so su ta te ti to tu ua uc ue ui ul un ur us va ve vi za aba ada ado ais ali amo and ant ara are ari aro arr ase ast bai bam ban bas car cas cha con das des dor dos ear eas eci eis emb emo emp enc".split(" "),
  media: "af ah aq au av ay az bu du eb ef ej eo ep a\xF1 ev ex ez fe fo fu ge gi ho hu ib ij ip iq e\xF1 iv ji jo ju lu mu nu od of og oj op oq ov ub ud ug uj um up ut vo ya ye u\xF1 zo zu \xF1a \xF1e abi abl abo abr aca ace ach aci aco ade adi adu afi aga agu aja aje ala ale all alm alo ama amb ame ami amp ana anc ane ang ani ano apa ape api apo aqu arc ard art asa asc ata ate ati ato atr ava ave aza bal bar bil bla ble bol bor bra bre bri cab cac cad cal cam can cap cat cea cen cer che chi cho chu cia cie cin cio col com cor cos cri cua cul dad dar dea dec den der dia die dis dra eab ead ean eca ece ech eco edi ega eja ela ele eli ell ema ena end ene enf eng enr ens erc ern ero err ert esi esm eta ete eti etr a\xF1a fic for fra gad gan gas gra gua gue gui har has her iad iar ice ici ico ida ido ien ies ifi iga ila ili ima imi imp inc ind ine ing ini ino int ios iqu ira iri isc ism ita iti iva jar jas jea lab lac lad lam lan lat lea lec len ler les let lic lin liz lle llo log lon lor los mad".split(" "),
  dificil: "abe abu acc acr act acu adr afa afe afo afr agi ago agr ahi aho ahu ail ain aji ajo aju alb alc ald alf alg alp als alt alu alv alz amu anj anq ans anu anz apl apr apu arb arg arl arm arn arp arq ars asf asi asm aso asp asq asu atu auc aud aus aut avi avo aya azo azu bab bac bad baj bat bea bec bel ben ber bes bet bia bic bie bin bis bit bli boc bon bos bot bro bru buc bul bur but cai caj cau cav cci ceb ced cei cel cem ceo cep ces cet ca\xF1 cic cid cif cil cim cip cir cis cit cla cle cli clo coa cob coc cod cog coh cop cot cra cre cro cru cta cti cto ctu cub cuc cud cue cum cun cup cur cus cut dab dac dai dal dam dan def del dem dep det dev dic did dif dig dil dim din dio dir dit div diz dob doc dol dom don dre dri dro duc dul dur eai eal eam eba ebe ebi ebl ebo ebr ebu ecc ecl ecr ect ecu eda ede edo edr edu eei eem een ees efa efe efi efl efr egi ego egr egu ein eje eji ejo eju elo elu eme emi emu enh eni enj enl enm eno enq enu env enz eos epa epe epi epo epr ept epu equ erb erd erf erg erm erp ers eru erv esb esd esf esg esh esl esn eso esq esr esu esv eto etu a\xF1e a\xF1i a\xF1o eva eve evi evo exa exc exi exp ext eza ezc fab fac fal fan far fas fat fec fer fes fia fie fil fin fiq fir".split(" ")
};

// server/games/bomba.ts
var dic = null, lista = [], diccionario = () => {
  if (dic) return dic;
  let f = [import_node_path.default.join(process.cwd(), "data/palabras.txt.gz"), import_node_path.default.join(__dirname, "../data/palabras.txt.gz")].find((p) => import_node_fs.default.existsSync(p));
  return lista = import_node_zlib.default.gunzipSync(import_node_fs.default.readFileSync(f)).toString("utf8").split(`
`), dic = new Set(lista);
}, limpia = (s) => s.toLowerCase().replace(/ñ/g, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\u0001/g, "\xF1").replace(/[^a-zñ]/g, ""), ABC = "abcdefghijlmnopqrstuvz", nueva = (s) => {
  let f = s.ronda < 6 ? 0 : s.ronda < 16 ? 0.5 : 0.75, r = Math.random();
  s.sil = azar(r > f ? SILABAS.facil : r > f * 0.35 ? SILABAS.media : SILABAS.dificil);
}, pub2 = (c, now) => ({ k: "estado", sil: c.s.sil, turno: c.s.turno, falta: c.s.hasta - now, dur: c.s.dur, vidas: c.s.vidas, bien: c.s.bien, letras: c.s.letras, ronda: c.s.ronda, fase: c.s.fase, txt: c.s.txt, solo: c.s.solo }), sigue = (c, now, cambia) => {
  let s = c.s, v = c.jug.filter((j) => s.vidas[j.pid] > 0);
  if (v.length === 0 || !s.solo && v.length === 1) {
    s.fase = "fin";
    for (let j of v) s.muertos.push(j.pid);
    let o = [...s.muertos].reverse();
    return c.todos(pub2(c, now)), c.fin(o.map((pid, i2) => ({ pid, pos: i2 + 1, pts: s.bien[pid], gano: i2 === 0 && (!s.solo || s.bien[pid] >= 8), mejor: s.bien[pid] })));
  }
  let k = c.jug.findIndex((j) => j.pid === s.turno);
  do
    k = (k + 1) % c.jug.length;
  while (!(s.vidas[c.jug[k].pid] > 0));
  s.turno = c.jug[k].pid, s.ronda++, s.txt = "", cambia && (nueva(s), s.fallos = 0), s.dur = Math.max(5e3, 13e3 - s.ronda * (s.solo ? 170 : 110)), s.hasta = now + s.dur;
  let b = c.jug[k].bot;
  s.botT = b ? now + 1300 + Math.random() * [0, 7500, 5200, 3200][b] : 0, c.todos(pub2(c, now));
}, acierta = (c, pid, p, now) => {
  let s = c.s;
  s.usadas.push(p), s.bien[pid]++, c.suma(pid, "pal"), c.suma(pid, "lar", p.length, !0), s.dur - (s.hasta - now) < 4e3 && c.suma(pid, "rap");
  let vida = !1, l2 = new Set(s.letras[pid]);
  for (let x of p) ABC.includes(x) && l2.add(x);
  l2.size === ABC.length && (l2.clear(), s.vidas[pid] < 4 && s.vidas[pid]++, vida = !0, c.suma(pid, "vid")), s.letras[pid] = [...l2].join(""), c.todos({ k: "bien", pid, p, vida }), sigue(c, now, !0);
}, bomba = {
  crear(jug, _op, now) {
    diccionario();
    let m = (v) => Object.fromEntries(jug.map((j) => [j.pid, v])), s = { sil: "", turno: jug[jug.length - 1].pid, hasta: now + 3500, dur: 13e3, vidas: m(3), usadas: [], bien: m(0), letras: m(""), ronda: 0, fallos: 0, muertos: [], fase: "entra", botT: 0, txt: "", solo: jug.length === 1 };
    return nueva(s), s;
  },
  msg(c, pid, m, now) {
    let s = c.s;
    if (s.fase !== "juega" || s.turno !== pid) return;
    let p = limpia(String(m.t ?? "")).slice(0, 24);
    if (m.k === "esc")
      return s.txt = p, c.todos({ k: "esc", pid, t: p });
    if (m.k !== "pal" || !p) return;
    let mal = p.includes(s.sil) ? s.usadas.includes(p) ? "usada" : diccionario().has(p) ? "" : "no" : "sil";
    if (mal) return c.todos({ k: "mal", pid, p, por: mal });
    acierta(c, pid, p, now);
  },
  tick(c, now) {
    let s = c.s;
    if (s.fase === "fin") return;
    if (s.fase === "entra") {
      now >= s.hasta && (s.fase = "juega", sigue(c, now, !0));
      return;
    }
    let j = c.jug.find((x) => x.pid === s.turno);
    if (j?.bot && s.botT && now >= s.botT && (s.botT = 0, Math.random() < [0, 0.74, 0.87, 0.95][j.bot] - Math.max(0, s.ronda - 20) * 6e-3)) {
      diccionario();
      let i0 = Math.floor(Math.random() * lista.length);
      for (let k = 0; k < lista.length; k++) {
        let p = lista[(i0 + k) % lista.length];
        if (p.length < 11 && p.includes(s.sil) && !s.usadas.includes(p)) return acierta(c, j.pid, p, now);
      }
    }
    if (now >= s.hasta) {
      let pid = s.turno;
      s.vidas[pid]--, s.fallos++, diccionario();
      let ej = "", i0 = Math.floor(Math.random() * lista.length);
      for (let k = 0; k < lista.length && !ej; k++) {
        let p = lista[(i0 + k) % lista.length];
        p.length < 9 && p.includes(s.sil) && (ej = p);
      }
      c.todos({ k: "bum", pid, vidas: s.vidas[pid], ej }), s.vidas[pid] <= 0 && s.muertos.push(pid), sigue(c, now, s.fallos >= 2 || s.solo);
    }
  },
  sale(c, pid, now) {
    let s = c.s;
    s.fase === "fin" || !(s.vidas[pid] > 0) || (s.vidas[pid] = 0, s.muertos.push(pid), s.turno === pid || c.jug.filter((j) => s.vidas[j.pid] > 0).length <= 1 ? sigue(c, now, !0) : c.todos(pub2(c, now)));
  },
  vista: (c, _p, now) => pub2(c, now)
};

// server/games/abismo.ts
var RONDAS = 7, pub3 = (c, now, pid) => {
  let s = c.s, R = RETOS[s.ids[Math.max(0, s.n)]], ver = s.fase === "revela" || s.fase === "fin";
  return { k: "estado", n: s.n, de: RONDAS, fase: s.fase, falta: s.hasta - now, dur: s.dur, prof: s.prof, cof: s.cof.map((x) => x.m), via: s.via, ban: s.ban, metas: s.metas, cue: s.cue, her: s.her, las: s.las, ev: s.ev[Math.max(0, s.n)], ...s.n >= 0 ? { tema: R.tema, q: R.q, total: R.r.length } : {}, ya: Object.keys(s.resp), mia: pid ? s.resp[pid] ?? null : null, ...ver ? { resp: s.resp, suma: s.suma, raras: s.raras } : {} };
}, manda = (c, now) => {
  c.todos(pub3(c, now, null));
}, abre3 = (c, now) => {
  let s = c.s;
  s.fase = "pregunta", s.hasta = now + s.dur, s.resp = {}, s.malas = {}, s.suma = {}, s.raras = [], s.botT = {}, s.las = {};
  for (let j of c.jug) j.bot && (s.botT[j.pid] = now + 5e3 + Math.random() * 14e3, s.her[j.pid].lastre && j.bot > 1 && Math.random() < 0.3 && (s.her[j.pid].lastre--, s.las[j.pid] = !0));
  manda(c, now);
}, cierra2 = (c, now) => {
  let s = c.s, R = RETOS[s.ids[s.n]], ev = s.ev[s.n], cuenta = {}, nuevo = {};
  for (let r of Object.values(s.resp)) cuenta[r.n] = (cuenta[r.n] ?? 0) + 1;
  let conR = c.jug.filter((j) => s.resp[j.pid]), max = Math.max(0, ...conR.map((j) => s.resp[j.pid].m)), rap = [...conR].sort((a, b) => s.resp[a.pid].t - s.resp[b.pid].t);
  s.suma = {};
  for (let j of c.jug) {
    let r = s.resp[j.pid], C = s.cue[j.pid], u = { b: r?.m ?? 0, m: r?.m ?? 0, de: s.prof[j.pid] };
    if (s.suma[j.pid] = u, r) {
      if (cuenta[r.n] > 1 ? (u.rep = !0, u.m *= 0.7) : C.sin++, C.may = Math.max(C.may, u.b), u.b >= 700 && C.gor++, u.b >= RARA ? (C.ra++, C.raM = Math.max(C.raM, C.ra), C.ra > 1 && (u.ra = C.ra, u.m *= 1 + 0.1 * Math.min(4, C.ra - 1))) : C.ra = 0, s.las[j.pid] && (u.x2 = !0, u.m *= 2), ev === "doble" && (u.m *= 2), ev === "corona" && r.m === max && (u.ex = 300), ev === "rapida") {
        let x = [200, 120, 60][rap.indexOf(j)];
        x && (u.ex = x);
      }
      u.m = Math.round((u.m + (u.ex ?? 0)) / 5) * 5;
    } else C.ra = 0;
    nuevo[j.pid] = Math.min(10935, s.prof[j.pid] + u.m);
  }
  ZONAS.forEach((z, i) => {
    if (!i || s.ban[i]) return;
    let l2 = c.jug.filter((j) => nuevo[j.pid] >= z.desde).sort((a, b) => nuevo[b.pid] - nuevo[a.pid])[0];
    l2 && (s.ban[i] = l2.pid, s.cue[l2.pid].ban++, (s.suma[l2.pid].ban ??= []).push(i));
  });
  for (let j of c.jug) {
    let u = s.suma[j.pid], C = s.cue[j.pid], a = s.prof[j.pid], b = Math.min(10935, nuevo[j.pid] + 50 * (u.ban?.length ?? 0));
    s.prof[j.pid] = b;
    for (let x of s.cof) if (x.m > a && x.m <= b) {
      C.cof++;
      let h = x.h === "tinta" && c.jug.length < 2 ? "sonar" : x.h;
      s.her[j.pid][h]++, (u.cof ??= []).push(h);
    }
    for (let x of s.via) x.m > a && x.m <= b && (C.via.push(x.id), (u.via ??= []).push(x.id));
  }
  s.raras = baraja(R.r.slice(Math.floor(R.r.length * 0.7)).filter((r) => !cuenta[r.n])).slice(0, 3).sort((a, b) => a.m - b.m).map((r) => ({ n: r.n, m: r.m })), s.fase = "revela", s.hasta = now + 7800, manda(c, now);
}, abismo = {
  crear(jug, op, now) {
    let h = op.diaria ? hash("abismo" + hoy(now)) : Math.floor(Math.random() * 4294967296), R = () => {
      h = h + 1831565813 | 0;
      let t = Math.imul(h ^ h >>> 15, 1 | h);
      return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 2 ** 32;
    }, uno = (l2) => l2[Math.floor(R() * l2.length)], mez = RETOS.map((r) => ({ i: r.id, k: R() })).sort((a, b) => a.k - b.k).map((x) => x.i), vistos = /* @__PURE__ */ new Set(), ids = mez.filter((i) => {
      let t = RETOS[i].tema;
      return vistos.has(t) ? !1 : (vistos.add(t), !0);
    }).slice(0, RONDAS);
    for (let i of mez) ids.length < RONDAS && !ids.includes(i) && ids.push(i);
    let varios = jug.length > 1, ev = Array(RONDAS).fill("");
    if (ev[RONDAS - 1] = "doble", varios) {
      let a = R() < 0.5;
      ev[2] = a ? "corona" : "rapida", ev[4] = a ? "rapida" : "corona";
    }
    let her = varios ? ["sonar", "lastre", "cambio", "tinta"] : ["sonar", "lastre", "cambio"];
    return {
      ids,
      ev,
      n: -1,
      fase: "entra",
      hasta: now + 5200,
      dur: 25e3,
      prof: Object.fromEntries(jug.map((j) => [j.pid, 0])),
      resp: {},
      malas: {},
      botT: {},
      ban: {},
      las: {},
      suma: {},
      raras: [],
      cof: [350, 1050, 2e3, 3200, 4600, 6200, 8200].map((m) => ({ m: m + Math.round(R() * 30) * 10, h: uno(her) })),
      via: ZONAS.map((z, i) => {
        let f = ZONAS[i + 1]?.desde ?? 1e4, r = R(), q = r < 0.58 ? 0 : r < 0.88 ? 1 : 2;
        return { m: Math.round((z.desde + (f - z.desde) * (0.3 + R() * 0.5)) / 10) * 10, id: HALLAZGOS.find((x) => x.zona === i && x.r === q).id };
      }),
      metas: [0, 1, 2].map((n2) => uno(METAS.filter((m) => m.nivel === n2 && (varios || !m.multi))).id),
      cue: Object.fromEntries(jug.map((j) => [j.pid, { cof: 0, ban: 0, ra: 0, raM: 0, may: 0, gor: 0, sin: 0, via: [] }])),
      her: Object.fromEntries(jug.map((j) => [j.pid, { sonar: 1, lastre: 1, cambio: 0, tinta: 0 }]))
    };
  },
  msg(c, pid, m, now) {
    let s = c.s;
    if (s.fase !== "pregunta" || !(pid in s.prof)) return;
    if (m.k === "usa") {
      let h = m.h, H2 = s.her[pid];
      if (!["sonar", "lastre", "cambio", "tinta"].includes(h) || !(H2[h] > 0)) return;
      let ya = !!s.resp[pid];
      if ((h === "cambio" ? !ya : h !== "tinta" && ya) || h === "lastre" && s.las[pid]) return;
      if (H2[h]--, c.todos({ k: "her", pid, h, her: H2 }), h === "sonar") {
        let R = RETOS[s.ids[s.n]], l2 = R.r.slice(Math.floor(R.r.length * 0.55), Math.ceil(R.r.length * 0.92)), r3 = l2[Math.floor(Math.random() * l2.length)], v = Math.min(3, Math.max(1, Math.round(r3.n.length * 0.3)));
        c.a(pid, { k: "pista", p: [...r3.n].map((x, i) => i < v || /[^\p{L}\d]/u.test(x) ? x : "_").join(""), m: r3.m });
      }
      h === "lastre" && (s.las[pid] = !0), h === "cambio" && (delete s.resp[pid], c.a(pid, { k: "otra" }), c.todos({ k: "noya", pid }));
      return;
    }
    if (m.k !== "resp" || s.resp[pid] || (s.malas[pid] ?? 0) > 40) return;
    let r = buscar(RETOS[s.ids[s.n]], String(m.t ?? ""), diccionario());
    if (!r)
      return s.malas[pid] = (s.malas[pid] ?? 0) + 1, c.a(pid, { k: "no", t: String(m.t).slice(0, 40) });
    s.resp[pid] = { n: r.n, m: r.m, t: s.dur - (s.hasta - now) }, c.a(pid, { k: "si", ...s.resp[pid] }), c.todos({ k: "ya", pid });
  },
  tick(c, now) {
    let s = c.s;
    if (s.fase !== "fin") {
      if (s.fase === "pregunta") {
        let R = RETOS[s.ids[s.n]];
        for (let j of c.jug) if (j.bot && !s.resp[j.pid] && now >= s.botT[j.pid]) {
          let e2 = [0, 2.6, 1.5, 0.85][j.bot], r = R.r[Math.min(R.r.length - 1, Math.floor(Math.pow(Math.random(), e2) * R.r.length))];
          s.resp[j.pid] = { n: r.n, m: r.m, t: s.dur - (s.hasta - now) }, c.todos({ k: "ya", pid: j.pid }), s.her[j.pid].tinta && j.bot > 1 && Math.random() < 0.5 && (s.her[j.pid].tinta--, c.todos({ k: "her", pid: j.pid, h: "tinta", her: s.her[j.pid] }));
        }
        if (s.hasta - now > 2200 && c.jug.every((j) => s.resp[j.pid] || !j.bot && !j.ok)) {
          if (!c.jug.some((j) => !j.bot && s.her[j.pid].cambio > 0)) return cierra2(c, now);
          s.hasta = now + 2200, c.todos({ k: "apura", falta: 2200 });
        }
        if (now >= s.hasta) return cierra2(c, now);
      }
      now < s.hasta || (s.fase === "entra" ? (s.n = 0, abre3(c, now)) : s.fase === "revela" && (s.n + 1 < RONDAS ? (s.n++, abre3(c, now)) : (s.fase = "fin", c.fin(puestos(c.jug.map((j) => ({ pid: j.pid, pts: s.prof[j.pid] }))).map((p) => {
        let C = s.cue[p.pid], ok = METAS.filter((m) => s.metas.includes(m.id) && m.v(C, p.pts) >= m.n);
        return { ...p, mejor: p.pts, extra: { mo: ok.reduce((a, m) => a + MONEDAS_META[m.nivel], 0), metas: ok.map((m) => m.txt), via: C.via } };
      })))));
    }
  },
  vista: (c, pid, now) => pub3(c, now, pid)
};

// shared/isla.ts
var rng = (s) => () => {
  s = s + 1831565813 | 0;
  let t = Math.imul(s ^ s >>> 15, 1 | s);
  return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
};
var LUGARES = [
  { n: "Castillo Quebrado", x: 0, z: -2, r: 17, b: "piedra" },
  { n: "Bosque Chismoso", x: -44, z: -40, r: 20, b: "bosque" },
  { n: "Pico Helado", x: 6, z: -56, r: 17, b: "nieve" },
  { n: "Pante\xF3n Mezcal", x: 49, z: -39, r: 17, b: "panteon" },
  { n: "Puerto Chancla", x: 63, z: 6, r: 15, b: "arena" },
  { n: "Villa Tuerca", x: 42, z: 46, r: 18, b: "pasto" },
  { n: "Milpa Alta", x: -4, z: 54, r: 18, b: "cultivo" },
  { n: "Mina Vieja", x: -49, z: 39, r: 17, b: "desierto" },
  { n: "Campo Pirata", x: -62, z: -3, r: 13, b: "arena" }
], CAMINOS = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 1]], borde = (x, z) => {
  let a = Math.atan2(z, x);
  return 82 + 5 * Math.sin(3 * a + 1) + 3.5 * Math.sin(5 * a + 2.3) + 2 * Math.sin(9 * a);
}, aCamino = (x, z) => {
  let wx = x + Math.sin(z * 0.09) * 3.2, wz = z + Math.sin(x * 0.08 + 2) * 3.2, m = 1e9;
  for (let [i, j] of CAMINOS) {
    let a = LUGARES[i], b = LUGARES[j], dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((wx - a.x) * dx + (wz - a.z) * dz) / (dx * dx + dz * dz))), d = Math.hypot(wx - a.x - dx * t, wz - a.z - dz * t);
    d < m && (m = d);
  }
  return m;
};
var CHOQUE = {
  wall: [2, 0.5],
  wall_broken: [2, 0.5],
  wall_cracked: [2, 0.6],
  wall_half: [1, 0.5],
  pillar_decorated: [1, 0.75],
  rubble_large: [3.6, 1.2],
  column: [0.4],
  barrel_large: [0.9],
  box_large: [0.8, 0.8],
  crates_stacked: [1.05, 1.1],
  keg_decorated: [1.6, 0.9],
  table_long_decorated_A: [1, 2, !0],
  trunk_large_A: [0.75, 0.6, !0],
  tree_pine_orange_large: [0.55],
  tree_pine_yellow_medium: [0.45],
  tree_pine_orange_medium: [0.45],
  tree_dead_large: [0.45],
  tree_dead_medium: [0.4],
  pumpkin_orange_jackolantern: [0.75],
  pumpkin_yellow: [0.75],
  gravestone: [0.7, 0.25, !0],
  crypt: [3, 4],
  fence: [2, 0.2, !0],
  grave_A: [1, 0.4, !0],
  grave_B: [1, 0.4, !0],
  post_lantern: [0.3],
  shrine_candles: [0.55],
  coffin_decorated: [0.7, 1.2, !0],
  bench: [1, 0.5, !0],
  ribcage: [1.2, 1.4],
  building_home_A_blue: [0.36, 0.4],
  building_home_B_red: [0.4, 0.5],
  building_home_A_yellow: [0.36, 0.4],
  building_tavern_green: [0.54, 0.62],
  building_windmill_yellow: [0.36, 0.36],
  building_castle_red: [0.95, 1.05],
  building_church_blue: [0.45, 0.56],
  building_tower_A_blue: [0.46, 0.5],
  building_tower_B_red: [0.52, 0.55],
  building_market_yellow: [0.8, 0.55],
  building_market_red: [0.8, 0.55],
  building_blacksmith_red: [0.58, 0.56],
  building_well_blue: [0.3],
  building_mine_yellow: [0.75, 0.9],
  building_destroyed: [0.6, 0.55],
  building_lumbermill_green: [0.6, 0.5],
  tree_single_A: [0.075],
  tree_single_B: [0.075],
  rock_single_A: [0.14, 0.13, !0],
  rock_single_C: [0.17],
  rock_single_D: [0.17],
  rock_single_E: [0.22, 0.16],
  tent: [0.24, 0.24],
  crate_A_big: [0.11, 0.11],
  crate_B_big: [0.11, 0.11],
  barrel: [0.1],
  mountain_A: [0.75],
  mountain_B: [0.75],
  weaponrack: [0.1, 0.06],
  wheelbarrow: [0.12, 0.2, !0],
  target: [0.12, 0.06, !0],
  resource_lumber: [0.2, 0.2, !0],
  resource_stone: [0.2, 0.2, !0]
}, mapa = null, crearMapa = () => {
  if (mapa) return mapa;
  let R = rng(20261224), cosas = [], sol = [], matas = [], cofres = [], barriles = [], sueltos = [], pon = (t, x, z, a = 0, e2 = 1, y) => {
    cosas.push({ t, x, z, a, e: e2, y });
    let k = CHOQUE[t];
    if (!k) return;
    let [w, d, bajo] = k;
    sol.push(d == null ? { x, z, r: w * e2, c: 1, s: 0, bajo, R: w * e2 } : { x, z, w: w * e2, d: d * e2, c: Math.cos(a), s: Math.sin(a), bajo, R: Math.hypot(w, d) * e2 });
  }, cofre = (x, z, a = 0) => cofres.push({ x, z, a }), kk = (x, z) => barriles.push({ x, z }), P = Math.PI, H2 = 5.6, muros = (x, z, a, tipos) => {
    let n2 = tipos.length;
    for (let i = 0; i < n2; i++) {
      let t = { m: "wall", b: "wall_broken", c: "wall_cracked" }[tipos[i]];
      if (t) {
        let o = (i - (n2 - 1) / 2) * 3.2;
        pon(t, x + Math.cos(a) * o, z - Math.sin(a) * o, a, 0.8);
      }
    }
  };
  {
    let { x, z } = LUGARES[0];
    pon("building_castle_red", x, z - 8.5, 0, 3.3), muros(x - 9.6, z - 13, 0, "mbc"), muros(x + 9.6, z - 13, 0, "cmb"), muros(x, z + 13, 0, "mbm  cmb"), muros(x - 14.2, z, P / 2, "mcb  bmc"), muros(x + 14.2, z, P / 2, "bmm  mcb");
    for (let [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pon(i * j > 0 ? "building_tower_A_blue" : "building_tower_B_red", x + i * 14.6, z + j * 13.4, i * j > 0 ? 0 : P, 3.4);
    for (let [i, j] of [[-6, 3], [6, 3], [-6, 8], [6, 8]]) pon("pillar_decorated", x + i, z + j, 0, 0.75);
    pon("table_long_decorated_A", x, z + 6.5, P / 2, 0.85), pon("rubble_large", x - 9, z - 4, 0.5, 0.6), pon("crates_stacked", x + 10.5, z + 9.6, 0.3, 0.8), pon("box_large", x - 11, z + 10, 0.2, 0.85), pon("keg_decorated", x + 11, z - 7.5, P / 2, 0.7), cofre(x - 4.6, z - 10.6, 0), cofre(x + 4.6, z - 10.6, 0), cofre(x, z + 2, 0), cofre(x - 11.6, z + 6, P / 2), kk(x + 8, z + 5), kk(x - 8, z - 7);
  }
  {
    let { x, z } = LUGARES[1];
    pon("building_lumbermill_green", x + 2, z - 3, 0.4, H2), pon("resource_lumber", x + 7, z + 1, 0.2, 5), pon("resource_lumber", x - 4, z + 2, 1.2, 5), pon("trunk_large_A", x - 7, z - 6, 0.7), pon("trunk_large_A", x + 9, z - 8, 2), pon("building_home_A_yellow", x - 11, z + 8, 1.1, H2), pon("wheelbarrow", x + 6, z + 5, 2, 5.5), cofre(x - 3, z - 9), cofre(x + 10, z + 7, 1), cofre(x - 14, z + 3, 2), cofre(x + 1, z + 12, 0.4), kk(x + 5, z - 7);
  }
  {
    let { x, z } = LUGARES[2];
    pon("mountain_A", x - 5, z - 8, 0.3, 5.6), pon("mountain_B", x + 9, z - 6, 1, 4.6), pon("mountain_A", x + 13, z + 6, 2, 3.2), pon("building_tower_B_red", x - 12, z + 5, P / 2, 3.2), pon("building_destroyed", x + 2, z + 4, 0.6, H2), pon("tent", x - 5, z + 8, 0.4, 6), pon("tent", x + 7, z + 11, 2.2, 6), pon("crate_A_big", x - 2.6, z + 8.6, 0.4, 6), cofre(x + 2, z - 2), cofre(x - 9, z, 1), cofre(x + 6.4, z + 5, -1), cofre(x - 13, z - 2, 0.8), kk(x - 1.5, z + 11);
  }
  {
    let { x, z } = LUGARES[3];
    pon("crypt", x, z - 7, 0, 0.95);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) R() < 0.86 && pon(["gravestone", "grave_A", "grave_B"][Math.floor(R() * 3)], x - 9 + i * 6 + R(), z + 1 + j * 4.4 + R() * 0.7, (R() - 0.5) * 0.4, 1);
    for (let i = 0; i < 4; i++)
      i !== 1 && pon("fence", x - 8 + i * 5, z + 15, 0, 1), pon("fence", x - 14, z - 8 + i * 5.4, P / 2, 1), i !== 2 && pon("fence", x + 13.4, z - 8 + i * 5.4, P / 2, 1);
    pon("arch", x - 3, z + 15, 0, 1.05);
    for (let [i, j] of [[-10, -8], [9, -9], [11.5, 9], [-12, 12]]) pon("tree_dead_large", x + i, z + j, R() * 6, 1.1);
    pon("post_lantern", x - 5, z - 2, 0, 1), pon("post_lantern", x + 5, z - 2, 0, 1), pon("pumpkin_orange_jackolantern", x - 4.4, z - 11, 0.4), pon("pumpkin_yellow", x + 5, z - 11.5, 0, 0.9), pon("coffin_decorated", x + 8, z - 3.4, 0.5), pon("shrine_candles", x - 9, z - 3), pon("ribcage", x + 1.5, z + 11.7, 0.5, 0.8), cofre(x, z - 1), cofre(x - 7, z - 9.4, 0.5), cofre(x + 10, z + 4.8, -1.3), cofre(x + 3.6, z + 17), kk(x + 7.4, z - 7.3);
  }
  {
    let { x, z } = LUGARES[4];
    pon("building_market_red", x - 4, z - 5, P / 2, H2), pon("building_market_yellow", x - 3, z + 7, P / 2, H2), pon("building_tavern_green", x + 5, z + 1, -P / 2, H2 * 0.95);
    for (let [i, j, t] of [[3, -7, "crates_stacked"], [6, -9.5, "box_large"], [-9, 1, "crates_stacked"], [5, 9.6, "barrel_large"], [7.2, 8.6, "barrel_large"], [0, 12, "box_large"], [-10, -9, "barrel_large"]]) pon(t, x + i, z + j, R() * 3, 0.9);
    cofre(x + 1.6, z - 3.6, 1), cofre(x + 8, z - 5.6, -1), cofre(x - 8, z + 11, 0.4), cofre(x + 3, z + 13.4, 2), kk(x + 1, z + 6), kk(x - 6.6, z - 11);
  }
  {
    let { x, z } = LUGARES[5];
    pon("building_well_blue", x, z, 0, H2), pon("building_church_blue", x + 1, z - 12, 0, H2), pon("building_tavern_green", x - 11.5, z - 5, P / 2, H2), pon("building_home_A_blue", x + 11, z - 6, -P / 2, H2), pon("building_home_B_red", x + 11, z + 4, -P / 2, H2), pon("building_home_A_yellow", x - 10, z + 6, P / 2, H2), pon("building_blacksmith_red", x - 1, z + 12, P, H2), pon("building_home_B_red", x + 9, z + 13, P * 0.8, H2 * 0.95), pon("wheelbarrow", x + 5, z + 5, 0.8, 5.5), pon("bench", x - 4, z - 4, 0.8, 0.9), pon("barrel_large", x - 7, z + 10.6, 0, 0.8), pon("crates_stacked", x + 5.6, z - 9, 0.3, 0.8), cofre(x - 5.4, z - 12, 0.2), cofre(x + 6.6, z - 1, -P / 2), cofre(x - 6, z + 14, 0.5), cofre(x + 15.6, z - 1, -P / 2), cofre(x + 4.6, z + 9.6, 2.6), kk(x - 5.6, z + 2.4), kk(x + 6, z - 5);
  }
  {
    let { x, z } = LUGARES[6];
    pon("building_windmill_yellow", x - 6, z - 7, 0.3, H2 * 1.1), pon("building_windmill_yellow", x + 13, z + 4, -0.5, H2), pon("building_home_A_yellow", x + 5, z - 9, 0, H2);
    for (let [i, j] of [[-10, 2], [-6, 5], [-10, 8], [-5, 10.4], [1, 3], [5, 6], [1, 9], [6, 12], [-14, 5]]) matas.push({ x: x + i, z: z + j, r: 2.7, trigo: !0 });
    for (let i = 0; i < 5; i++) pon("fence", x - 12 + i * 5.6, z + 15.4, 0, 0.9);
    pon("pumpkin_orange_jackolantern", x - 1.6, z - 2.4, 0.3, 0.8), pon("pumpkin_yellow", x + 9, z - 1.4, 0, 0.8), pon("wheelbarrow", x + 9, z + 1.4, 1, 5.5), cofre(x - 1.6, z + 6.2, 0.3), cofre(x - 11, z - 6, 1), cofre(x + 9.6, z - 9, -1), cofre(x + 10.6, z + 9.4, 2), kk(x - 1.4, z - 7);
  }
  {
    let { x, z } = LUGARES[7];
    pon("building_mine_yellow", x - 2, z - 6, 0, H2 * 1.05), pon("mountain_B", x - 11, z - 8, 0, 4.4), pon("mountain_A", x + 11, z - 7, 1.4, 3.8), pon("mountain_B", x - 11, z + 9, 2, 3.6);
    for (let [i, j] of [[5, 2], [-6, 4], [1, 9]]) pon("resource_stone", x + i, z + j, R() * 3, 6);
    pon("crates_stacked", x + 9, z + 5, 0.5, 0.8), pon("box_large", x - 4, z + 11.6, 0.6, 0.9), pon("ribcage", x + 9, z + 12.5, 1, 0.9), cofre(x + 5.4, z - 5, 0), cofre(x - 8, z, 1), cofre(x + 4.6, z + 6, -0.6), cofre(x - 3.4, z + 14.4, 3), kk(x + 1.4, z + 3), kk(x + 6.8, z + 9.4);
  }
  {
    let { x, z } = LUGARES[8];
    for (let [i, j, a] of [[-6, -6, 0.7], [6, -7, -0.7], [-8, 4, 1.8], [5, 6, -2.2]]) pon("tent", x + i, z + j, a, 8.5);
    pon("ribcage", x - 1, z - 10, 0.4), pon("crates_stacked", x + 9.4, z - 1, 0.2, 0.85), pon("barrel_large", x - 2.6, z + 8.6, 0, 0.85), pon("target", x - 11, z - 2, P / 2, 7), pon("weaponrack", x + 1, z + 10.6, P, 8), cofre(x, z, 0.6), cofre(x - 6.4, z - 0.6, 1.6), cofre(x + 5, z + 10.6, 2.6), kk(x + 1.6, z - 4);
  }
  let libre = (x, z, r) => Math.hypot(x, z) < borde(x, z) - 8 && aCamino(x, z) > r + 2.2 && !sol.some((s) => Math.hypot(s.x - x, s.z - z) < s.R + r) && !cofres.some((c) => Math.hypot(c.x - x, c.z - z) < r + 2) && !matas.some((m) => Math.hypot(m.x - x, m.z - z) < m.r + r) && !barriles.some((m) => Math.hypot(m.x - x, m.z - z) < r + 1.6), alAzar = (r, n2 = 30) => {
    for (let k = 0; k < n2; k++) {
      let x = (R() * 2 - 1) * 88, z = (R() * 2 - 1) * 88;
      if (!libre(x, z, r)) continue;
      let [b, d] = biomaEn(x, z);
      return [x, z, b, d];
    }
    return null;
  };
  for (let i = 0; i < 330; i++) {
    let p = alAzar(1.9);
    if (!p) continue;
    let [x, z, b, d] = p, a = R() * 6.28, k = R();
    d < 9 && b !== "bosque" || (b === "bosque" && k < 0.85 ? pon(["tree_pine_orange_large", "tree_pine_yellow_medium", "tree_pine_orange_medium"][Math.floor(R() * 3)], x, z, a, 0.8 + R() * 0.35) : b === "nieve" ? k < 0.6 ? pon("tree_single_A", x, z, a, 5.5 + R() * 2) : pon("rock_single_E", x, z, a, 6 + R() * 3) : b === "panteon" ? k < 0.7 ? pon(R() < 0.5 ? "tree_dead_large" : "tree_dead_medium", x, z, a, 0.9 + R() * 0.4) : pon("pumpkin_orange_jackolantern", x, z, a, 0.8 + R() * 0.4) : b === "desierto" || b === "arena" ? k < 0.55 && pon(R() < 0.5 ? "rock_single_D" : "rock_single_E", x, z, a, 6 + R() * 5) : k < 0.72 ? pon(R() < 0.6 ? "tree_single_B" : "tree_single_A", x, z, a, 5 + R() * 2.2) : k < 0.88 && pon(R() < 0.5 ? "rock_single_C" : "rock_single_E", x, z, a, 6 + R() * 3.5));
  }
  for (let i = 0; i < 62; i++) {
    let r = 1.7 + R() * 1.1, p = alAzar(r + 0.3);
    p && (matas.push({ x: p[0], z: p[1], r }), R() < 0.4 && matas.push({ x: p[0] + r * 1.1, z: p[1] + r * 0.5, r: r * 0.8 }));
  }
  for (let i = 0; i < 16; i++) {
    let p = alAzar(1.6);
    p && cofre(p[0], p[1], R() * 6.28);
  }
  for (let i = 0; i < 12; i++) {
    let p = alAzar(1.4);
    p && kk(p[0], p[1]);
  }
  let vacio = (x, z) => Math.hypot(x, z) < borde(x, z) - 6 && !sol.some((s) => Math.hypot(s.x - x, s.z - z) < s.R + 0.8) && !cofres.some((c) => Math.hypot(c.x - x, c.z - z) < 1.8) && !barriles.some((c) => Math.hypot(c.x - x, c.z - z) < 1.5) && !sueltos.some((c) => Math.hypot(c.x - x, c.z - z) < 3);
  for (let l2 of LUGARES) for (let i = 0, k = 0; i < 6 && k < 80; k++) {
    let a = R() * 6.28, d = R() * l2.r, x = l2.x + Math.cos(a) * d, z = l2.z + Math.sin(a) * d;
    vacio(x, z) && (sueltos.push({ x, z }), i++);
  }
  for (let i = 0, k = 0; i < 34 && k < 600; k++) {
    let x = (R() * 2 - 1) * 80, z = (R() * 2 - 1) * 80;
    vacio(x, z) && (sueltos.push({ x, z }), i++);
  }
  for (let c of cofres) for (let k = 0; k < 4; k++) for (let s of sol) empuja(s, c, 1.15);
  for (let c of cofres) sol.push({ x: c.x, z: c.z, r: 0.7, c: 1, s: 0, bajo: !0, R: 0.7 });
  return mapa = { cosas, sol, matas, cofres, barriles, sueltos };
}, biomaEn = (x, z) => {
  let wx = x + Math.sin(z * 0.13) * 3, wz = z + Math.sin(x * 0.11 + 1) * 3, b = "pasto", m = 1e9, dd = 99;
  for (let l2 of LUGARES) {
    let d = Math.hypot(wx - l2.x, wz - l2.z), q = d / (l2.r * (l2.b === "piedra" ? 0.95 : 1.45));
    q < 1 && q < m && (m = q, b = l2.b, dd = Math.max(0, d - l2.r * 0.6));
  }
  return Math.hypot(x, z) > borde(x, z) - 9 && b !== "nieve" && (b = "arena"), [b, dd];
}, CEL = 4, NC = Math.ceil(192 / CEL), rej = null, rejilla = () => rej || (rej = Array.from({ length: NC * NC }, () => []), crearMapa().sol.forEach((s, i) => {
  let f = (v) => Math.max(0, Math.min(NC - 1, Math.floor((v + 96) / CEL)));
  for (let a = f(s.x - s.R - 1); a <= f(s.x + s.R + 1); a++) for (let b = f(s.z - s.R - 1); b <= f(s.z + s.R + 1); b++) rej[b * NC + a].push(i);
}), rej), cerca = (x, z) => {
  let a = Math.floor((x + 96) / CEL), b = Math.floor((z + 96) / CEL);
  return a < 0 || b < 0 || a >= NC || b >= NC ? [] : rejilla()[b * NC + a];
}, empuja = (s, p, r) => {
  let dx = p.x - s.x, dz = p.z - s.z;
  if (s.r != null) {
    let d = Math.hypot(dx, dz), m = s.r + r;
    if (d < m) {
      let k = d > 1e-4 ? m / d : 0;
      k ? (p.x = s.x + dx * k, p.z = s.z + dz * k) : p.x += m;
    }
    return;
  }
  let u = dx * s.c - dz * s.s, v = dx * s.s + dz * s.c, cu = Math.max(-s.w, Math.min(s.w, u)), cv = Math.max(-s.d, Math.min(s.d, v)), nu = u, nv = v;
  if (cu === u && cv === v) {
    let pu = s.w - Math.abs(u), pv = s.d - Math.abs(v);
    pu < pv ? nu = (u < 0 ? -1 : 1) * (s.w + r) : nv = (v < 0 ? -1 : 1) * (s.d + r);
  } else {
    let eu = u - cu, ev = v - cv, d = Math.hypot(eu, ev);
    if (d >= r) return;
    nu = cu + eu / d * r, nv = cv + ev / d * r;
  }
  p.x = s.x + nu * s.c + nv * s.s, p.z = s.z - nu * s.s + nv * s.c;
}, acomoda = (p, rotos, r = 0.55) => {
  let M2 = crearMapa();
  for (let k = 0; k < 3; k++) {
    for (let i of cerca(p.x, p.z)) empuja(M2.sol[i], p, r);
    if (rotos) {
      for (let i = 0; i < M2.barriles.length; i++) if (!rotos[i]) {
        let b2 = M2.barriles[i], dx = p.x - b2.x, dz = p.z - b2.z, d2 = Math.hypot(dx, dz);
        d2 < 0.7 + r && d2 > 1e-4 && (p.x = b2.x + dx / d2 * (0.7 + r), p.z = b2.z + dz / d2 * (0.7 + r));
      }
    }
  }
  let d = Math.hypot(p.x, p.z), b = borde(p.x, p.z) - 1.2;
  return d > b && (p.x *= b / d, p.z *= b / d), p;
}, dentro = (x, z, m = 0, balas = !1) => {
  let M2 = crearMapa();
  for (let i of cerca(x, z)) {
    let s = M2.sol[i];
    if (balas && s.bajo) continue;
    let dx = x - s.x, dz = z - s.z;
    if (s.r != null ? Math.hypot(dx, dz) < s.r + m : Math.abs(dx * s.c - dz * s.s) < s.w + m && Math.abs(dx * s.s + dz * s.c) < s.d + m) return !0;
  }
  return !1;
}, linea = (x0, z0, x1, z1, m = 0, balas = !0) => {
  let d = Math.hypot(x1 - x0, z1 - z0), n2 = Math.ceil(d / 0.45);
  for (let i = 1; i < n2; i++) if (dentro(x0 + (x1 - x0) * i / n2, z0 + (z1 - z0) * i / n2, m, balas)) return !1;
  return !0;
}, enMata = (x, z) => crearMapa().matas.some((m) => (m.x - x) ** 2 + (m.z - z) ** 2 < (m.r - 0.15) ** 2), ARMAS = [
  { id: "sarten", n: "Sart\xE9n", dano: 24, cad: 430, carga: 0, rec: 0, vel: 0, alc: 2.5, abre: 0.9, perd: 1, dos: !1, desc: "Cuerpo a cuerpo" },
  { id: "ballestin", n: "Ballest\xEDn", dano: 17, cad: 250, carga: 12, rec: 1100, vel: 40, alc: 20, abre: 0.03, perd: 1, dos: !1, desc: "R\xE1pido y parejo" },
  { id: "grapadora", n: "Grapadora", dano: 8, cad: 90, carga: 32, rec: 1500, vel: 42, alc: 18, abre: 0.1, perd: 1, dos: !0, desc: "Lluvia de grapas" },
  { id: "trabuco", n: "Trabuco", dano: 9, cad: 850, carga: 4, rec: 1600, vel: 38, alc: 10.5, abre: 0.3, perd: 8, dos: !0, desc: "Devastador de cerca" },
  { id: "tronador", n: "Tronador", dano: 18, cad: 190, carga: 22, rec: 1600, vel: 48, alc: 26, abre: 0.035, perd: 1, dos: !0, desc: "Preciso a media distancia" },
  { id: "ballesta", n: "Ballestota", dano: 55, cad: 1100, carga: 4, rec: 2e3, vel: 72, alc: 36, abre: 4e-3, perd: 1, dos: !0, desc: "Un tiro, un susto" },
  { id: "baston", n: "Bast\xF3n de lumbre", dano: 32, cad: 650, carga: 6, rec: 1800, vel: 23, alc: 22, abre: 0.01, perd: 1, radio: 2.6, dos: !1, desc: "Bolas de fuego que revientan" },
  { id: "pi\xF1atero", n: "Lanzapi\xF1atas", dano: 46, cad: 950, carga: 3, rec: 2300, vel: 19, alc: 20, abre: 0.01, perd: 1, radio: 3.8, arco: !0, dos: !0, desc: "Solo cae del cielo" }
], RAREZAS = [{ n: "Com\xFAn", c: "#c3cfd2", k: 1 }, { n: "Rara", c: "#38a4ff", k: 1.12 }, { n: "\xC9pica", c: "#b65cff", k: 1.25 }, { n: "Legendaria", c: "#ffb52e", k: 1.4 }], COSAS = { vida: { n: "Botiqu\xEDn", max: 3, ms: 2e3 }, escudo: { n: "Poci\xF3n de escudo", max: 3, ms: 1600 }, bomba: { n: "Bomba", max: 4, ms: 0 } }, BOMBA = { radio: 4.2, dano: 58, vuelo: 700, mecha: 500, alc: 15 }, BARRIL = { radio: 4.6, dano: 45 }, rafaga = (w, a, n2) => {
  let R = rng(n2 * 7919 + 13);
  return Array.from({ length: w.perd }, (_, i) => a + (w.perd > 1 ? ((i + 0.5) / w.perd * 2 - 1) * w.abre + (R() - 0.5) * 0.06 : (R() - 0.5) * 2 * w.abre));
}, TORMENTA = [{ espera: 38, cierra: 24, r: 50, dano: 2 }, { espera: 22, cierra: 20, r: 29, dano: 4 }, { espera: 17, cierra: 18, r: 14, dano: 7 }, { espera: 12, cierra: 15, r: 6, dano: 11 }, { espera: 8, cierra: 14, r: 0, dano: 16 }], R0 = 104, zonaEn = (z, now) => {
  let T3 = TORMENTA[Math.min(z.f, TORMENTA.length - 1)], u = Math.max(0, Math.min(1, ((now - z.t0) / 1e3 - T3.espera) / T3.cierra));
  return { x: z.x0 + (z.x1 - z.x0) * u, z: z.z0 + (z.z1 - z.z0) * u, r: z.r0 + (z.r1 - z.r0) * u, u, dano: T3.dano };
}, PODERES = {
  Escudo: { desc: "Tres segundos y medio sin recibir da\xF1o.", ms: 3500, recarga: 22 },
  Portal: { desc: "Salta 11 metros hacia donde apuntas, aunque haya muros.", ms: 0, recarga: 14 },
  Terremoto: { desc: "Golpea, lastima y frena a todos los que tengas cerca.", ms: 0, recarga: 18 },
  "Turbo doble": { desc: "Corres mucho m\xE1s r\xE1pido por cuatro segundos.", ms: 4e3, recarga: 17 },
  Aceite: { desc: "Deja un charco que frena y quema a quien lo pisa.", ms: 0, recarga: 15 },
  Fantasma: { desc: "Invisible cinco segundos, o hasta que dispares.", ms: 5e3, recarga: 20 },
  Rayo: { desc: "Cae un rayo sobre el rival m\xE1s cercano. Se puede esquivar.", ms: 0, recarga: 17 },
  Im\u00E1n: { desc: "Jala hasta ti al rival que tengas en la mira.", ms: 0, recarga: 16 }
}, BANDERA = { herido: 1, escudo: 2, invisible: 4, turbo: 8, lento: 16, usando: 32, recargando: 64, mata: 128 }, velocidad = (f, sarten) => 7.2 * (f & BANDERA.turbo ? 1.5 : 1) * (f & BANDERA.lento ? 0.5 : 1) * (f & BANDERA.usando ? 0.55 : 1) * (sarten ? 1.08 : 1), RODAR = { dist: 4.6, ms: 300, cada: 2300 }, MAPA_MS = 11e3, CAIDA_MS = 2800;

// server/games/royale.ts
var r1 = (x) => Math.round(x * 10) / 10, NIVEL = [null, { ve: 15, reac: 1e3, err: 0.2, duty: 0.45, dano: 0.34 }, { ve: 19, reac: 600, err: 0.13, duty: 0.62, dano: 0.42 }, { ve: 24, reac: 320, err: 0.055, duty: 0.95, dano: 0.62 }], BOLSA = [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 6], rareza = (p) => {
  let u = Math.random();
  for (let i = 0; i < 4; i++) if ((u -= p[i]) < 0) return i;
  return 0;
}, arma = (p) => {
  let w = azar(BOLSA);
  return { w, r: rareza(p), m: ARMAS[w].carga };
}, cosa = () => {
  let u = Math.random();
  return u < 0.4 ? "vida" : u < 0.75 ? "escudo" : "bomba";
}, actual = (j) => j.ar[j.act], idx = (c, pid) => c.s.j.findIndex((x) => x.pid === pid), banderas = (j, now) => (now - j.tDano < 180 ? BANDERA.herido : 0) | (j.inv > now ? BANDERA.escudo : 0) | (j.fant > now ? BANDERA.invisible : 0) | (j.turbo > now ? BANDERA.turbo : 0) | (j.lento > now ? BANDERA.lento : 0) | (j.usa ? BANDERA.usando : 0) | (j.rec ? BANDERA.recargando : 0) | (now - j.visto > 1100 && enMata(j.x, j.z) ? BANDERA.mata : 0), mochila = (j) => ({ k: "inv", ar: j.ar, act: j.act, vida: j.vida, escudo: j.escudo, bomba: j.bomba, listo: j.listo, rec: j.rec, usa: j.usa, usaFin: j.usaFin, sal: j.sal, now: Date.now() }), suelta = (c, l2) => {
  let v = l2.map((x) => ({ ...x, x: r1(x.x), z: r1(x.z), id: ++c.s.nit }));
  c.s.it.push(...v), c.todos({ k: "+", l: v });
}, riega = (x, z, l2) => {
  let a0 = Math.random() * 6.28;
  return l2.map((q, i) => {
    let p = { x: x + Math.cos(a0 + i / l2.length * 6.28) * 1.9, z: z + Math.sin(a0 + i / l2.length * 6.28) * 1.9 };
    return acomoda(p, void 0, 0.5), { ...q, ...p };
  });
}, mueveA = (c, j, x, z, como) => {
  let p = { x, z };
  acomoda(p, c.s.bar);
  let x0 = j.x, z0 = j.z;
  j.x = p.x, j.z = p.z, j.sal++, j.sucio = !0, j.H = [], j.b && (j.b.ruta = []), c.todos({ k: "mueve", i: c.s.j.indexOf(j), x: p.x, z: p.z, x0, z0, sal: j.sal, c: como });
}, muere = (c, v, de, w, now) => {
  let s = c.s, i = s.j.indexOf(v);
  if (!v.vivo) return;
  v.pos = s.j.filter((x) => x.vivo).length, v.vivo = !1, v.hp = 0, v.usa = "";
  let m = de >= 0 && de !== i ? s.j[de] : null;
  m && (m.ks++, c.suma(m.pid, "baj"), m.vivo && (m.hp = Math.min(100, m.hp + 20), m.es = Math.min(100, m.es + 15), m.sucio = !0)), c.todos({ k: "x", i, de: m ? de : -1, w, q: v.pos - 1 });
  let l2 = [...v.ar.filter(Boolean).map((a) => ({ ...a })), ...["vida", "escudo", "bomba"].flatMap((k) => Array.from({ length: Math.min(2, v[k]) }, () => ({ c: k })))];
  l2.length && suelta(c, riega(v.x, v.z, l2));
  let vivos = s.j.filter((x) => x.vivo);
  !s.fin && (vivos.length <= 1 || !vivos.some((x) => !x.bot)) && (s.fin = now + (vivos.length <= 1 ? 2600 : 3800));
}, lastima = (c, v, d, de, w, now, l2) => {
  let s = c.s;
  if (!v.vivo || s.fase !== "juega" || s.fin && s.j.filter((x) => x.vivo).length <= 1) return;
  if (w !== -1 && v.inv > now) {
    l2?.push([s.j.indexOf(v), 0, de, 1]);
    return;
  }
  let q = de >= 0 ? s.j[de] : null;
  q?.bot && (d *= v.bot ? 0.45 : NIVEL[q.bot].dano, v.bot || (v.agr && v.agr[0] !== de && now - v.agr[1] < 1500 ? d *= 0.5 : v.agr = [de, now])), d = Math.max(1, Math.round(d));
  let r = d;
  if (w !== -1 && v.es > 0) {
    let e3 = Math.min(v.es, r);
    v.es -= e3, r -= e3;
  }
  v.hp -= r, v.tDano = now, q && q !== v && (q.dano += d, c.suma(q.pid, "dan", d), v.b && (v.b.rival = de, v.b.visto = now, v.b.pensar = Math.min(v.b.pensar, now + 200)));
  let e2 = [s.j.indexOf(v), d, de, 0];
  l2 ? l2.push(e2) : c.todos({ k: "h", l: [e2] }), v.hp <= 0 && muere(c, v, de, w, now);
}, revienta = (c, x, z, radio, dano, de, w, now, propio = 0.5) => {
  let l2 = [], s = c.s;
  c.todos({ k: "boom", x: r1(x), z: r1(z), r: radio, w });
  let muertos = [];
  for (let v of s.j) v.vivo && Math.hypot(v.x - x, v.z - z) < radio + 0.55 && linea(x, z, v.x, v.z, -0.1) && muertos.push(v);
  for (let v of muertos) {
    let d = Math.hypot(v.x - x, v.z - z);
    lastima(c, v, dano * (1 - 0.5 * Math.max(0, d - 0.8) / radio) * (s.j.indexOf(v) === de ? propio : 1), de, w, now, l2);
  }
  l2.length && c.todos({ k: "h", l: l2 }), crearMapa().barriles.forEach((b, i) => {
    !s.bar[i] && Math.hypot(b.x - x, b.z - z) < radio + 0.5 && barril(c, i, de, now);
  });
}, barril = (c, i, de, now) => {
  if (c.s.bar[i]) return;
  c.s.bar[i] = 1;
  let b = crearMapa().barriles[i];
  c.todos({ k: "bar", i }), revienta(c, b.x, b.z, BARRIL.radio, BARRIL.dano, de, -2, now, 1);
}, dispara = (c, j, a, n2, d, now) => {
  let s = c.s, q = s.j.indexOf(j), sl = actual(j), w = ARMAS[sl?.w ?? 0], r = sl?.r ?? 0;
  if (now < j.tiro + w.cad * (j.bot ? 1 : 0.8) || j.rec || j.roda > now) return !1;
  if (sl && sl.m <= 0)
    return recarga(c, j, now), !1;
  if (j.tiro = now, j.visto = now, j.a = a, j.usa = "", j.fant > now && (j.fant = 0), j.inv = (j.inv > now && !w.vel, j.inv), c.todos({ k: "t", i: q, w: sl?.w ?? 0, r, a: Math.round(a * 1e3) / 1e3, n: n2, d: r1(d) }), !sl) {
    let l2 = [];
    for (let v of [...s.j]) if (v !== j && v.vivo) {
      let dx = v.x - j.x, dz = v.z - j.z, dd = Math.hypot(dx, dz), da = Math.atan2(dx, dz) - a;
      dd < w.alc + 0.55 && (dd < 1 || Math.abs(Math.atan2(Math.sin(da), Math.cos(da))) < w.abre) && linea(j.x, j.z, v.x, v.z) && lastima(c, v, w.dano, q, 0, now, l2);
    }
    return l2.length && c.todos({ k: "h", l: l2 }), crearMapa().barriles.forEach((b, i) => {
      if (!s.bar[i] && Math.hypot(b.x - j.x, b.z - j.z) < 2.4) {
        let da = Math.atan2(b.x - j.x, b.z - j.z) - a;
        Math.cos(da) > 0.5 && barril(c, i, q, now);
      }
    }), !0;
  }
  return sl.m--, rafaga(w, a, n2).forEach((g2, k) => s.bal.push({ q, n: n2, x: j.x + Math.sin(g2) * 0.5, z: j.z + Math.cos(g2) * 0.5, vx: Math.sin(g2) * w.vel, vz: Math.cos(g2) * w.vel, d: w.arco ? Math.max(3, Math.min(w.alc, d || w.alc)) : w.alc, w: sl.w, r, k })), sl.m <= 0 && recarga(c, j, now), !0;
}, recarga = (c, j, now) => {
  let sl = actual(j);
  !sl || j.rec || sl.m >= ARMAS[sl.w].carga || (j.rec = now + ARMAS[sl.w].rec, j.usa = "", c.a(j.pid, mochila(j)));
}, tira = (c, j, a, d, now) => {
  if (!j.bomba || now < j.tiro + 350) return;
  j.bomba--, j.tiro = now, j.visto = now, j.usa = "", d = Math.max(1.5, Math.min(BOMBA.alc, d));
  let p = { x: j.x + Math.sin(a) * d, z: j.z + Math.cos(a) * d };
  acomoda(p, void 0, 0.3), c.s.bom.push({ ...p, q: c.s.j.indexOf(j), t: now + BOMBA.vuelo + BOMBA.mecha }), c.todos({ k: "bom", i: c.s.j.indexOf(j), x: r1(p.x), z: r1(p.z) }), c.a(j.pid, mochila(j));
}, consume = (c, j, k, now) => {
  if (j.usa === k) {
    j.usa = "", c.a(j.pid, mochila(j));
    return;
  }
  k !== "vida" && k !== "escudo" || !j[k] || (k === "vida" ? j.hp : j.es) >= 100 || (j.usa = k, j.rec = 0, j.usaFin = now + COSAS[k].ms, c.a(j.pid, mochila(j)));
}, poder = (c, j, a, now) => {
  let s = c.s, i = s.j.indexOf(j), p = PODERES[j.poder];
  if (!p || now < j.listo) return !1;
  let otros = s.j.filter((v) => v !== j && v.vivo).map((v) => ({ v, d: Math.hypot(v.x - j.x, v.z - j.z), da: Math.abs(Math.atan2(Math.sin(Math.atan2(v.x - j.x, v.z - j.z) - a), Math.cos(Math.atan2(v.x - j.x, v.z - j.z) - a))) })).sort((x, y) => x.d - y.d), ev = (m = {}) => c.todos({ k: "pod", i, p: j.poder, ...m });
  if (j.poder === "Escudo") j.inv = now + p.ms;
  else if (j.poder === "Turbo doble") j.turbo = now + p.ms;
  else if (j.poder === "Fantasma")
    j.fant = now + p.ms;
  else if (j.poder === "Portal") {
    let d = 11, l2 = (q) => {
      let x = j.x + Math.sin(a) * q, z = j.z + Math.cos(a) * q;
      return Math.hypot(x, z) < borde(x, z) - 1.5 && !dentro(x, z, 0.6);
    };
    for (; d > 2 && !l2(d); ) d -= 0.5;
    ev(), mueveA(c, j, j.x + Math.sin(a) * d, j.z + Math.cos(a) * d, "portal");
  } else if (j.poder === "Terremoto") {
    ev({ x: j.x, z: j.z });
    let l2 = [];
    for (let { v, d } of otros) d < 7.5 && (v.lento = now + 2400, lastima(c, v, 20, i, -3, now, l2));
    l2.length && c.todos({ k: "h", l: l2 });
  } else if (j.poder === "Aceite")
    s.char.push({ x: j.x, z: j.z, q: i, fin: now + 13e3 }), ev({ x: r1(j.x), z: r1(j.z) });
  else if (j.poder === "Rayo") {
    let o = otros.find((o2) => o2.d < 23 && !(o2.v.fant > now));
    if (!o)
      return c.a(j.pid, { k: "nota", m: "No hay nadie cerca" }), !1;
    s.ray.push({ x: o.v.x, z: o.v.z, q: i, t: now + 750 }), ev({ x: r1(o.v.x), z: r1(o.v.z) });
  } else if (j.poder === "Im\xE1n") {
    let o = otros.find((o2) => o2.d < 15 && o2.da < 0.45 && !(o2.v.inv > now));
    if (!o)
      return c.a(j.pid, { k: "nota", m: "Apunta a un rival cercano" }), !1;
    ev({ b: s.j.indexOf(o.v) });
    let u = Math.min(1, 2.2 / o.d);
    mueveA(c, o.v, j.x + (o.v.x - j.x) * u, j.z + (o.v.z - j.z) * u, "iman"), o.v.lento = now + 700, lastima(c, o.v, 10, i, -3, now);
  }
  return ["Escudo", "Turbo doble", "Fantasma"].includes(j.poder) && ev(), j.listo = now + p.recarga * 1e3, j.poder !== "Fantasma" && (j.visto = now), c.a(j.pid, mochila(j)), !0;
}, toma = (c, j, it, cambia) => {
  if (it.c) {
    if (j[it.c] >= COSAS[it.c].max) return !1;
    j[it.c]++;
  } else {
    let n2 = { w: it.w, r: it.r, m: it.m }, l2 = j.ar.indexOf(null);
    if (l2 < 0) {
      if (!cambia) return !1;
      l2 = j.act, suelta(c, [{ x: j.x, z: j.z, ...j.ar[l2] }]);
    }
    let vacias = j.ar.every((x) => !x);
    j.ar[l2] = n2, (vacias || cambia) && (j.act = l2), j.rec = 0, n2.m <= 0 && l2 === j.act && recarga(c, j, Date.now());
  }
  return c.s.it.splice(c.s.it.indexOf(it), 1), c.todos({ k: "-", id: it.id, i: c.s.j.indexOf(j) }), c.a(j.pid, mochila(j)), !0;
}, abre4 = (c, j) => {
  let s = c.s, M2 = crearMapa(), a = M2.cofres.findIndex((q, i) => !s.cof[i] && Math.hypot(q.x - j.x, q.z - j.z) < 2.5);
  if (a >= 0)
    return s.cof[a] = 1, c.suma(j.pid, "cof"), c.todos({ k: "cof", i: a, de: s.j.indexOf(j) }), suelta(c, riega(M2.cofres[a].x, M2.cofres[a].z, [arma([0.3, 0.4, 0.24, 0.06]), { c: cosa() }, { c: Math.random() < 0.5 ? "escudo" : cosa() }])), !0;
  let k = s.cajas.findIndex((q) => !q.ab && Date.now() > q.cae && Math.hypot(q.x - j.x, q.z - j.z) < 2.7);
  if (k >= 0) {
    s.cajas[k].ab = !0, c.todos({ k: "caj", i: k });
    let w = azar(BOLSA);
    return suelta(c, riega(s.cajas[k].x, s.cajas[k].z, [{ w: 7, r: 3, m: ARMAS[7].carga }, { w, r: 3, m: ARMAS[w].carga }, { c: "escudo" }, { c: "escudo" }, { c: "vida" }, { c: "bomba" }])), !0;
  }
  let it = s.it.filter((x) => x.w != null).map((x) => ({ x, d: Math.hypot(x.x - j.x, x.z - j.z) })).filter((x) => x.d < 2.3).sort((p, q) => p.d - q.d)[0];
  return it ? toma(c, j, it.x, !0) : !1;
}, sigueZona = (z, now) => {
  let f = z ? z.f + 1 : 0, x0 = z?.x1 ?? 0, z0 = z?.z1 ?? 0, r0 = z?.r1 ?? R0, T3 = TORMENTA[f], r = T3?.r ?? 0, x1 = x0, z1 = z0;
  for (let k = 0; k < 60; k++) {
    let a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * (r0 - r) * (f ? 0.85 : 0.55), x = x0 + Math.cos(a) * d, y = z0 + Math.sin(a) * d;
    if (Math.hypot(x, y) < borde(x, y) - Math.max(8, r * 0.5) && !dentro(x, y, 1)) {
      x1 = x, z1 = y;
      break;
    }
  }
  return { f, t0: now, x0, z0, r0, x1: r1(x1), z1: r1(z1), r1: r };
}, G = 96, CG = 2, aCel = (v) => Math.max(0, Math.min(G - 1, Math.floor((v + G) / CG))), deCel = (i) => i * CG - G + CG / 2, paso = null, rejilla2 = () => {
  if (paso) return paso;
  paso = new Uint8Array(G * G);
  for (let b = 0; b < G; b++) for (let a = 0; a < G; a++) {
    let x = deCel(a), z = deCel(b);
    paso[b * G + a] = +(Math.hypot(x, z) < borde(x, z) - 2 && !dentro(x, z, 0.7));
  }
  return paso;
}, ruta = (x0, z0, x1, z1) => {
  if (linea(x0, z0, x1, z1, 0.6, !1)) return [x1, z1];
  let P = rejilla2(), cerca2 = (x2, z2) => {
    let a = aCel(x2), b = aCel(z2);
    for (let r3 = 0; r3 < 5; r3++) for (let i = -r3; i <= r3; i++) for (let j = -r3; j <= r3; j++) {
      let u = a + i, v = b + j;
      if (u >= 0 && v >= 0 && u < G && v < G && P[v * G + u]) return v * G + u;
    }
    return -1;
  }, s = cerca2(x0, z0), t = cerca2(x1, z1);
  if (s < 0 || t < 0) return [x1, z1];
  let g2 = new Float32Array(G * G).fill(1e9), de = new Int32Array(G * G).fill(-1), hp = [], hk = [], tx = t % G, tz = t / G | 0, H2 = (n2) => {
    let a = Math.abs(n2 % G - tx), b = Math.abs((n2 / G | 0) - tz);
    return Math.max(a, b) + 0.41 * Math.min(a, b);
  }, mete = (n2, k) => {
    let i = hp.length;
    for (hp.push(n2), hk.push(k); i; ) {
      let p = i - 1 >> 1;
      if (hk[p] <= k) break;
      hp[i] = hp[p], hk[i] = hk[p], i = p;
    }
    hp[i] = n2, hk[i] = k;
  }, saca2 = () => {
    let r3 = hp[0], n2 = hp.pop(), k = hk.pop();
    if (hp.length) {
      let i = 0;
      for (; ; ) {
        let c = i * 2 + 1;
        if (c >= hp.length || (c + 1 < hp.length && hk[c + 1] < hk[c] && c++, hk[c] >= k)) break;
        hp[i] = hp[c], hk[i] = hk[c], i = c;
      }
      hp[i] = n2, hk[i] = k;
    }
    return r3;
  };
  g2[s] = 0, mete(s, H2(s));
  let vueltas = 0;
  for (; hp.length && vueltas++ < 6e3; ) {
    let n2 = saca2();
    if (n2 === t) break;
    let a = n2 % G, b = n2 / G | 0;
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (i || j) {
      let u = a + i, v = b + j, m = v * G + u;
      if (u < 0 || v < 0 || u >= G || v >= G || !P[m] || i && j && (!P[b * G + u] || !P[v * G + a])) continue;
      let c = g2[n2] + (i && j ? 1.414 : 1);
      c < g2[m] && (g2[m] = c, de[m] = n2, mete(m, c + H2(m)));
    }
  }
  if (de[t] < 0) return [x1, z1];
  let l2 = [[x1, z1]];
  for (let n2 = t; n2 >= 0 && n2 !== s; n2 = de[n2]) l2.push([deCel(n2 % G), deCel(n2 / G | 0)]);
  l2.reverse();
  let r = [], x = x0, z = z0;
  for (let i = 0; i < l2.length; ) {
    let k = i;
    for (; k + 1 < l2.length && k - i < 12 && linea(x, z, l2[k + 1][0], l2[k + 1][1], 0.6, !1); ) k++;
    r.push(...l2[k]), [x, z] = l2[k], i = k + 1;
  }
  return r;
}, piensa = (c, j, i, now) => {
  let s = c.s, b = j.b, N2 = NIVEL[j.bot], M2 = crearMapa(), Z = zonaEn(s.zona, now), sl = actual(j), T3 = TORMENTA[Math.min(s.zona.f, 4)], armado = j.ar.some(Boolean), falta2 = s.zona.t0 + T3.espera * 1e3 - now;
  b.pensar = now + 260 + Math.random() * 160;
  let rv = -1, md = 1e9;
  s.j.forEach((v2, k) => {
    if (k === i || !v2.vivo) return;
    let d2 = Math.hypot(v2.x - j.x, v2.z - j.z), f = banderas(v2, now), oculto = f & (BANDERA.mata | BANDERA.invisible) && d2 > 3.2;
    if (d2 > N2.ve || oculto || !linea(j.x, j.z, v2.x, v2.z)) return;
    let p = d2 + (k === b.rival ? -4 : 0) + (v2.hp < 40 ? -2 : 0);
    p < md && (md = p, rv = k);
  }), rv >= 0 ? ((rv !== b.rival || now - b.visto > 2500) && (b.dur = now + N2.reac * (0.7 + Math.random() * 0.6)), b.rival = rv, b.visto = now) : (now - b.visto > 3500 || b.rival >= 0 && !s.j[b.rival].vivo) && (b.rival = -1);
  let v = b.rival >= 0 ? s.j[b.rival] : null, d = v ? Math.hypot(v.x - j.x, v.z - j.z) : 99, fuera2 = Math.hypot(j.x - Z.x, j.z - Z.z) > Z.r - 2, lejos2 = Math.hypot(j.x - s.zona.x1, j.z - s.zona.z1) - s.zona.r1, ve = (x, z, tipo) => {
    b.meta && b.tipo === tipo && Math.hypot(b.meta[0] - x, b.meta[1] - z) < 2 && b.ruta.length && now < b.repaso || (b.meta = [x, z], b.tipo = tipo, b.ruta = ruta(j.x, j.z, x, z), b.repaso = now + 3e3 + Math.random() * 1500);
  };
  if (j.ar[0] && j.ar[1] && v) {
    let k = d < 8 ? [3, 2, 1, 4, 6, 7, 5] : d < 17 ? [4, 2, 1, 6, 7, 5, 3] : [5, 4, 6, 1, 7, 2, 3], p0 = k.indexOf(j.ar[0].w), p1 = k.indexOf(j.ar[1].w), q = p0 <= p1 ? 0 : 1;
    q !== j.act && !j.rec && (j.act = q);
  } else !sl && armado && (j.act = j.ar[0] ? 0 : 1);
  if (fuera2 || lejos2 > 0 && falta2 < lejos2 / 6 * 1e3 + 3500) {
    let a = Math.atan2(j.x - s.zona.x1, j.z - s.zona.z1) + (Math.random() - 0.5), r = s.zona.r1 * 0.7 * Math.random();
    (b.tipo !== "zona" || !b.ruta.length) && ve(s.zona.x1 + Math.sin(a) * r, s.zona.z1 + Math.cos(a) * r, "zona"), fuera2 && now > j.listo && ["Turbo doble", "Portal"].includes(j.poder) && b.ruta.length && poder(c, j, Math.atan2(b.ruta[0] - j.x, b.ruta[1] - j.z), now);
    return;
  }
  if ((!v || d > 14 && now - b.visto > 1200) && (j.hp < 60 && j.vida && !j.usa ? consume(c, j, "vida", now) : j.es < 55 && j.escudo && !j.usa ? consume(c, j, "escudo", now) : sl && sl.m < ARMAS[sl.w].carga * 0.5 && recarga(c, j, now)), v && (armado || d < 5)) {
    let w = ARMAS[sl?.w ?? 0], q = sl ? Math.min(w.alc * 0.6, 13) : 1.6;
    if (now > b.dur && now > j.listo && Math.random() < 0.12 * j.bot) {
      let a = Math.atan2(v.x - j.x, v.z - j.z), p = j.poder;
      (p === "Escudo" ? j.hp < 60 : p === "Terremoto" ? d < 7 : p === "Aceite" ? d < 6 : p === "Im\xE1n" ? d < 14 && d > 4 && (sl?.w === 3 || !sl) : p === "Portal" ? j.hp < 35 : p === "Turbo doble" ? j.hp < 45 : p !== "Fantasma" || j.hp < 50) && poder(c, j, p === "Portal" ? a + Math.PI : a, now);
    }
    if (j.bomba && d > 6 && d < 14 && now > b.dur && Math.random() < 0.07 * j.bot && tira(c, j, Math.atan2(v.x - j.x, v.z - j.z) + (Math.random() - 0.5) * N2.err, d, now), j.hp < 30 && j.vida && d > 7 && Math.random() < 0.3 * j.bot) {
      let a = Math.atan2(j.x - v.x, j.z - v.z);
      ve(j.x + Math.sin(a) * 12, j.z + Math.cos(a) * 12, "huye");
      return;
    }
    rv < 0 || d > q * 1.35 ? ve(v.x, v.z, "caza") : (b.tipo !== "pelea" && (b.ruta = []), b.tipo = "pelea");
    return;
  }
  (b.tipo === "pelea" || b.tipo === "caza") && (b.ruta = [], b.tipo = "");
  let rng2 = armado ? 26 : 70, quiere = (x) => x.c ? j[x.c] < COSAS[x.c].max : !j.ar[0] || !j.ar[1], m = 1e9, o = null;
  for (let x of s.it) {
    let e2 = Math.hypot(x.x - j.x, x.z - j.z) * (x.w != null && !armado ? 0.7 : 1);
    e2 < rng2 && e2 < m && quiere(x) && Math.hypot(x.x - s.zona.x1, x.z - s.zona.z1) < s.zona.r1 + (falta2 > 14e3 ? 30 : 2) && (m = e2, o = [x.x, x.z, "botin"]);
  }
  if (M2.cofres.forEach((x, k) => {
    let e2 = Math.hypot(x.x - j.x, x.z - j.z);
    !s.cof[k] && e2 < rng2 && e2 < m && Math.hypot(x.x - s.zona.x1, x.z - s.zona.z1) < s.zona.r1 + (falta2 > 14e3 ? 30 : 2) && (m = e2, o = [x.x, x.z, "cofre"]);
  }), s.cajas.forEach((x) => {
    let e2 = Math.hypot(x.x - j.x, x.z - j.z);
    !x.ab && e2 < 40 && e2 * 0.6 < m && (m = e2 * 0.6, o = [x.x, x.z, "cofre"]);
  }), o) {
    o[2] === "cofre" && m < 2.4 ? abre4(c, j) : ve(...o);
    return;
  }
  if (!b.ruta.length || b.tipo !== "pasea") {
    let a = Math.random() * 6.28, r = Math.max(3, s.zona.r1 * 0.8) * Math.sqrt(Math.random()), x = s.zona.x1 + Math.cos(a) * r, z = s.zona.z1 + Math.sin(a) * r;
    if (Math.random() < 0.35) {
      let mt = M2.matas.filter((q) => Math.hypot(q.x - s.zona.x1, q.z - s.zona.z1) < s.zona.r1);
      if (mt.length) {
        let q = azar(mt);
        x = q.x, z = q.z;
      }
    }
    ve(x, z, "pasea");
  }
}, mueveBot = (c, j, i, dt, now) => {
  let s = c.s, b = j.b, N2 = NIVEL[j.bot];
  now > b.pensar && piensa(c, j, i, now);
  let dx = 0, dz = 0, v = b.rival >= 0 ? s.j[b.rival] : null, d = v ? Math.hypot(v.x - j.x, v.z - j.z) : 99;
  for (; b.ruta.length && Math.hypot(b.ruta[0] - j.x, b.ruta[1] - j.z) < (b.ruta.length > 2 ? 0.9 : 0.7); ) b.ruta.splice(0, 2);
  if (b.ruta.length) {
    let l2 = Math.hypot(b.ruta[0] - j.x, b.ruta[1] - j.z);
    dx = (b.ruta[0] - j.x) / l2, dz = (b.ruta[1] - j.z) / l2;
  } else if (b.tipo === "pelea" && v && d > 0.01) {
    now > b.tLado && (b.tLado = now + 500 + Math.random() * 1100, b.lado = Math.random() < 0.5 ? -1 : 1, Math.random() < 0.2 && (b.lado = 0));
    let sl = actual(j), q = sl ? Math.min(ARMAS[sl.w].alc * 0.55, 12) : 1.4, ux = (v.x - j.x) / d, uz = (v.z - j.z) / d, k2 = d > q + 1 ? 1 : d < q - 2 ? -1 : 0, ld = sl ? b.lado : 0;
    dx = ux * k2 + uz * ld, dz = uz * k2 - ux * ld;
    let l2 = Math.hypot(dx, dz);
    l2 && (dx /= l2, dz /= l2);
  } else b.tipo !== "pelea" && (b.pensar = Math.min(b.pensar, now + 50));
  let f = banderas(j, now), k = velocidad(f, !actual(j)) * (j.bot === 1 ? 0.86 : 0.95) * dt;
  if (j.x += dx * k, j.z += dz * k, acomoda(j, s.bar), (dx || dz) && (j.sucio = !0), b.trabado += dt, b.trabado > 0.8) {
    if ((dx || dz) && Math.hypot(j.x - b.px, j.z - b.pz) < 0.5) {
      b.ruta = [], b.meta = null;
      let a2 = Math.random() * 6.28;
      b.tipo !== "pelea" && (b.ruta = [j.x + Math.sin(a2) * 3, j.z + Math.cos(a2) * 3], b.repaso = 0, b.pensar = now + 500);
    }
    b.trabado = 0, b.px = j.x, b.pz = j.z;
  }
  let a = dx || dz ? Math.atan2(dx, dz) : j.a;
  if (v?.vivo && now - b.visto < 700 && d < N2.ve + 4) {
    let sl = actual(j), w = ARMAS[sl?.w ?? 0], tv = w.vel ? d / w.vel : 0, vx = v.H.length > 6 ? (v.x - v.H[1]) / Math.max(0.05, (now - v.H[0]) / 1e3) : 0, vz = v.H.length > 6 ? (v.z - v.H[2]) / Math.max(0.05, (now - v.H[0]) / 1e3) : 0, pre = j.bot / 3;
    Math.random() < dt * 4 && (b.err = (Math.random() - 0.5) * 2 * N2.err), a = Math.atan2(v.x + vx * tv * pre - j.x, v.z + vz * tv * pre - j.z) + b.err, j.sucio = !0, now > b.dur && d < w.alc + 0.4 && !j.usa && Math.random() < N2.duty * dt * 14 && linea(j.x, j.z, v.x, v.z) && (j.a = a, dispara(c, j, a, Math.random() * 1e6 | 0, d, now));
  } else if (b.tipo === "botin" || b.tipo === "cofre") for (let q = 0, B = crearMapa().barriles; q < B.length; q++) !s.bar[q] && Math.hypot(B[q].x - j.x, B[q].z - j.z) < 1.5 && (b.pensar = now);
  let da = Math.atan2(Math.sin(a - j.a), Math.cos(a - j.a));
  j.a += da * Math.min(1, dt * 14);
}, acaba3 = (c) => {
  let s = c.s;
  if (s.acabo) return;
  s.acabo = !0, s.fase = "fin", s.j.filter((x) => x.vivo).sort((a, b) => b.hp + b.es + b.ks * 20 - a.hp - a.es - a.ks * 20).forEach((x, i) => x.pos = i + 1), c.fin(s.j.filter((x) => c.jug.some((q) => q.pid === x.pid)).map((x) => ({ pid: x.pid, pos: x.pos, pts: x.ks, gano: x.pos === 1, mejor: x.ks })));
}, royale = {
  crear(jug, _op, now) {
    let M2 = crearMapa(), usados = [], j = jug.map((q) => {
      let p = PILOTOS.find((x) => x.id === q.eq.piloto) ?? PILOTOS[0], sitio = M2.sueltos[0];
      for (let k = 0; k < 40; k++) {
        let i = Math.floor(Math.random() * M2.sueltos.length);
        if (sitio = M2.sueltos[i], !usados.some((u) => Math.hypot(M2.sueltos[u].x - sitio.x, M2.sueltos[u].z - sitio.z) < 15)) {
          usados.push(i);
          break;
        }
      }
      return { pid: q.pid, nombre: q.nombre, bot: q.bot, pil: p.id, poder: p.poder, x: sitio.x, z: sitio.z, a: 0, hp: 100, es: 0, ar: [null, null], act: 0, tiro: 0, rec: 0, usa: "", usaFin: 0, vida: 0, escudo: 0, bomba: 0, listo: 0, inv: 0, turbo: 0, lento: 0, fant: 0, visto: 0, sal: 0, pres: 1, tm: 0, roda: 0, vivo: !0, pos: 0, ks: 0, dano: 0, H: [], lag: 180, pin: !1, ult: 0, tDano: 0, sucio: !0, b: q.bot ? { ruta: [], meta: null, tipo: "", pensar: 0, repaso: 0, rival: -1, visto: 0, lado: 1, tLado: 0, err: 0, trabado: 0, px: 0, pz: 0, dur: 0 } : null };
    }), nit = 0, it = M2.sueltos.filter(() => Math.random() < 0.8).map((p) => ({ id: ++nit, x: r1(p.x), z: r1(p.z), ...Math.random() < 0.62 ? arma([0.6, 0.3, 0.09, 0.01]) : { c: cosa() } }));
    return { fase: "mapa", t: now + MAPA_MS, ini: 0, j, bal: [], cof: M2.cofres.map(() => 0), bar: M2.barriles.map(() => 0), it, nit, zona: { ...sigueZona(null, now), t0: now + MAPA_MS + CAIDA_MS }, char: [], bom: [], ray: [], cajas: [], ult: now, quema: 0, fin: 0, acabo: !1 };
  },
  msg(c, pid, m, now) {
    let s = c.s, i = idx(c, pid), j = s.j[i];
    if (!j || !j.vivo || s.acabo) return;
    let num = (x) => typeof x == "number" && Number.isFinite(x);
    if (m.k === "pin") {
      if (s.fase === "mapa" && num(m.x) && num(m.z)) {
        let p = { x: m.x, z: m.z }, d = Math.hypot(p.x, p.z), b = borde(p.x, p.z) - 5;
        d > b && (p.x *= b / d, p.z *= b / d), acomoda(p, s.bar), j.x = p.x, j.z = p.z, j.pin = !0, c.todos({ k: "pin", i, x: r1(j.x), z: r1(j.z) });
      }
      return;
    }
    if (s.fase === "juega")
      switch (m.k) {
        case "m": {
          if (!num(m.x) || !num(m.z) || !num(m.a) || m.s !== j.sal) return;
          let dt = Math.min(0.6, (now - (j.tm || now - 50)) / 1e3);
          j.tm = now, j.a = m.a, num(m.l) && (j.lag = Math.max(60, Math.min(380, m.l))), j.sucio = !0;
          let tope = velocidad(banderas(j, now), !actual(j)) * 1.12 * dt + j.pres, dx = m.x - j.x, dz = m.z - j.z, d = Math.hypot(dx, dz), k = d > tope ? tope / d : 1;
          j.pres = Math.min(1.4, tope - d * k), j.x += dx * k, j.z += dz * k;
          let p = { x: j.x, z: j.z };
          acomoda(p, s.bar);
          let e2 = Math.hypot(p.x - m.x, p.z - m.z);
          j.x = p.x, j.z = p.z, e2 > 1.6 && mueveA(c, j, j.x, j.z, "corrige");
          return;
        }
        case "f":
          num(m.a) && dispara(c, j, m.a, m.n | 0, num(m.d) ? m.d : 0, now);
          return;
        case "r":
          return recarga(c, j, now);
        case "b":
          num(m.a) && num(m.d) && tira(c, j, m.a, m.d, now);
          return;
        case "usa":
          return consume(c, j, m.c, now);
        case "pod":
          num(m.a) && poder(c, j, m.a, now);
          return;
        case "arma":
          if ((m.n === 0 || m.n === 1) && m.n !== j.act) {
            j.act = m.n, j.rec = 0, j.usa = "", j.tiro = Math.max(j.tiro, now - 150);
            let sl = actual(j);
            sl && sl.m <= 0 && recarga(c, j, now), c.a(pid, mochila(j));
          }
          return;
        case "e":
          abre4(c, j);
          return;
        case "roda":
          now > j.ult + RODAR.cada * 0.93 && (j.ult = now, j.roda = now + RODAR.ms, j.pres += RODAR.dist, j.usa = "", c.todos({ k: "roda", i }));
          return;
      }
  },
  tick(c, now) {
    let s = c.s, M2 = crearMapa();
    if (s.acabo) return;
    let dt = Math.min(0.2, (now - s.ult) / 1e3);
    if (s.ult = now, s.fase === "mapa") {
      s.j.forEach((j, i) => {
        if (j.bot && !j.pin && Math.random() < dt * 0.35) {
          let l2 = azar(LUGARES), p = { x: l2.x + (Math.random() - 0.5) * l2.r * 1.7, z: l2.z + (Math.random() - 0.5) * l2.r * 1.7 };
          if (s.j.filter((o) => o !== j && o.pin && Math.hypot(o.x - p.x, o.z - p.z) < (o.bot ? 11 : 19)).length) return;
          acomoda(p, s.bar), j.x = p.x, j.z = p.z, j.pin = !0, c.todos({ k: "pin", i, x: r1(p.x), z: r1(p.z) });
        }
      }), now > s.t && (s.fase = "caida", s.t = now + CAIDA_MS, c.todos({ k: "cae", ms: CAIDA_MS, p: s.j.map((j) => [r1(j.x), r1(j.z)]) }));
      return;
    }
    if (s.fase === "caida") {
      if (now < s.t) return;
      s.fase = "juega", s.ini = now;
      for (let j of s.j) j.inv = now + 3e3;
      s.zona.t0 = now, c.todos({ k: "ya", z: { ...s.zona, t0: 0 } });
    }
    let T3 = TORMENTA[s.zona.f];
    if (now > s.zona.t0 + (T3.espera + T3.cierra) * 1e3 && s.zona.f < TORMENTA.length - 1 && (s.zona = sigueZona(s.zona, now), c.todos({ k: "zona", z: { ...s.zona, t0: 0 } }), s.zona.f === 1 || s.zona.f === 2))
      for (let k = 0; k < 80; k++) {
        let a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * s.zona.r1 * 0.85, x = s.zona.x1 + Math.cos(a) * d, z = s.zona.z1 + Math.sin(a) * d;
        if (Math.hypot(x, z) < borde(x, z) - 6 && !dentro(x, z, 1.4)) {
          s.cajas.push({ x: r1(x), z: r1(z), cae: now + 9e3, ab: !1 }), c.todos({ k: "caja", x: r1(x), z: r1(z), ms: 9e3 });
          break;
        }
      }
    let Z = zonaEn(s.zona, now);
    if (now - s.quema > 1e3) {
      s.quema = now;
      for (let j of [...s.j]) j.vivo && Math.hypot(j.x - Z.x, j.z - Z.z) > Z.r && lastima(c, j, Z.dano, -1, -1, now);
      s.char = s.char.filter((q) => q.fin > now);
      for (let q of s.char) s.j.forEach((j, i) => {
        i !== q.q && j.vivo && Math.hypot(j.x - q.x, j.z - q.z) < 3.4 && lastima(c, j, 6, q.q, -3, now);
      });
    }
    s.j.forEach((j, i) => {
      if (!j.vivo || (j.b && mueveBot(c, j, i, dt, now), !j.vivo)) return;
      j.H.push(now, j.x, j.z), j.H.length > 27 && j.H.splice(0, j.H.length - 27);
      let sl = actual(j);
      if (j.rec && now >= j.rec && (j.rec = 0, sl && (sl.m = ARMAS[sl.w].carga), c.a(j.pid, mochila(j))), j.usa && now >= j.usaFin) {
        let k = j.usa;
        j[k]--, k === "vida" ? j.hp = Math.min(100, j.hp + 50) : j.es = Math.min(100, j.es + 50), j.usa = "", j.sucio = !0, c.todos({ k: "cura", i, c: k }), c.a(j.pid, mochila(j));
      }
      for (let q of s.char) q.q !== i && Math.hypot(j.x - q.x, j.z - q.z) < 3.4 && (j.lento = Math.max(j.lento, now + 300));
      for (let it of s.it) if (Math.abs(it.x - j.x) < 1.3 && Math.abs(it.z - j.z) < 1.3 && toma(c, j, it, !1)) break;
    });
    let hs = [], fuera2 = [];
    for (let b = s.bal.length; b--; ) {
      let q = s.bal[b], w = ARMAS[q.w], v = w.vel * dt, n2 = Math.max(1, Math.ceil(v / 0.4)), dq = s.j[q.q], dano = w.dano * RAREZAS[q.r].k, muerta = !1;
      for (let k = 0; k < n2 && !muerta; k++) {
        if (q.x += q.vx * dt / n2, q.z += q.vz * dt / n2, q.d -= v / n2, !w.arco) {
          for (let i of s.j.keys()) {
            let t = s.j[i];
            if (i === q.q || !t.vivo || t.roda > now) continue;
            let x = t.x, z = t.z;
            if (!dq.bot) {
              let tq = now - dq.lag;
              for (let h = t.H.length - 3; h >= 0; h -= 3) if (t.H[h] <= tq || h === 0) {
                if (x = t.H[h + 1], z = t.H[h + 2], h + 5 < t.H.length) {
                  let u = Math.max(0, Math.min(1, (tq - t.H[h]) / Math.max(1, t.H[h + 3] - t.H[h])));
                  x += (t.H[h + 4] - x) * u, z += (t.H[h + 5] - z) * u;
                }
                break;
              }
            }
            if (Math.hypot(x - q.x, z - q.z) < 0.55 + 0.28) {
              muerta = !0, fuera2.push([q.q, q.n, q.k]), w.radio || lastima(c, t, dano, q.q, q.w, now, hs);
              break;
            }
          }
          if (!muerta) {
            let i = M2.barriles.findIndex((x, i2) => !s.bar[i2] && Math.hypot(x.x - q.x, x.z - q.z) < 0.85);
            i >= 0 && (muerta = !0, fuera2.push([q.q, q.n, q.k]), barril(c, i, q.q, now));
          }
          !muerta && dentro(q.x, q.z, 0.04, !0) && (muerta = !0, q.x -= q.vx * 0.012, q.z -= q.vz * 0.012);
        }
        q.d <= 0 && (muerta = !0);
      }
      muerta && (s.bal.splice(b, 1), w.radio && revienta(c, q.x, q.z, w.radio, dano, q.q, q.w, now, 0.35));
    }
    hs.length && c.todos({ k: "h", l: hs }), fuera2.length && c.todos({ k: "fb", l: fuera2 });
    for (let i = s.bom.length; i--; ) if (now > s.bom[i].t) {
      let q = s.bom.splice(i, 1)[0];
      revienta(c, q.x, q.z, BOMBA.radio, BOMBA.dano, q.q, -4, now, 0.6);
    }
    for (let i = s.ray.length; i--; ) if (now > s.ray[i].t) {
      let q = s.ray.splice(i, 1)[0], l2 = [];
      c.todos({ k: "rayo", x: q.x, z: q.z }), s.j.forEach((v, k) => {
        k !== q.q && v.vivo && Math.hypot(v.x - q.x, v.z - q.z) < 2.6 && lastima(c, v, 36, q.q, -3, now, l2);
      }), l2.length && c.todos({ k: "h", l: l2 });
    }
    c.todos({ k: "e", j: s.j.flatMap((j, i) => j.vivo ? [[i, Math.round(j.x * 50), Math.round(j.z * 50), Math.round(j.a * 100), banderas(j, now), Math.ceil(j.hp), Math.ceil(j.es), (actual(j)?.w ?? 0) * 4 + (actual(j)?.r ?? 0)]] : []) });
    let vivos = s.j.filter((x) => x.vivo);
    !s.fin && (vivos.length <= 1 || !vivos.some((x) => !x.bot)) && (s.fin = now + 2600), (s.fin && now > s.fin || now > s.ini + 3e5) && acaba3(c);
  },
  sale(c, pid, now) {
    let j = c.s.j.find((x) => x.pid === pid);
    j?.vivo && muere(c, j, -1, -5, now);
  },
  vista(c, pid, now) {
    let s = c.s, i = pid ? idx(c, pid) : -1, y = s.j[i];
    return { fase: s.fase, falta: s.fase === "juega" || s.fase === "fin" ? 0 : s.t - now, now, j: s.j.map((j) => ({ pid: j.pid, nombre: j.nombre, bot: j.bot, pil: j.pil, x: j.x, z: j.z, a: j.a, hp: j.hp, es: j.es, vivo: j.vivo, ks: j.ks, pin: j.pin, pos: j.pos, w: (actual(j)?.w ?? 0) * 4 + (actual(j)?.r ?? 0) })), it: s.it, cof: s.cof, bar: s.bar, zona: { ...s.zona, t0: s.zona.t0 - now }, cajas: s.cajas.map((q) => ({ ...q, cae: q.cae - now })), char: s.char.map((q) => ({ ...q, fin: q.fin - now })), yo: i, inv: y ? mochila(y) : null, dano: y?.dano ?? 0 };
  }
};

// shared/fisica.ts
var rot = (r = [0, 0, 0]) => {
  let [cy, sy, cx, sx, cz, sz] = [Math.cos(r[0]), Math.sin(r[0]), Math.cos(r[1]), Math.sin(r[1]), Math.cos(r[2]), Math.sin(r[2])];
  return [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, cx * sz, cx * cz, -sx, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx];
}, eje = (e2, a) => {
  let c = Math.cos(a), s = Math.sin(a);
  return e2 === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : e2 === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1];
}, por = (a, b) => {
  let r = new Array(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
  return r;
}, ap = (R, x, y, z) => [R[0] * x + R[1] * y + R[2] * z, R[3] * x + R[4] * y + R[5] * z, R[6] * x + R[7] * y + R[8] * z], armar = (l2) => l2.map((s) => {
  let R02 = rot(s.r);
  return { s, R0: R02, rad: s.t === "caja" ? Math.hypot(...s.m) : Math.hypot(s.m[0], s.m[1]), t: NaN, pose: { c: [...s.p], R: R02, v: [0, 0, 0], w: [0, 0, 0], piv: [...s.p] } };
}), posa = (q, t) => {
  let m = q.s.mov;
  if (!m || q.t === t) return q.pose;
  q.t = t;
  let P = q.pose, s = q.s, dx = 0, dy = 0, dz = 0;
  if (P.v = [0, 0, 0], P.w = [0, 0, 0], m.d) {
    let T3 = m.T ?? 4, k, kv;
    if (m.ida) {
      let u = t / T3 + (m.f ?? 0);
      k = u - Math.floor(u), kv = 1 / T3;
    } else {
      let a = t / T3 * 6.283185307 + (m.f ?? 0) * 6.283185307;
      k = Math.sin(a), kv = Math.cos(a) * 6.283185307 / T3;
    }
    dx = m.d[0] * k, dy = m.d[1] * k, dz = m.d[2] * k, P.v = [m.d[0] * kv, m.d[1] * kv, m.d[2] * kv];
  }
  let o = m.o ?? s.p;
  if (P.piv = [o[0] + dx, o[1] + dy, o[2] + dz], m.eje !== void 0) {
    let a, va;
    if (m.A !== void 0) {
      let f = (t / (m.T ?? 3) + (m.f ?? 0)) * 6.283185307;
      a = m.A * Math.sin(f), va = m.A * Math.cos(f) * 6.283185307 / (m.T ?? 3);
    } else
      a = (m.w ?? 1) * t + (m.f ?? 0) * 6.283185307, va = m.w ?? 1;
    let E = eje(m.eje, a), v = ap(E, s.p[0] - o[0], s.p[1] - o[1], s.p[2] - o[2]);
    P.c = [P.piv[0] + v[0], P.piv[1] + v[1], P.piv[2] + v[2]], P.R = por(E, q.R0), P.w[m.eje] = va;
  } else P.c = [s.p[0] + dx, s.p[1] + dy, s.p[2] + dz];
  return P;
}, toca = (q, x, y, z, r) => {
  let P = q.pose, a = x - P.c[0], b = y - P.c[1], c = z - P.c[2], L3 = q.rad + r;
  if (a * a + b * b + c * c > L3 * L3) return null;
  let R = P.R, m = q.s.m, lx = R[0] * a + R[3] * b + R[6] * c, ly = R[1] * a + R[4] * b + R[7] * c, lz = R[2] * a + R[5] * b + R[8] * c, nx = 0, ny = 0, nz = 0, d;
  if (q.s.t === "caja") {
    let ex = Math.max(-m[0], Math.min(m[0], lx)), ey = Math.max(-m[1], Math.min(m[1], ly)), ez = Math.max(-m[2], Math.min(m[2], lz)), h = Math.hypot(lx - ex, ly - ey, lz - ez);
    if (h > r) return null;
    if (h > 1e-7)
      nx = (lx - ex) / h, ny = (ly - ey) / h, nz = (lz - ez) / h, d = r - h;
    else {
      let px = m[0] - Math.abs(lx), py = m[1] - Math.abs(ly), pz = m[2] - Math.abs(lz);
      py <= px && py <= pz ? (ny = ly < 0 ? -1 : 1, d = py + r) : px <= pz ? (nx = lx < 0 ? -1 : 1, d = px + r) : (nz = lz < 0 ? -1 : 1, d = pz + r);
    }
  } else {
    let h0 = Math.hypot(lx, lz), k = h0 > m[0] ? m[0] / h0 : 1, ex = lx * k, ez = lz * k, ey = Math.max(-m[1], Math.min(m[1], ly)), h = Math.hypot(lx - ex, ly - ey, lz - ez);
    if (h > r) return null;
    if (h > 1e-7)
      nx = (lx - ex) / h, ny = (ly - ey) / h, nz = (lz - ez) / h, d = r - h;
    else {
      let pr = m[0] - h0, py = m[1] - Math.abs(ly);
      if (py <= pr)
        ny = ly < 0 ? -1 : 1, d = py + r;
      else {
        let w = h0 || 1;
        nx = lx / w || 1, nz = lz / w, d = pr + r;
      }
    }
  }
  let n2 = ap(R, nx, ny, nz), v = P.v;
  if (q.s.mov) {
    let gx = x - n2[0] * (r - d) - P.piv[0], gy = y - n2[1] * (r - d) - P.piv[1], gz = z - n2[2] * (r - d) - P.piv[2], w = P.w;
    v = [P.v[0] + w[1] * gz - w[2] * gy, P.v[1] + w[2] * gx - w[0] * gz, P.v[2] + w[0] * gy - w[1] * gx];
  }
  return { n: n2, d, v, s: q.s };
};
var nuevoCuerpo = (x, y, z) => ({ x, y, z, vx: 0, vy: 0, vz: 0, a: 0, piso: !1, aire: 0, tumbo: 0, clava: 0, espera: 0, pisa: -1, inmune: 0, bx: 0, bz: 0 }), pasoCuerpo = (c, o, L3, t, dt, viva) => {
  let ev = {};
  c.tumbo = Math.max(0, c.tumbo - dt), c.clava = Math.max(0, c.clava - dt), c.espera = Math.max(0, c.espera - dt), c.inmune = Math.max(0, c.inmune - dt);
  let mx = o.x, mz = o.z, l2 = Math.hypot(mx, mz);
  l2 > 1 && (mx /= l2, mz /= l2);
  let libre = c.tumbo <= 0 && c.clava <= 0;
  if (libre && l2 > 0.1) {
    let q = Math.atan2(mx, mz), d = Math.atan2(Math.sin(q - c.a), Math.cos(q - c.a));
    c.a += d * Math.min(1, dt * 14);
  }
  let px = c.piso ? c.bx : 0, pz = c.piso ? c.bz : 0, ac = (libre ? c.piso ? 62 : 26 : c.piso ? 9 : 1.5) * dt, tx = libre ? mx * 7.6 + px : px, tz = libre ? mz * 7.6 + pz : pz, ex = tx - c.vx, ez = tz - c.vz, e2 = Math.hypot(ex, ez);
  if (c.piso || l2 > 0.1 || !libre) {
    let k = e2 > ac ? ac / e2 : 1;
    c.vx += ex * k, c.vz += ez * k;
  } else
    c.vx *= 1 - dt * 1.2, c.vz *= 1 - dt * 1.2;
  if (o.salta && libre && c.aire < 0.1 && c.vy < 4 && (c.vy = 9.4, c.piso = !1, c.aire = 1, ev.salto = !0), o.clava && libre && c.espera <= 0) {
    let s = Math.sin(c.a), k = Math.cos(c.a);
    c.vx = s * 11.5, c.vz = k * 11.5, c.vy = c.aire > 0.1 ? Math.max(c.vy, 2.5) : 4.6, c.clava = 0.62, c.espera = 1.25, c.piso = !1, c.aire = 1, ev.clavado = !0;
  }
  c.vy -= 24 * dt, c.vy = Math.max(c.vy, -32);
  let cae = c.vy;
  c.x += c.vx * dt, c.y += c.vy * dt, c.z += c.vz * dt, c.aire += dt;
  let piso = !1;
  c.pisa = -1, c.bx = c.bz = 0;
  for (let q of L3)
    if (!(Math.abs(q.s.p[2] - c.z) > q.rad + 14 || viva && !viva(q.s)) && (posa(q, t), !(Math.abs(q.pose.c[2] - c.z) > q.rad + 1.2 || Math.abs(q.pose.c[0] - c.x) > q.rad + 1.2)))
      for (let h of [0.5, 1.15]) {
        let k = toca(q, c.x, c.y + h, c.z, 0.5);
        if (!k || q.s.golpe && c.inmune > 0 && k.n[1] < 0.75) continue;
        c.x += k.n[0] * k.d, c.y += k.n[1] * k.d, c.z += k.n[2] * k.d;
        let rx = c.vx - k.v[0], ry = c.vy - k.v[1], rz = c.vz - k.v[2], vn = rx * k.n[0] + ry * k.n[1] + rz * k.n[2], hv = Math.hypot(k.v[0], k.v[1], k.v[2]);
        if (k.s.golpe && k.n[1] < 0.75 && c.inmune <= 0 && hv > 1.2) {
          let g2 = k.s.golpe, u = k.v[0] / hv, w = k.v[2] / hv;
          c.vx = u * g2 + k.n[0] * g2 * 0.45, c.vz = w * g2 + k.n[2] * g2 * 0.45, c.vy = 4 + g2 * 0.32, c.tumbo = 0.85, c.clava = 0, c.inmune = 1.1, c.piso = !1, ev.golpe = g2;
          continue;
        }
        if (k.s.salto && k.n[1] > 0.6) {
          c.vy = k.s.salto, c.aire = 1, ev.trampolin = !0;
          continue;
        }
        vn < 0 && (c.vx -= vn * k.n[0], c.vy -= vn * k.n[1], c.vz -= vn * k.n[2]), k.n[1] > 0.62 && h === 0.5 && (piso = !0, c.pisa = k.s.id ?? -1, c.bx = k.v[0], c.bz = k.v[2], c.aire > 0.25 && (ev.cae = -cae), c.aire = 0);
      }
  return c.piso = piso, ev;
};
var nuevaBola = (p, v, t, est = 0) => ({ x: p[0], y: p[1], z: p[2], vx: v[0], vy: v[1], vz: v[2], t, quieta: 0, dentro: !1, agua: !1, est, tubo: 0, choque: 0, piso: !0 }), DT_BOLA = 0.008333333333333333, pasoBola = (b, H2, L3, t0) => {
  let dt = DT_BOLA;
  b.t += dt, b.choque = 0, b.tubo = Math.max(0, b.tubo - dt), b.vy -= 15 * dt, b.x += b.vx * dt, b.y += b.vy * dt, b.z += b.vz * dt;
  let suelo = null;
  for (let i = 0; i < 2; i++) for (let q of L3) {
    if (i && !q.pose) continue;
    posa(q, b.t);
    let k = toca(q, b.x, b.y, b.z, 0.17);
    if (!k || k.d < 1e-6) continue;
    b.x += k.n[0] * k.d, b.y += k.n[1] * k.d, b.z += k.n[2] * k.d;
    let vn = (b.vx - k.v[0]) * k.n[0] + (b.vy - k.v[1]) * k.n[1] + (b.vz - k.v[2]) * k.n[2], arriba = k.n[1] > 0.6;
    if (vn < 0) {
      let e2 = k.s.b ?? (arriba ? 0.42 : 0.72);
      if (arriba && vn > -1.1 && (e2 = 0), b.vx -= (1 + e2) * vn * k.n[0], b.vy -= (1 + e2) * vn * k.n[1], b.vz -= (1 + e2) * vn * k.n[2], !arriba && (b.choque = Math.max(b.choque, -vn), (k.s.b ?? 0) > 1)) {
        let h = Math.hypot(b.vx, b.vz), m = Math.max(5.5, Math.min(12, h));
        h > 0.01 && (b.vx *= m / h, b.vz *= m / h);
      }
    }
    arriba && (suelo = k);
  }
  if (b.piso = !!suelo, suelo) {
    let rx = b.vx - suelo.v[0], rz = b.vz - suelo.v[2], v2 = Math.hypot(rx, rz), f = (1.15 + v2 * 0.34) * (suelo.s.freno ?? 1) * dt, k = v2 > f ? 1 - f / v2 : 0;
    b.vx = suelo.v[0] + rx * k, b.vz = suelo.v[2] + rz * k;
  }
  for (let z of H2.zonas) if (Math.abs(b.x - z.p[0]) < z.m[0] && Math.abs(b.y - z.p[1]) < z.m[1] && Math.abs(b.z - z.p[2]) < z.m[2]) {
    if (z.t === "turbo")
      b.vx += z.d[0] * 34 * dt, b.vz += z.d[2] * 34 * dt;
    else if (b.tubo <= 0) {
      let v2 = z.v ?? 6;
      [b.x, b.y, b.z] = z.sal, b.vx = z.d[0] * v2, b.vy = z.d[1] * v2, b.vz = z.d[2] * v2, b.tubo = 0.6;
    }
  }
  H2.est.forEach((e2, i) => {
    !(b.est & 1 << i) && Math.hypot(b.x - e2[0], b.y - e2[1], b.z - e2[2]) < 0.62 && (b.est |= 1 << i);
  });
  let dx = H2.copa[0] - b.x, dz = H2.copa[2] - b.z, dc = Math.hypot(dx, dz), v = Math.hypot(b.vx, b.vz);
  if (Math.abs(b.y - H2.copa[1] - 0.17) < 0.3) {
    if (dc < 0.36 * 0.78 && v < 8.5)
      return b.dentro = !0, !0;
    dc < 0.36 * 1.9 && v < 7 && (b.vx += dx / dc * 13 * dt, b.vz += dz / dc * 13 * dt);
  }
  if (b.y < H2.fondo)
    return b.agua = !0, !0;
  let vs = Math.hypot(b.vx, b.vy, b.vz);
  return b.quieta = suelo && suelo.n[1] > 0.985 && !suelo.s.mov && v < 0.09 && vs < 0.4 ? b.quieta + dt : 0, b.quieta > 0.12 || b.t - t0 > 16;
}, simula = (H2, L3, p, v, t0, est = 0) => {
  let b = nuevaBola(p, v, t0, est);
  for (; !pasoBola(b, H2, L3, t0); ) ;
  return b;
};

// shared/pistas.ts
var azarDe = (n2) => () => {
  n2 = n2 + 1831565813 | 0;
  let t = Math.imul(n2 ^ n2 >>> 15, 1 | n2);
  return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
}, carrera = (id, nombre, pista2, tema, semilla, tramos) => {
  let R = azarDe(semilla), sol = [], ruta2 = [], check = [], est = [], arcos = [], z = 0, y = 0, col = 0, pon = (s) => (sol.push(s), sol.length - 1), piso = (w, l2, x = 0, z0 = z, yy = y, mat = "p" + col % 3) => pon({ t: "caja", p: [x, yy - 0.5, z0 + l2 / 2], m: [w / 2, 0.5, l2 / 2], mat }), T3 = {
    salida() {
      piso(15, 14, 0, z, y, "meta"), arcos.push({ z: z + 10.5, y, w: 15 }), z += 14, ruta2.push({ x: 0, z: z - 1, r: 5 });
    },
    giros() {
      for (let i = 0; i < 3; i++) {
        let c = z + 5.5;
        piso(14, 11), pon({ t: "tubo", p: [0, y + 0.6, c], m: [0.75, 0.6, 0.75], mat: "poste" });
        let w = (i % 2 ? -1 : 1) * (1.35 + i * 0.3), f = R();
        pon({ t: "caja", p: [0, y + 0.72, c], m: [6.4, 0.27, 0.27], mov: { eje: 1, w, f, o: [0, y + 0.72, c] }, mat: "golpe", golpe: 9 }), ruta2.push({ x: i % 2 ? 4 : -4, z: c, r: 1.6 }), z += 11, i === 1 && est.push([5.8, y + 2.1, c]);
      }
    },
    martillos() {
      piso(5.6, 27);
      for (let i = 0; i < 4; i++) {
        let c = z + 4.5 + i * 6, mov = { eje: 2, o: [0, y + 9.5, c], A: 0.92, T: 2.9 - i * 0.12, f: i * 0.27 + R() * 0.1 };
        pon({ t: "caja", p: [0, y + 1.45, c], m: [1.05, 1.05, 0.8], mov, mat: "golpe", golpe: 13 }), pon({ t: "caja", p: [0, y + 5.9, c], m: [0.16, 3.5, 0.16], mov, mat: "poste" }), ruta2.push({ x: 0, z: c - 2.4, r: 1.2 }, { x: 0, z: c + 1.8, r: 1.4 });
      }
      est.push([0, y + 2.9, z + 13.5]), z += 27;
    },
    pasarelas() {
      let xs = [-4.6, 0, 4.6];
      for (let x of xs)
        piso(1.7, 17, x), piso(3.4, 3, x, z + 17 / 2 - 1.5, y + 0.02, "borde");
      xs.forEach((x, i) => {
        for (let k of [0.27, 0.76]) pon({ t: "caja", p: [x, y + 1.1, z + 17 * k], m: [0.55, 0.55, 0.55], mov: { d: [3.2, 0, 0], T: 3 + i * 0.3, f: R() }, mat: "golpe", golpe: 8 });
      }), ruta2.push({ x: NaN, z: z + 0.6, p: xs, r: 0.7 }, { x: NaN, z: z + 17 / 2, r: 0.9 }, { x: NaN, z: z + 17 - 0.5, r: 0.9 }), est.push([4.6, y + 1.3, z + 17 / 2]), z += 17;
    },
    islas() {
      z += 2.4;
      for (let i = 0; i < 4; i++) {
        let s = pon({ t: "caja", p: [0, y - 0.5, z + 1.9], m: [2, 0.5, 1.9], mov: { d: [i % 2 ? -3.4 : 3.4, 0, 0], T: 5.6 - i * 0.3, f: i * 0.2 }, mat: "movil" });
        ruta2[ruta2.length - 1].j = !0, ruta2.push({ x: 0, z: z + 3.2, s, r: 1.1 }), i === 2 && est.push([-5.6, y + 1.9, z + 1.9]), z += 3.8 + 2.3;
      }
      ruta2[ruta2.length - 1].j = !0, z += 0.1;
    },
    troncos() {
      let th = Math.atan2(6.2, 22), L3 = Math.hypot(22, 6.2), cs = Math.cos(th), sn = Math.sin(th);
      pon({ t: "caja", p: [0, y + 6.2 / 2 - 0.5 * cs, z + 22 / 2 + 0.5 * sn], m: [6.4, 0.5, L3 / 2 + 0.15], r: [0, -th, 0], mat: "p" + col % 3 });
      for (let x of [-6.75, 6.75]) pon({ t: "caja", p: [x, y + 6.2 / 2 + 0.2, z + 22 / 2], m: [0.35, 0.9, L3 / 2], r: [0, -th, 0], mat: "borde" });
      let e2 = 0.58, ab = (k) => [0, y + 6.2 * k + e2 * cs, z + 22 * k - e2 * sn];
      for (let i = 0; i < 3; i++) {
        let a = ab(1.12), b = ab(-0.12);
        pon({ t: "tubo", p: [[-3.9, 0, 3.9][i], a[1], a[2]], m: [0.56, 1.8, 0.56], r: [0, 0, Math.PI / 2], mov: { d: [0, b[1] - a[1], b[2] - a[2]], ida: !0, T: 5.4, f: i * 0.333 + R() * 0.06 }, mat: "tronco", golpe: 5 });
      }
      ruta2.push({ x: -3, z: z + 6, r: 2 }, { x: 3, z: z + 14, r: 2 }, { x: 0, z: z + 22, r: 2 }), y += 6.2, z += 22, piso(13.5, 6), est.push([-5.2, y + 1.2, z + 3]), ruta2.push({ x: 0, z: z + 5, r: 3 }), z += 6;
    },
    puertas() {
      for (let f = 0; f < 3; f++) {
        piso(15, 9);
        let c = z + 6, xs = [-5.4, -1.8, 1.8, 5.4], buenas = /* @__PURE__ */ new Set();
        for (; buenas.size < 2 - +(f === 2); ) buenas.add(Math.floor(R() * 4));
        for (let x of [-7.25, -3.6, 0, 3.6, 7.25]) pon({ t: "caja", p: [x, y + 2, c], m: [0.32, 2, 0.45], mat: "poste" });
        pon({ t: "caja", p: [0, y + 4.3, c], m: [7.6, 0.38, 0.5], mat: "borde" }), xs.forEach((x, i) => pon({ t: "caja", p: [x, y + 1.95, c], m: [1.48, 1.95, 0.22], mat: buenas.has(i) ? "falsa" : "puerta", id: buenas.has(i) ? -2 : void 0 })), ruta2.push({ x: NaN, z: c - 1.3, p: xs, r: 0.8 }, { x: NaN, z: c + 1.6, r: 1 }), z += 9;
      }
    },
    discos() {
      z += 1.2;
      let xs = [0, 3, -2.4, 0];
      xs.forEach((x, i) => {
        let c = z + 3.7;
        pon({ t: "tubo", p: [x, y - 0.5, c], m: [3.7, 0.5, 3.7], mov: { eje: 1, w: (i % 2 ? -1 : 1) * (0.95 + i * 0.12) }, mat: "disco" }), (i === 1 || i === 2) && pon({ t: "caja", p: [x, y + 0.7, c], m: [3.3, 0.25, 0.25], mov: { eje: 1, w: (i % 2 ? 1 : -1) * 1.1, f: R(), o: [x, y + 0.7, c] }, mat: "golpe", golpe: 8 }), ruta2[ruta2.length - 1].j = !0, ruta2.push({ x: x + (xs[i + 1] - x || 0) * 0.3, z: c + 2.7, r: 1 }), i === 1 && est.push([x + 2.6, y + 1.1, c]), z += 7.4 + 1.15;
      }), ruta2[ruta2.length - 1].j = !0;
    },
    pistones() {
      piso(6.4, 26);
      for (let i = 0; i < 5; i++) {
        let c = z + 3.8 + i * 4.6, k = i % 2 ? 1 : -1;
        pon({ t: "caja", p: [k * 5.4, y + 1.25, c], m: [2.5, 1.2, 1.05], mov: { d: [-k * 2.9, 0, 0], T: 2.7 - i * 0.1, f: i * 0.31 }, mat: "golpe", golpe: 11 }), ruta2.push({ x: k * -1.7, z: c - 1.9, r: 0.9 }, { x: k * -1.7, z: c + 1.5, r: 1.1 });
      }
      est.push([2.6, y + 1.1, z + 3.8 + 4.6 * 2]), z += 26;
    },
    trampolin() {
      piso(12, 7);
      for (let x of [-3.6, 0, 3.6]) pon({ t: "tubo", p: [x, y + 0.1, z + 5], m: [1.5, 0.22, 1.5], mat: "rebota", salto: 16.6 });
      ruta2.push({ x: NaN, z: z + 2, p: [-3.6, 0, 3.6], r: 1 }, { x: NaN, z: z + 5, r: 0.7 }), est.push([0, y + 6.2, z + 6]), z += 9.2, y += 4.2, piso(12, 8), ruta2.push({ x: 0, z: z + 6, r: 3 }), z += 8;
    },
    molino() {
      piso(14, 12);
      let c = z + 6;
      pon({ t: "tubo", p: [0, y + 1.4, c], m: [0.9, 1.4, 0.9], mat: "poste" });
      let f = R();
      for (let k of [0, 0.25]) pon({ t: "caja", p: [0, y + 1.3, c], m: [5, 1, 0.22], mov: { eje: 1, w: 1.05, f: f + k, o: [0, y + 1.3, c] }, mat: "golpe", golpe: 7 });
      est.push([0, y + 3.6, c]), ruta2.push({ x: 5.9, z: c - 4.6, r: 0.8 }, { x: 6.1, z: c + 3, r: 0.8 }, { x: 4, z: c + 5, r: 1.6 }), z += 12;
    },
    meta() {
      piso(15, 18, 0, z, y, "meta"), arcos.push({ z: z + 8, y, w: 15 }), ruta2.push({ x: 0, z: z + 13, r: 3 });
    }
  };
  for (let t of ["salida", ...tramos, "meta"])
    t !== "salida" ? check.push([0, y, z + (t === "islas" || t === "discos" ? -1.6 : 1.4)]) : check.push([0, 0, 4]), T3[t](), col++, ["giros", "islas", "discos", "pasarelas", "martillos", "pistones"].includes(t) && t !== tramos.at(-1) && (piso(10, 5, 0, z, y, "borde"), ruta2.push({ x: 0, z: z + 3.6, r: 2.4 }), z += 5);
  let e3 = est.length > 3 ? [est[0], est[Math.floor(est.length / 2)], est[est.length - 1]] : est;
  return { id, nombre, tipo: "carrera", pista: pista2, tema, sol, ruta: ruta2, check, meta: z + 8, fondo: -11, est: e3, limite: 110, ancho: 16, y1: y, arcos };
}, LOSETA = 1.42, PISOS = 3, CAE_MS = 820, losetas = () => {
  let sol = [], id = 0;
  for (let k = 0; k < PISOS; k++) for (let q = -5; q <= 5; q++) for (let r = -5; r <= 5; r++)
    Math.abs(q + r) > 5 || sol.push({ t: "tubo", p: [(q + r / 2) * LOSETA * 1.79, -k * 6.5 - 0.3, r * LOSETA * 1.55], m: [LOSETA * 0.97, 0.3, LOSETA * 0.97], mat: "loseta" + k, id: id++ });
  return { id: "losetas", nombre: "Piso Falso", tipo: "losetas", pista: "Cada loseta que pisas se cae. Aguanta m\xE1s que los dem\xE1s.", tema: 3, sol, ruta: [], check: [], meta: 0, fondo: -21, est: [], limite: 95, ancho: 24, y1: 0, arcos: [] };
}, HAZ = {
  caramelo: (n2) => carrera("caramelo", "Pista Caramelo", "Brinca las barras y no conf\xEDes en las islas que se mueven.", 0, n2, ["giros", "islas", "puertas", "martillos"]),
  fabrica: (n2) => carrera("fabrica", "F\xE1brica de Golpes", "Pasa cuando el pist\xF3n se esconda. El trampol\xEDn te sube.", 1, n2, ["pistones", "trampolin", "discos", "molino", "pasarelas"]),
  cumbre: (n2) => carrera("cumbre", "La Cumbre", "Hay troncos que bajan rodando y puertas que no abren.", 2, n2, ["puertas", "troncos", "discos", "martillos", "troncos"]),
  losetas
}, RONDAS2 = Object.keys(HAZ), crearPista = (id, semilla) => HAZ[id](semilla), salida = (p, i, n2) => p.tipo === "losetas" ? [Math.sin(i / n2 * 6.283) * 6.2, 0.05, Math.cos(i / n2 * 6.283) * 6.2] : [(i % 6 - 2.5) * 2.1, 0.05, 7.4 - Math.floor(i / 6) * 2.6], puntoDe = (p, z) => {
  let k = 0;
  return p.check.forEach((c, i) => {
    z >= c[2] - 0.5 && (k = i);
  }), k;
}, nuevaCabeza = (nivel) => ({ i: 0, x: (Math.random() - 0.5) * 6, z0: 0, atora: 0, puerta: -1, lado: Math.random() * 2 - 1, calma: 0, meta: -1, nivel, fuera: [] }), peligro = (L3, c, dx, dz, t, brinca) => {
  let peor = 0;
  for (let q of L3)
    if (!(!q.s.golpe || Math.abs(q.s.p[2] - c.z) > q.rad + 16)) {
      for (let u of [0.12, 0.26, 0.4, 0.56]) {
        posa(q, t + u);
        let x = c.x + dx * 7.6 * u, z = c.z + dz * 7.6 * u, y = c.y + (brinca ? 9.4 * u - 12 * u * u : 0);
        if (toca(q, x, y + 0.5, z, 0.5 + 0.22) || toca(q, x, y + 1.15, z, 0.5 + 0.15)) {
          peor = 1;
          break;
        }
      }
      if (posa(q, t), peor) return !0;
    }
  return !1;
}, esquiva = (L3, c, o, b, t) => {
  for (let s of b.lado > 0 ? [1, -1] : [-1, 1]) for (let [x, z] of [[0.75, 0.65], [1, 0]]) {
    let nx = c.x + x * s * 4;
    if (Math.abs(nx) < 6 && !peligro(L3, c, x * s, z, t, !1))
      return o.x = x * s, o.z = z, b.lado = s * Math.abs(b.lado), !0;
  }
  return !1;
}, piensa2 = (p, L3, c, b, t, dt) => {
  let o = { x: 0, z: 0, salta: !1, clava: !1 }, w = p.ruta[Math.min(b.i, p.ruta.length - 1)];
  for (; b.i > 0 && c.z < p.ruta[b.i - 1].z - 7; ) b.i--;
  if (w = p.ruta[Math.min(b.i, p.ruta.length - 1)], w.p && b.puerta !== b.i) {
    b.puerta = b.i;
    let l2 = w.p.filter((x) => !b.fuera.includes(x));
    l2.length || (l2 = w.p, b.fuera = []), b.x = l2[Math.floor(Math.random() * l2.length)];
  }
  let r = w.r ?? 1, tx = Number.isNaN(w.x) ? b.x : w.x + b.lado * Math.max(0, r - 0.7) * 0.8, tz = w.z;
  w.s !== void 0 && (tx = posa(L3[w.s], t + 0.25).c[0], tz = w.z, posa(L3[w.s], t));
  let dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz);
  if (d < Math.max(0.55, r * 0.7) || c.z > w.z + 0.3 && !w.j && Math.abs(dx) < r + 1.5) {
    if (w.j) {
      let n2 = p.ruta[b.i + 1], ok = !0, ax = n2?.x ?? 0;
      if (n2?.s !== void 0 ? (ax = posa(L3[n2.s], t + 0.55).c[0], ok = Math.abs(ax - c.x) < 2.4, posa(L3[n2.s], t)) : n2 && Number.isNaN(n2.x) && (ax = c.x), c.piso && ok) {
        o.salta = !0, b.i++;
        let l2 = Math.hypot(ax - c.x, n2.z - c.z) || 1;
        o.x = (ax - c.x) / l2, o.z = (n2.z - c.z) / l2;
      } else (w.s !== void 0 || d > 0.3) && (o.x = dx * 0.8, o.z = dz * 0.8);
      return o;
    }
    b.i < p.ruta.length - 1 && (b.i++, w.p === void 0 && !Number.isNaN(w.x) && (b.fuera = []));
  }
  if (o.x = dx / (d || 1), o.z = dz / (d || 1), b.calma = Math.max(0, b.calma - dt), d < 1.2 && w.s !== void 0 && (o.x *= d, o.z *= d), c.piso && b.calma <= 0 && peligro(L3, c, o.x, o.z, t, !1))
    if (Math.random() < [0, 0.12, 0.04, 0.012][b.nivel]) b.calma = 0.5;
    else if (!peligro(L3, c, o.x, o.z, t, !0) && Math.random() < 0.5) o.salta = !0;
    else {
      if (p.ruta[b.i].r >= 2 && esquiva(L3, c, o, b, t)) return o;
      peligro(L3, c, 0, 0, t, !1) ? (o.z = -1, o.x *= 0.3) : o.x = o.z = 0;
    }
  if (c.z > b.z0 + 0.25 ? (b.z0 = c.z, b.atora = 0) : b.atora += dt, c.z < b.z0 - 5 && (b.z0 = c.z), b.atora > 1 && Number.isNaN(w.x)) {
    b.fuera.push(b.x), b.atora = 0, b.z0 = c.z - 0.3;
    for (let i = b.i; i >= 0; i--) if (p.ruta[i].p) {
      b.i = i, b.puerta = -1;
      break;
    }
  } else b.atora > 4 && (b.atora = 0, b.calma = 1.6, o.salta = !0, b.lado = Math.random() * 2 - 1);
  let f = o.salta || !c.piso || w.j ? 1 : [0, 0.84, 0.92, 0.985][b.nivel];
  return o.x *= f, o.z *= f, o;
}, piensaLosetas = (p, c, b, viva, dt) => {
  let o = { x: 0, z: 0, salta: !1, clava: !1 }, n2 = p.sol.length / PISOS, k = Math.max(0, Math.min(PISOS - 1, Math.round(-c.y / 6.5)));
  b.calma -= dt;
  let m = p.sol[b.meta], dm = m ? Math.hypot(m.p[0] - c.x, m.p[2] - c.z) : 0;
  if (!m || !viva(b.meta) || Math.floor(b.meta / n2) !== k || dm < 0.5 || b.calma < -2.5) {
    let mejor = -1e9, el = -1;
    for (let i = k * n2; i < (k + 1) * n2; i++) {
      if (!viva(i)) continue;
      let s2 = p.sol[i], d2 = Math.hypot(s2.p[0] - c.x, s2.p[2] - c.z);
      if (d2 < 1.2 || d2 > 4.2) continue;
      let v2 = 0;
      for (let j = k * n2; j < (k + 1) * n2; j++) viva(j) && Math.hypot(p.sol[j].p[0] - s2.p[0], p.sol[j].p[2] - s2.p[2]) < 3 && v2++;
      let x = v2 * [0, 0.3, 0.7, 1][b.nivel] - d2 * (b.nivel === 3 ? 1.6 : 1.1) + Math.random() * [0, 6, 3, 1.6][b.nivel];
      x > mejor && (mejor = x, el = i);
    }
    b.meta = el, b.calma = 0;
  }
  let s = p.sol[b.meta];
  if (!s) return o;
  let dx = s.p[0] - c.x, dz = s.p[2] - c.z, d = Math.hypot(dx, dz) || 1, v = [0, 0.5, 0.46, 0.42][b.nivel];
  if (o.x = dx / d * v, o.z = dz / d * v, c.piso) {
    let ax = c.x + dx / d * 1.5, az = c.z + dz / d * 1.5, hay = !1;
    for (let i = k * n2; i < (k + 1) * n2; i++) if (viva(i) && Math.hypot(p.sol[i].p[0] - ax, p.sol[i].p[2] - az) < LOSETA) {
      hay = !0;
      break;
    }
    (!hay || b.nivel === 3 && Math.random() < 0.02) && (o.salta = !0, o.x = dx / d, o.z = dz / d);
  }
  return o;
}, armaPista = (p) => armar(p.sol);

// server/games/tropezon.ts
var PUNTOS = [100, 80, 66, 55, 46, 38, 31, 25, 20, 15, 11, 8], cache = /* @__PURE__ */ new Map(), pista = (s) => {
  let q = s.rondas[s.r], k = q.id + q.sem, c = cache.get(k);
  if (!c) {
    let p = crearPista(q.id, q.sem);
    c = { p, L: armaPista(p) }, cache.size > 40 && cache.delete(cache.keys().next().value), cache.set(k, c);
  }
  return c;
}, r2 = (x) => Math.round(x * 100) / 100, e = (c, sem) => [r2(c.x), r2(c.y), r2(c.z), r2(c.a), r2(Math.hypot(c.vx, c.vz)), (c.piso ? 1 : 0) | (c.tumbo > 0 ? 2 : 0) | (c.clava > 0 ? 4 : 0), sem], listo = (u) => u.fin > 0 || u.muerto > 0 || u.fuera, arranca = (c, now, espera) => {
  let s = c.s;
  s.fase = "corre", s.t0 = now + espera, s.cae = {}, s.gano = {}, s.sim = 0, s.tabla = [];
  let { p } = pista(s);
  s.hasta = s.t0 + p.limite * 1e3, s.orden = baraja(c.jug.map((j) => j.pid)), s.u = Object.fromEntries(c.jug.map((j) => {
    let q = salida(p, s.orden.indexOf(j.pid), c.jug.length), k = nuevoCuerpo(...q);
    return p.tipo === "losetas" && (k.a = Math.atan2(-q[0], -q[2])), [j.pid, { e: e(k, 0), c: j.bot ? k : void 0, b: j.bot ? nuevaCabeza(j.bot) : void 0, ck: 0, fin: 0, muerto: 0, fuera: s.salio.includes(j.pid), est: 0, sem: 0 }];
  }));
}, vista = (c, now) => {
  let s = c.s;
  return { k: "ronda", ...s.rondas[s.r], r: s.r, n: s.rondas.length, fase: s.fase, falta: s.t0 - now, resta: s.hasta - now, pts: s.pts, cae: s.cae, orden: s.orden, tabla: s.tabla, u: Object.fromEntries(Object.entries(s.u).map(([k, u]) => [k, { e: u.e, fin: u.fin, muerto: u.muerto, fuera: u.fuera, est: u.est, ck: u.ck }])) };
}, cierra3 = (c, now) => {
  let s = c.s, { p } = pista(s), doble = s.r === s.rondas.length - 1 && s.rondas.length > 1 ? 2 : 1, sup = p.tipo === "losetas", vale = (pid) => {
    let u = s.u[pid];
    return u.fuera ? -1e9 : sup ? u.muerto || 1e9 : u.fin ? 1e9 - u.fin : u.e[2];
  }, l2 = c.jug.map((j) => j.pid).sort((a, b) => vale(b) - vale(a));
  s.tabla = l2.map((pid, i) => {
    let u = s.u[pid], lugar = l2.findIndex((q) => vale(q) === vale(pid)), g2 = u.fuera ? 0 : c.jug.length === 1 && sup ? Math.min(100, Math.round((u.muerto || p.limite * 1e3) / 500)) : PUNTOS[lugar] ?? 5;
    !sup && !u.fin && (g2 = Math.round(g2 * 0.4));
    let est = 0;
    for (let k = 0; k < 3; k++) u.est & 1 << k && est++;
    return g2 = (g2 + (u.fuera ? 0 : est * 10)) * doble, s.pts[pid] += g2, { pid, lugar: i + 1, g: g2, t: sup ? u.muerto : u.fin, est };
  }), s.fase = "tabla", s.hasta = now + 6500, c.todos({ k: "tabla", tabla: s.tabla, pts: s.pts, doble: doble > 1, resta: 6500, ultima: s.r === s.rondas.length - 1 });
}, llega = (c, pid, now) => {
  let s = c.s, u = s.u[pid];
  u.fin = now - s.t0;
  let n2 = Object.values(s.u).filter((x) => x.fin).length;
  c.todos({ k: "meta", pid, t: u.fin, pos: n2 }), n2 === 1 && (s.hasta = Math.min(s.hasta, now + 3e4), c.todos({ k: "resta", ms: s.hasta - now })), revisa(c, now);
}, muere2 = (c, pid, now) => {
  let s = c.s, u = s.u[pid];
  listo(u) || (u.muerto = Math.max(1, now - s.t0), c.todos({ k: "muere", pid, quedan: c.jug.filter((j) => !listo(s.u[j.pid])).length }), revisa(c, now));
}, revisa = (c, now) => {
  let s = c.s;
  if (s.fase !== "corre") return;
  let v = c.jug.filter((j) => !listo(s.u[j.pid])), sup = pista(s).p.tipo === "losetas", h = s.hasta;
  !v.length || sup && v.length === 1 && c.jug.length > 1 ? h = now + 1400 : v.every((j) => j.bot) && (h = Math.min(h, now + (sup ? 9e3 : 15e3))), h < s.hasta && (s.hasta = h, c.todos({ k: "resta", ms: h - now }));
}, pisa = (c, ids, now) => {
  let s = c.s, l2 = [];
  for (let i of ids) s.cae[i] === void 0 && now > s.t0 && (s.cae[i] = now - s.t0, l2.push([i, s.cae[i]]));
  l2.length && c.todos({ k: "cae", l: l2 });
}, tropezon = {
  crear(jug, op, now) {
    let n2 = [1, 3, 5].includes(+op.n) ? +op.n : 3, car = baraja(RONDAS2.filter((x) => x !== "losetas")), s = { rondas: (n2 === 1 ? [RONDAS2.includes(op.ronda) ? op.ronda : Math.random() < 0.3 ? "losetas" : car[0]] : n2 === 3 ? [car[0], "losetas", car[1]] : [car[0], "losetas", car[1], "losetas", car[2]]).map((id) => ({ id, sem: Math.floor(Math.random() * 1e6) })), r: 0, pts: Object.fromEntries(jug.map((j) => [j.pid, 0])), ult: 0, sucio: !1, salio: [] };
    return arranca({ s, jug }, now, 8500), s;
  },
  msg(c, pid, m, now) {
    let s = c.s, u = s.u[pid];
    if (!u || s.fase !== "corre" || m.r !== s.r) return;
    let { p } = pista(s);
    if (m.k === "e" && Array.isArray(m.e) && m.e.length === 7 && m.e.every(Number.isFinite))
      u.e = m.e, s.sucio = !0, p.tipo === "carrera" && m.e[1] > -2 && (u.ck = Math.max(u.ck, puntoDe(p, m.e[2]))), Array.isArray(m.p) && pisa(c, m.p.slice(0, 8).filter((i) => Number.isInteger(i) && i >= 0 && i < p.sol.length), now);
    else {
      if (listo(u) || now < s.t0) return;
      if (m.k === "meta" && p.tipo === "carrera" && u.e[2] > p.meta - 3 && now - s.t0 > p.meta / 12 * 1e3) llega(c, pid, now);
      else if (m.k === "muere" && p.tipo === "losetas") muere2(c, pid, now);
      else if (m.k === "est" && p.est[m.i] && !(u.est & 1 << m.i) && Math.hypot(u.e[0] - p.est[m.i][0], u.e[2] - p.est[m.i][2]) < 7)
        u.est |= 1 << m.i, c.todos({ k: "est", pid, i: m.i });
      else if (m.k === "empuja") {
        let v = s.u[m.a];
        if (!v || listo(v) || Math.hypot(v.e[0] - u.e[0], v.e[2] - u.e[2]) > 4) return;
        let a = u.e[3], x = Math.sin(a), z = Math.cos(a);
        v.c ? v.c.inmune <= 0 && Object.assign(v.c, { vx: x * 8, vz: z * 8, vy: 5, tumbo: 0.7, inmune: 1.2, piso: !1 }) : c.a(m.a, { k: "empujon", de: pid, x, z }), c.todos({ k: "golpe", pid: m.a, de: pid });
      }
    }
  },
  tick(c, now) {
    let s = c.s;
    if (s.fase === "fin") return;
    if (s.fase === "tabla") {
      if (now < s.hasta) return;
      if (s.r + 1 >= s.rondas.length) {
        s.fase = "fin";
        let l2 = [...c.jug].sort((a, b) => s.pts[b.pid] - s.pts[a.pid]);
        return c.fin(l2.map((j) => {
          let pos = 1 + l2.filter((q) => s.pts[q.pid] > s.pts[j.pid]).length;
          return { pid: j.pid, pos, pts: s.pts[j.pid], gano: pos === 1 && s.pts[j.pid] > 0, mejor: s.pts[j.pid] };
        }));
      }
      return s.r++, arranca(c, now, 6e3), c.todos(vista(c, now));
    }
    if (now > s.hasta) return cierra3(c, now);
    let { p, L: L3 } = pista(s), t = (now - s.t0) / 1e3;
    if (t > 0) {
      s.sim < t - 0.4 && (s.sim = t - 0.05);
      let viva = (i) => s.cae[i] === void 0 || now - s.t0 < s.cae[i] + CAE_MS, nuevas = [];
      if (p.tipo === "losetas" && t > 40) {
        let k = Math.floor((t - 40) * 3);
        for (let i = 0; i < k && i < p.sol.length; i++) {
          let id = (i * 137 + 11) % p.sol.length;
          s.cae[id] === void 0 && nuevas.push(id);
        }
      }
      for (; s.sim + 1 / 60 <= t; ) {
        s.sim += 1 / 60;
        for (let j of c.jug) {
          let u = s.u[j.pid];
          if (!u.c || !u.b || u.muerto) continue;
          let q = u.c;
          if (u.fin) {
            pasoCuerpo(q, { x: 0, z: 0, salta: q.piso && Math.random() < 0.03, clava: !1 }, L3, s.sim, 1 / 60, (x) => x.id !== -2);
            continue;
          }
          if (p.tipo === "losetas")
            pasoCuerpo(q, t < 0.4 ? { x: 0, z: 0, salta: !1, clava: !1 } : piensaLosetas(p, q, u.b, viva, 1 / 60), L3, s.sim, 1 / 60, (x) => viva(x.id)), q.pisa >= 0 && nuevas.push(q.pisa), q.y < p.fondo && muere2(c, j.pid, now);
          else {
            if (s.sim < 0.15 + (3 - j.bot) * 0.25) continue;
            pasoCuerpo(q, piensa2(p, L3, q, u.b, s.sim, 1 / 60), L3, s.sim, 1 / 60, (x) => x.id !== -2), q.y > -2 && (u.ck = Math.max(u.ck, puntoDe(p, q.z)));
            let k = p.check[u.ck];
            (q.y < p.fondo || q.y < k[1] - 9) && (Object.assign(q, nuevoCuerpo(k[0] + Math.random() * 3 - 1.5, k[1] + 1.2, k[2])), u.sem++), p.est.forEach((x, i) => {
              !(u.est & 1 << i) && Math.hypot(q.x - x[0], q.y + 0.8 - x[1], q.z - x[2]) < 1.5 && (u.est |= 1 << i, c.todos({ k: "est", pid: j.pid, i }));
            }), q.z > p.meta && llega(c, j.pid, now);
          }
        }
      }
      for (let j of c.jug) {
        let u = s.u[j.pid];
        u.c && !u.muerto && (u.e = e(u.c, u.sem), s.sucio = !0);
      }
      nuevas.length && pisa(c, [...new Set(nuevas)], now);
    }
    s.sucio && now - s.ult > 70 && (s.ult = now, s.sucio = !1, c.todos({ k: "e", a: Object.fromEntries(c.jug.filter((j) => !s.u[j.pid].fuera && !s.u[j.pid].muerto).map((j) => [j.pid, s.u[j.pid].e])) }));
  },
  sale(c, pid, now) {
    let s = c.s, u = s.u[pid];
    s.salio.push(pid), u && !u.fuera && (u.fuera = !u.fin, c.todos({ k: "fuera", pid }), revisa(c, now));
  },
  vista: (c, _p, now) => vista(c, now)
};

// shared/hoyos.ts
var A = 0.42, G2 = 0.16, hoyo = (n2, par, tee, copa, f, guia, y = { tee: 0, copa: 0 }) => {
  let sol = [], zonas = [], est = [];
  f({
    /** x, z al centro; w y l son medidas completas; `y` es la altura de arriba. */
    piso: (x, z, w, l2, y2 = 0, mat = "pasto", o = {}) => sol.push({ t: "caja", p: [x, y2 - 0.3, z], m: [w / 2, 0.3, l2 / 2], mat, ...o }),
    muro(pts, y2 = 0) {
      for (let i = 1; i < pts.length; i++) {
        let [a, b] = pts[i - 1], [c, d] = pts[i], l2 = Math.hypot(c - a, d - b);
        sol.push({ t: "caja", p: [(a + c) / 2, y2 + A / 2 - 0.1, (b + d) / 2], m: [G2, A / 2 + 0.1, l2 / 2 + G2], r: [Math.atan2(c - a, d - b), 0, 0], mat: "barda" });
      }
    },
    pon: (s) => sol.push(s),
    rampa(x, z, w, l2, y0, y1, mat = "rampa") {
      let h = y1 - y0, th = Math.atan2(h, l2), L3 = Math.hypot(h, l2);
      sol.push({ t: "caja", p: [x, (y0 + y1) / 2 - 0.3 * Math.cos(th), z + 0.3 * Math.sin(th)], m: [w / 2, 0.3, L3 / 2], r: [0, -th, 0], mat });
    },
    zona: (z) => zonas.push(z),
    est: (x, z, y2 = 0) => est.push([x, y2 + 0.55, z])
  });
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  for (let s of sol) {
    let r = Math.hypot(s.m[0], s.m[2]) * (s.mat === "pasto" ? 0.75 : 0.5);
    x0 = Math.min(x0, s.p[0] - r), x1 = Math.max(x1, s.p[0] + r), z0 = Math.min(z0, s.p[2] - r), z1 = Math.max(z1, s.p[2] + r);
  }
  return { n: n2, par, tee: [tee[0], y.tee + 0.17, tee[1]], copa: [copa[0], y.copa, copa[1]], sol, zonas, est, guia: guia.map(([a, b, c = 0]) => [a, c, b]), fondo: Math.min(y.tee, y.copa) - 1.6, deco: [], caja: [x0, z0, x1, z1] };
}, tubo = (x, z, r, h, mat, o = {}) => ({ t: "tubo", p: [x, h / 2, z], m: [r, h / 2, r], mat, ...o }), HOYOS = [
  hoyo("Calentando la sart\xE9n", 2, [0, 1.2], [0, 13], (h) => {
    h.piso(0, 7.5, 5, 15), h.muro([[-2.5, 0], [2.5, 0], [2.5, 15], [-2.5, 15], [-2.5, 0]]), h.pon(tubo(0, 6.5, 0.7, 0.8, "tope", { b: 1.15 })), h.pon(tubo(-1.5, 9.5, 0.45, 0.8, "tope", { b: 1.15 })), h.pon(tubo(1.5, 9.5, 0.45, 0.8, "tope", { b: 1.15 })), h.est(0, 8), h.est(-1.9, 5), h.est(1.9, 11);
  }, [[0, 1.2], [1.6, 6.5], [0, 9.5], [0, 13]]),
  hoyo("El codo", 2, [0, 1.2], [9.5, 11], (h) => {
    h.piso(0, 6.5, 4, 13), h.piso(7, 11, 10, 4), h.muro([[-2, 0], [2, 0], [2, 9], [12, 9], [12, 13], [0.6, 13], [-2, 10.4], [-2, 0]]), h.pon({ t: "caja", p: [6, 0.2, 10.1], m: [0.25, 0.35, 1], mat: "bloque" }), h.piso(8.2, 12.2, 1.8, 1.3, 0.012, "arena", { freno: 5 }), h.est(-1.3, 6), h.est(4, 11.9), h.est(11.2, 9.8);
  }, [[0, 1.2], [0, 10.6], [9.5, 11]]),
  hoyo("Molino de viento", 3, [0, 1.2], [0, 18], (h) => {
    h.piso(0, 10, 5, 20), h.muro([[-2.5, 0], [2.5, 0], [2.5, 20], [-2.5, 20], [-2.5, 0]]);
    for (let k of [-1, 1]) h.pon({ t: "caja", p: [k * 1.57, 0.9, 9.5], m: [0.93, 0.9, 1.1], mat: "ladrillo" });
    h.pon({ t: "caja", p: [0, 2.6, 9.5], m: [1.6, 1.2, 1.1], mat: "ladrillo" });
    for (let f of [0, 0.25]) h.pon({ t: "caja", p: [0, 2.35, 8.15], m: [2.25, 0.3, 0.08], mov: { eje: 2, w: 1.25, f, o: [0, 2.35, 8.15] }, mat: "aspa" });
    h.pon({ t: "caja", p: [-1.3, 0.25, 14.5], m: [0.9, 0.3, 0.2], r: [0.5, 0, 0], mat: "bloque" }), h.est(0, 9.5), h.est(1.9, 14.4), h.est(-1.9, 17.6);
  }, [[0, 1.2], [0, 9.5], [0, 18]]),
  hoyo("Clavado al vac\xEDo", 3, [0, 1.2], [0, 18.4], (h) => {
    h.piso(0, 3, 4, 6), h.rampa(0, 7.5, 4, 3, 0, 1.1), h.muro([[-2, 6], [-2, 0], [2, 0], [2, 6]]), h.piso(0, 16.2, 6.4, 8.4), h.muro([[-3.2, 12.4], [-3.2, 20.4], [3.2, 20.4], [3.2, 12.4]]), h.pon(tubo(-1.7, 16.6, 0.5, 0.8, "tope", { b: 1.15 })), h.pon(tubo(1.7, 16.6, 0.5, 0.8, "tope", { b: 1.15 })), h.est(0, 10.6, 1.35), h.est(-2.5, 19.6), h.est(2.5, 14);
  }, [[0, 1.2], [0, 18.4]]),
  hoyo("Pinball", 3, [-3.2, 1.2], [0, 15.5], (h) => {
    h.piso(0, 9, 9, 18), h.muro([[-4.5, 0], [4.5, 0], [4.5, 16], [2.5, 18], [-2.5, 18], [-4.5, 16], [-4.5, 0]]), h.muro([[-1.9, 0], [-1.9, 5]]);
    for (let [x, z, r] of [[0, 8, 0.7], [-2.4, 10.4, 0.6], [2.4, 10.4, 0.6], [0, 12.6, 0.55], [3, 6.2, 0.5], [-3.2, 13.8, 0.4], [3.2, 13.8, 0.4]]) h.pon(tubo(x, z, r, 0.9, "tope", { b: 1.35 }));
    h.pon({ t: "caja", p: [1.4, 0.25, 4.2], m: [1.5, 0.25, 0.16], mov: { eje: 1, w: 1.5, o: [1.4, 0.25, 4.2] }, mat: "aspa" }), h.est(2.9, 1.5), h.est(0, 10.3), h.est(-3.7, 16);
  }, [[-3.2, 1.2], [-3, 7.4], [-1.2, 11.6], [0, 15.5]]),
  hoyo("Carrusel", 3, [0, 1.2], [0, 18.6], (h) => {
    h.piso(0, 3, 4, 6), h.muro([[-2, 6], [-2, 0], [2, 0], [2, 6]]), h.pon({ t: "tubo", p: [0, -0.3, 9.95], m: [3.9, 0.3, 3.9], mov: { eje: 1, w: 0.8 }, mat: "disco" }), h.pon({ t: "caja", p: [0, 0.25, 9.95], m: [2.6, 0.25, 0.2], mov: { eje: 1, w: 0.8, o: [0, 0.25, 9.95] }, mat: "aspa" }), h.piso(0, 17.2, 5, 6.7), h.muro([[-2.5, 14], [-2.5, 20.5], [2.5, 20.5], [2.5, 14]]), h.est(3, 9.95), h.est(-3, 9.95), h.est(0, 15.4);
  }, [[0, 1.2], [0, 6], [2.9, 9.9], [0, 13.9], [0, 18.6]]),
  hoyo("Ca\xF1er\xEDas", 3, [0, 1.2], [6, 14.5], (h) => {
    h.piso(0, 5, 7, 10), h.muro([[-3.5, 0], [3.5, 0], [3.5, 10], [-3.5, 10], [-3.5, 0]]), h.piso(6, 13.5, 5.4, 6, 0), h.muro([[3.3, 10.5], [8.7, 10.5], [8.7, 16.5], [3.3, 16.5], [3.3, 10.5]]), h.piso(-4.6, 14, 4.6, 5.4, 0), h.muro([[-6.9, 11.3], [-2.3, 11.3], [-2.3, 16.7], [-6.9, 16.7], [-6.9, 11.3]]);
    for (let x of [-2.4, 0, 2.4]) h.pon({ t: "tubo", p: [x, 0.62, 9.3], m: [0.62, 0.62, 0.62], r: [0, Math.PI / 2, 0], mat: "tuberia" });
    let boca = (x, sal, d, v) => h.zona({ t: "tubo", p: [x, 0.3, 8.55], m: [0.42, 0.5, 0.2], sal, d, v });
    boca(-2.4, [-4.6, 0.3, 12.1], [0.25, 0, 1], 5), boca(0, [8, 0.3, 11.2], [-0.2, 0, 1], 3.2), boca(2.4, [0, 0.3, 6.8], [-0.3, 0, -1], 5), h.zona({ t: "tubo", p: [-4.6, 0.3, 15.9], m: [0.55, 0.5, 0.35], sal: [4.2, 0.3, 14.5], d: [1, 0, 0], v: 3.6 }), h.pon({ t: "tubo", p: [-4.6, 0.62, 16.6], m: [0.62, 0.4, 0.62], r: [0, Math.PI / 2, 0], mat: "tuberia" });
    for (let [x, z] of [[-1.2, 5.5], [1.2, 5.5]]) h.pon(tubo(x, z, 0.4, 0.8, "tope", { b: 1.1 }));
    h.est(3, 3), h.est(-6.2, 14), h.est(8, 15.8);
  }, [[0, 1.2], [0, 8.5], [8, 11.2], [6, 14.5]]),
  hoyo("Barredoras", 3, [0, 1.2], [0, 21], (h) => {
    h.piso(0, 11.5, 5, 23), h.muro([[-2.5, 0], [2.5, 0], [2.5, 23], [-2.5, 23], [-2.5, 0]]);
    for (let i = 0; i < 3; i++) h.pon({ t: "caja", p: [0, 0.3, 6 + i * 4.4], m: [1.05, 0.32, 0.22], mov: { d: [1.3, 0, 0], T: 3.4 - i * 0.4, f: i * 0.33 }, mat: "aspa" });
    h.zona({ t: "turbo", p: [0, 0.3, 2.9], m: [0.7, 0.5, 0.7], d: [0, 0, 1] }), h.piso(0, 18.6, 2.2, 1, 0.012, "arena", { freno: 5 }), h.est(-2, 8.2), h.est(2, 12.6), h.est(0, 17);
  }, [[0, 1.2], [0, 21]]),
  hoyo("La monta\xF1a", 4, [0, 1.2], [6.6, 4], (h) => {
    h.piso(0, 3, 4, 6), h.rampa(0, 8, 4, 4, 0, 1.4), h.piso(0, 12, 4, 4, 1.4), h.muro([[-2, 6], [-2, 0], [2, 0], [2, 6]]), h.muro([[2, 10], [2, 10.05]], 1.4), h.muro([[-2, 10], [-2, 14], [6.6, 14], [8.6, 12], [8.6, 10]], 1.4), h.piso(5.3, 12, 6.6, 4, 1.4), h.muro([[2, 10], [4.6, 10]], 1.4), h.rampa(6.6, 8.6, 4, 2.8, 2.3, 1.4), h.piso(6.6, 4.3, 4, 5.8, 2.3), h.muro([[4.6, 7.2], [4.6, 1.4], [8.6, 1.4], [8.6, 7.2]], 2.3);
    for (let x of [-2, 2]) h.pon({ t: "caja", p: [x, 0.85, 8], m: [G2, 0.4, 2.12], r: [0, -Math.atan2(1.4, 4), 0], mat: "barda" });
    for (let x of [4.6, 8.6]) h.pon({ t: "caja", p: [x, 2, 8.6], m: [G2, 0.4, 1.5], r: [0, Math.atan2(0.9, 2.8), 0], mat: "barda" });
    h.pon({ ...tubo(3.4, 12, 0.55, 0.8, "tope", { b: 1.15 }), p: [3.4, 1.8, 12] }), h.est(-1.4, 13.3, 1.4), h.est(5, 11, 1.4), h.est(5.2, 2.2, 2.3);
  }, [[0, 1.2], [0, 6], [0, 10, 1.4], [0, 12, 1.4], [6.6, 12, 1.4], [6.6, 10, 1.4], [6.6, 7.2, 2.3], [6.6, 4, 2.3]], { tee: 0, copa: 2.3 })
], falta = (H2, x, z, y = 0) => {
  let d = porGuia(H2, x, z, y);
  for (let q of H2.zonas) if (q.t === "tubo") {
    let a = Math.hypot(x - q.p[0], z - q.p[2]);
    a < 6 && (d = Math.min(d, a + 1 + porGuia(H2, q.sal[0], q.sal[2], q.sal[1])));
  }
  return d;
}, porGuia = (H2, x, z, y) => {
  let g2 = H2.guia, mejor = 1e9;
  for (let i = 1; i < g2.length; i++) {
    let [ax, ay, az] = g2[i - 1], [bx, by, bz] = g2[i], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)), r = Math.hypot(x - ax - dx * u, z - az - dz * u) * 1.05 + Math.sqrt(l2) * (1 - u) + Math.max(0, Math.abs(y - ay - (by - ay) * u) - 0.4) * 12;
    for (let j = i + 1; j < g2.length; j++) r += Math.hypot(g2[j][0] - g2[j - 1][0], g2[j][2] - g2[j - 1][2]);
    mejor = Math.min(mejor, r);
  }
  return Math.min(mejor, Math.abs(y - H2.copa[1]) < 0.5 && Math.hypot(x - H2.copa[0], z - H2.copa[2]) < 2.5 ? Math.hypot(x - H2.copa[0], z - H2.copa[2]) : 1e9);
}, hacia = (a, f) => [Math.sin(a) * f, 0, Math.cos(a) * f];

// server/games/golf.ts
var TOPE = 8, L2 = HOYOS.map((h) => armar(h.sol)), arranca2 = (c, now, espera) => {
  let s = c.s, H2 = HOYOS[s.hoyos[s.h]];
  s.fase = "juega", s.t0 = now + espera, s.hasta = s.t0 + 8e4, s.orden = [], s.tabla = [], s.b = Object.fromEntries(c.jug.map((j) => [j.pid, { p: [...H2.tee], n: 0, est: 0, mov: 0, dentro: !1, fin: s.salio.includes(j.pid), fuera: s.salio.includes(j.pid), bT: s.t0 + 600 + Math.random() * 3500, bK: 0, bM: 1e9, bV: [0, 0, 1], ult: null, extra: 0 }]));
}, vista2 = (c, now) => {
  let s = c.s;
  return { k: "hoyo", id: s.hoyos[s.h], pares: s.hoyos.map((i) => HOYOS[i].par), h: s.h, n: s.hoyos.length, fase: s.fase, falta: s.t0 - now, resta: s.hasta - now, pts: s.pts, total: s.total, tarjeta: s.tarjeta, tabla: s.tabla, b: Object.fromEntries(Object.entries(s.b).map(([k, b]) => [k, { p: b.p, n: b.n, est: b.est, dentro: b.dentro, fin: b.fin, fuera: b.fuera, tiro: b.mov > now ? b.ult : null }])) };
}, tira2 = (c, pid, v, t, now) => {
  let s = c.s, i = s.hoyos[s.h], b = s.b[pid], r = simula(HOYOS[i], L2[i], b.p, v, t, b.est), de = b.p;
  b.n++, b.ult = { de, v, t }, r.agua ? b.n++ : b.p = [r.x, r.y, r.z], r.dentro ? (b.dentro = b.fin = !0, s.orden.push(pid), s.orden.length === 1 && (b.extra = 10)) : b.n >= TOPE && (b.fin = !0), b.est = r.est, b.mov = s.t0 + r.t * 1e3 + (r.agua ? 700 : 0), b.bT = b.mov + 500 + Math.random() * 1800, b.bK = 0, b.bM = 1e9, c.todos({ k: "tiro", pid, de, v, t, p: b.p, n: b.n, dentro: r.dentro, agua: r.agua, est: b.est, fin: b.fin, dur: r.t - t, primero: b.extra > 0 }), revisa2(c, now);
}, revisa2 = (c, now) => {
  let s = c.s;
  if (s.fase !== "juega") return;
  let v = c.jug.filter((j) => !s.b[j.pid].fin), ult = Math.max(now, ...Object.values(s.b).map((b) => b.mov)), h = s.hasta;
  v.length ? v.every((j) => j.bot) && (h = Math.min(h, ult + 9e3)) : h = ult + 1300, h < s.hasta && (s.hasta = h, c.todos({ k: "resta", ms: h - now }));
}, puntos = (par, n2, dentro2) => dentro2 ? n2 === 1 ? 150 : Math.max(10, 60 + (par - n2) * 20) : 0, cierra4 = (c, now) => {
  let s = c.s, H2 = HOYOS[s.hoyos[s.h]];
  s.tabla = c.jug.map((j) => {
    let b = s.b[j.pid], est = 0;
    for (let k = 0; k < 3; k++) b.est & 1 << k && est++;
    let g2 = b.fuera ? 0 : puntos(H2.par, b.n, b.dentro) + est * 15 + b.extra, n2 = b.dentro ? b.n : TOPE;
    return s.pts[j.pid] += g2, s.total[j.pid] += n2, s.tarjeta[j.pid].push(b.dentro ? b.n : 0), { pid: j.pid, g: g2, n: b.dentro ? b.n : 0, est, extra: b.extra };
  }).sort((a, b) => b.g - a.g), s.fase = "tabla", s.hasta = now + 6e3, c.todos({ k: "tabla", tabla: s.tabla, pts: s.pts, total: s.total, tarjeta: s.tarjeta, resta: 6e3, ultima: s.h === s.hoyos.length - 1 });
}, golf = {
  crear(jug, op, now) {
    let n2 = [3, 6, 9].includes(+op.n) ? +op.n : 6, ceros = () => Object.fromEntries(jug.map((j) => [j.pid, 0])), s = { hoyos: n2 === 9 ? HOYOS.map((_, i) => i) : [0, ...baraja(HOYOS.map((_, i) => i).slice(1)).slice(0, n2 - 1)].sort((a, b) => a - b), h: 0, pts: ceros(), total: ceros(), tarjeta: Object.fromEntries(jug.map((j) => [j.pid, []])), salio: [] };
    return arranca2({ s, jug }, now, 5500), s;
  },
  msg(c, pid, m, now) {
    let s = c.s, b = s.b[pid];
    if (m.k !== "tiro" || !b || b.fin || s.fase !== "juega" || m.h !== s.h || now < s.t0 - 300 || now < b.mov - 400) return;
    let a = +m.a, f = +m.f, t = +m.t, T3 = (now - s.t0) / 1e3;
    [a, f, t].every(Number.isFinite) && tira2(c, pid, hacia(a, Math.max(0.6, Math.min(17, f))), Math.max(0, Math.min(T3 + 0.3, Math.max(T3 - 2, t))), now);
  },
  tick(c, now) {
    let s = c.s;
    if (s.fase === "fin") return;
    if (s.fase === "tabla") {
      if (now < s.hasta) return;
      if (s.h + 1 >= s.hoyos.length) {
        s.fase = "fin";
        let l2 = [...c.jug].sort((a, b) => s.pts[b.pid] - s.pts[a.pid]);
        return c.fin(l2.map((j) => {
          let pos = 1 + l2.filter((q) => s.pts[q.pid] > s.pts[j.pid]).length;
          return { pid: j.pid, pos, pts: s.pts[j.pid], gano: pos === 1 && s.pts[j.pid] > 0, mejor: s.pts[j.pid] };
        }));
      }
      return s.h++, arranca2(c, now, 4200), c.todos(vista2(c, now));
    }
    if (now > s.hasta) return cierra4(c, now);
    let cuota = 5, i = s.hoyos[s.h], H2 = HOYOS[i];
    for (let j of c.jug) {
      let b = s.b[j.pid];
      if (!j.bot || b.fin || now < b.bT) continue;
      let K = [0, 7, 16, 36][j.bot], t = (b.bT + 1200 - s.t0) / 1e3;
      for (; b.bK < K && cuota > 0; ) {
        cuota--, b.bK++;
        let an = Math.random() < 0.4 ? Math.atan2(H2.copa[0] - b.p[0], H2.copa[2] - b.p[2]) + (Math.random() - 0.5) * 0.5 : Math.random() * 6.283, v = hacia(an, 1.5 + Math.random() * 15), r = simula(H2, L2[i], b.p, v, t, b.est), d = r.dentro ? -1 : r.agua ? 60 : falta(H2, r.x, r.z, r.y);
        d < b.bM && (b.bM = d, b.bV = v);
      }
      if (b.bK >= K && now >= b.bT + 1200) {
        let e2 = [0, 0.07, 0.03, 8e-3][j.bot] * (Math.random() * 2 - 1), a = Math.atan2(b.bV[0], b.bV[2]) + e2;
        tira2(c, j.pid, hacia(a, Math.hypot(b.bV[0], b.bV[2]) * (1 + e2)), t, now);
      }
    }
  },
  sale(c, pid, now) {
    let s = c.s, b = s.b[pid];
    s.salio.push(pid), b && !b.fin && (b.fin = b.fuera = !0, c.todos({ k: "fuera", pid }), revisa2(c, now));
  },
  vista: (c, _p, now) => vista2(c, now)
};

// shared/palabras-dibujo.ts
var D = "airplane=avi\xF3n|aeroplano;alarm clock=despertador;ambulance=ambulancia;angel=\xE1ngel;ant=hormiga;anvil=yunque;apple=manzana;axe=hacha;backpack=mochila;banana=pl\xE1tano|banana;barn=granero;baseball bat=bate;basket=canasta|cesta;basketball=bal\xF3n de basquetbol|basquetbol|baloncesto|pelota de basquetbol;bat=murci\xE9lago;bathtub=tina|ba\xF1era;bear=oso;beard=barba;bed=cama;bee=abeja;bicycle=bicicleta|bici;binoculars=binoculares|prism\xE1ticos;bird=p\xE1jaro|ave;birthday cake=pastel|pastel de cumplea\xF1os|torta|tarta;book=libro;bowtie=mo\xF1o|corbat\xEDn|pajarita;brain=cerebro;bread=pan;bridge=puente;broccoli=br\xF3coli;broom=escoba;bucket=cubeta|balde|cubo;bus=autob\xFAs|cami\xF3n|bus;butterfly=mariposa;cactus=cactus|nopal;calculator=calculadora;calendar=calendario;camel=camello;camera=c\xE1mara;campfire=fogata|hoguera;candle=vela;cannon=ca\xF1\xF3n;car=coche|carro|auto|autom\xF3vil;carrot=zanahoria;castle=castillo;cat=gato;cell phone=celular|tel\xE9fono|m\xF3vil;chair=silla;chandelier=candelabro|candil;church=iglesia;clock=reloj;cloud=nube;coffee cup=caf\xE9|taza de caf\xE9|taza;compass=br\xFAjula;computer=computadora|ordenador;cookie=galleta;cow=vaca;crab=cangrejo;crocodile=cocodrilo;crown=corona;cruise ship=crucero|barco;diamond=diamante;dog=perro;dolphin=delf\xEDn;donut=dona|rosquilla;door=puerta;dragon=drag\xF3n;drill=taladro;drums=bater\xEDa|tambores;duck=pato;dumbbell=mancuerna|pesa;ear=oreja;elephant=elefante;envelope=sobre|carta;eye=ojo;eyeglasses=lentes|gafas|anteojos;face=cara|rostro;fan=ventilador;feather=pluma;fence=cerca|valla;fire hydrant=hidrante;fireplace=chimenea;firetruck=cami\xF3n de bomberos|bomberos;fish=pez|pescado;flamingo=flamenco|flamingo;flashlight=linterna;flip flops=chanclas|sandalias;flower=flor;flying saucer=ovni|platillo volador;foot=pie;fork=tenedor;frog=rana;frying pan=sart\xE9n;giraffe=jirafa;grapes=uvas;guitar=guitarra;hamburger=hamburguesa;hammer=martillo;hand=mano;harp=arpa;hat=sombrero;headphones=aud\xEDfonos|auriculares;hedgehog=erizo;helicopter=helic\xF3ptero;helmet=casco;horse=caballo;hospital=hospital;hot air balloon=globo aerost\xE1tico|globo;hot dog=hot dog|perro caliente;hourglass=reloj de arena;house=casa;house plant=maceta|planta;hurricane=hurac\xE1n;ice cream=helado|nieve;jacket=chamarra|chaqueta;kangaroo=canguro;key=llave;knife=cuchillo;ladder=escalera;lantern=farol;laptop=laptop|port\xE1til;leaf=hoja;light bulb=foco|bombilla;lighthouse=faro;lightning=rayo|rel\xE1mpago;lion=le\xF3n;lipstick=l\xE1piz labial|labial;lobster=langosta;lollipop=paleta|paleta de dulce;mailbox=buz\xF3n;map=mapa;megaphone=meg\xE1fono;mermaid=sirena;microphone=micr\xF3fono;microwave=microondas;monkey=mono|chango;moon=luna;mosquito=mosquito|mosco;motorbike=moto|motocicleta;mountain=monta\xF1a;mouse=rat\xF3n;moustache=bigote;mouth=boca;mug=tarro;mushroom=hongo|seta;necklace=collar;nose=nariz;octopus=pulpo;onion=cebolla;owl=b\xFAho|lechuza|tecolote;paintbrush=pincel|brocha;palm tree=palmera|palma;panda=panda|oso panda;pants=pantal\xF3n|pantalones;paper clip=clip;parachute=paraca\xEDdas;parrot=perico|loro;peanut=cacahuate|cacahuete|man\xED;pear=pera;pencil=l\xE1piz;penguin=ping\xFCino;piano=piano;pig=cerdo|puerco|cochino;pillow=almohada;pineapple=pi\xF1a;pizza=pizza;police car=patrulla;popsicle=paleta de hielo;potato=papa|patata;rabbit=conejo;raccoon=mapache;radio=radio;rain=lluvia;rainbow=arco\xEDris;rake=rastrillo;rhinoceros=rinoceronte;roller coaster=monta\xF1a rusa;rollerskates=patines;sailboat=velero|barco de vela;sandwich=s\xE1ndwich;saw=serrucho|sierra;saxophone=saxof\xF3n;scissors=tijeras;scorpion=escorpi\xF3n|alacr\xE1n;screwdriver=desarmador|destornillador;sea turtle=tortuga;shark=tibur\xF3n;sheep=oveja|borrego;shoe=zapato;shovel=pala;skateboard=patineta;skull=calavera|cr\xE1neo;skyscraper=rascacielos|edificio;snail=caracol;snake=serpiente|v\xEDbora;snowflake=copo de nieve;snowman=mu\xF1eco de nieve;soccer ball=bal\xF3n|bal\xF3n de futbol|pelota;sock=calcet\xEDn;spider=ara\xF1a;spoon=cuchara;squirrel=ardilla;stairs=escalones|escaleras;star=estrella;stethoscope=estetoscopio;stop sign=alto|se\xF1al de alto|stop;strawberry=fresa;submarine=submarino;suitcase=maleta;sun=sol;swan=cisne;sword=espada;syringe=jeringa;t-shirt=playera|camiseta;table=mesa;teapot=tetera;teddy-bear=oso de peluche|osito|peluche;television=televisi\xF3n|tele|televisor;tennis racquet=raqueta;tent=tienda de campa\xF1a|casa de campa\xF1a;The Eiffel Tower=torre eiffel;tiger=tigre;toaster=tostador|tostadora;toilet=excusado|inodoro|escusado;tooth=diente|muela;toothbrush=cepillo de dientes;tornado=tornado|remolino;tractor=tractor;traffic light=sem\xE1foro;train=tren;tree=\xE1rbol;trumpet=trompeta;umbrella=paraguas|sombrilla;vase=florero|jarr\xF3n;violin=viol\xEDn;washing machine=lavadora;watermelon=sand\xEDa;whale=ballena;wheel=rueda|llanta;windmill=molino|molino de viento;wine bottle=botella;wine glass=copa;wristwatch=reloj de pulsera;zebra=cebra", DIBUJOS = D.split(";").map((x) => {
  let [en, es] = x.split("="), [n2, ...a] = es.split("|");
  return { en, n: n2, a };
}), EXTRAS = "taco|tacos;tamal;pi\xF1ata;mariachi;lucha libre|luchador;vampiro;fantasma;bruja;pirata;ninja;robot;astronauta;extraterrestre|alien;cohete;planeta;volc\xE1n;isla;desierto;cascada;playa;bosque;f\xFAtbol|futbol;boxeo;nataci\xF3n;karaoke;concierto;cine|pel\xEDcula;videojuego;selfie;wifi;contrase\xF1a;superh\xE9roe;princesa;rey;payaso;mago;doctor|m\xE9dico;bombero;chef|cocinero;maestra|profesora;polic\xEDa;ladr\xF3n;boda;cumplea\xF1os;navidad;halloween;d\xEDa de muertos;pir\xE1mide;estatua de la libertad;dinosaurio;unicornio;gorila;koala;pavo real;medusa;foca;hipop\xF3tamo;gallina;gusano;pulga;esqueleto;coraz\xF3n;huella;sombra;espejo;puente colgante;elevador;escalera el\xE9ctrica;sem\xE1foro;tesoro;mapa del tesoro;ancla;br\xFAjula;telescopio;microscopio;im\xE1n;bomba;ajedrez;dado|dados;carta|cartas;rompecabezas;columpio;resbaladilla|tobog\xE1n;papalote|cometa;yoyo;trompo;canicas;burbujas;chicle;palomitas;sushi;espagueti;huevo frito|huevo;aguacate;elote;chile;lim\xF3n;queso;salchicha;sopa;hielo;chocolate;malteada;siesta;pesadilla;dormir;bailar;llorar;estornudar;pescar;saltar la cuerda;tropezar;dieta;resfriado;ascensor;eclipse;terremoto;inundaci\xF3n;invierno;primavera;luna llena;estrella fugaz;arena movediza;caja fuerte;banco;gasolinera;aeropuerto;biblioteca;circo;zool\xF3gico;cementerio;casa embrujada;casa del \xE1rbol;alfombra m\xE1gica;l\xE1mpara m\xE1gica;varita m\xE1gica;bola de cristal;caballo de Troya;hombre lobo;zombi|zombie;momia;dentista;peluquero;cartero;astillero;buzo;surfista;equilibrista;ventr\xEDlocuo;espantap\xE1jaros;reno;colibr\xED;ajolote;chapul\xEDn|saltamontes;alebrije;nopal;sarape;trajinera;metro;taxi;gr\xFAa;excavadora;globo terr\xE1queo;enchufe;control remoto;pila|bater\xEDa;candado;calcetines rotos;pa\xF1al;chup\xF3n;biber\xF3n;carriola;anillo;corbata;cintur\xF3n;botas;bufanda;guantes;traje de ba\xF1o".split(";").map((x) => {
  let [n2, ...a] = x.split("|");
  return { n: n2, a };
}), llano = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

// server/ojo.ts
var import_node_fs2 = __toESM(require("node:fs")), import_node_path2 = __toESM(require("node:path")), import_node_zlib2 = __toESM(require("node:zlib")), N = 14, O = 4, D2 = null, datos = () => {
  if (D2) return D2;
  let f = [import_node_path2.default.join(process.cwd(), "data/garabatos.json.gz"), import_node_path2.default.join(__dirname, "../data/garabatos.json.gz")].find((p) => import_node_fs2.default.existsSync(p)), j = JSON.parse(import_node_zlib2.default.gunzipSync(import_node_fs2.default.readFileSync(f)).toString()), b = (s) => {
    let x = Buffer.from(s, "base64");
    return x.buffer.slice(x.byteOffset, x.byteOffset + x.length);
  };
  return D2 = { h: j.h, W1: new Int8Array(b(j.w1)), s1: new Float32Array(b(j.s1)), b1: new Float32Array(b(j.b1)), W2: new Int8Array(b(j.w2)), s2: new Float32Array(b(j.s2)), b2: new Float32Array(b(j.b2)), m: j.m };
}, rasgos = (d) => {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let s of d) for (let i = 0; i < s.length; i += 2)
    x0 = Math.min(x0, s[i]), x1 = Math.max(x1, s[i]), y0 = Math.min(y0, s[i + 1]), y1 = Math.max(y1, s[i + 1]);
  let k = (N - 2) / Math.max(x1 - x0, y1 - y0, 1e-6), ox = N / 2 - (x0 + x1) / 2 * k, oy = N / 2 - (y0 + y1) / 2 * k, g2 = new Float32Array(O * N * N);
  for (let s of d) for (let i = 2; i < s.length; i += 2) {
    let X = s[i - 2] * k + ox, Y = s[i - 1] * k + oy, dx = s[i] * k + ox - X, dy = s[i + 1] * k + oy - Y, L3 = Math.hypot(dx, dy);
    if (!L3) continue;
    let n2 = Math.max(1, Math.ceil(L3 / 0.35)), w = L3 / n2, a = (Math.atan2(dy, dx) / Math.PI * O % O + O) % O, a0 = Math.floor(a), fa = a - a0;
    for (let q = 0; q < n2; q++) {
      let px = X + dx * (q + 0.5) / n2 - 0.5, py = Y + dy * (q + 0.5) / n2 - 0.5, fx = Math.floor(px), fy = Math.floor(py), ux = px - fx, uy = py - fy;
      for (let e2 = 0; e2 < 8; e2++) {
        let x = fx + (e2 & 1), y = fy + (e2 >> 1 & 1);
        x < 0 || x >= N || y < 0 || y >= N || (g2[(a0 + (e2 >> 2)) % O * N * N + y * N + x] += w * (e2 & 1 ? ux : 1 - ux) * (e2 & 2 ? uy : 1 - uy) * (e2 & 4 ? fa : 1 - fa));
      }
    }
  }
  let t = 0;
  for (let i = 0; i < g2.length; i++)
    g2[i] = Math.min(1.5, g2[i]), t += g2[i] * g2[i];
  t = Math.sqrt(t) + 1e-6;
  for (let i = 0; i < g2.length; i++) g2[i] = g2[i] / t * 10;
  return g2;
}, mira = (d) => {
  let { h, W1, s1, b1, W2, s2, b2 } = datos(), x = rasgos(d), n2 = x.length, m = b2.length, a = new Float32Array(h), o = new Float32Array(m);
  for (let i = 0; i < h; i++) {
    let v = 0;
    for (let j = 0; j < n2; j++) v += x[j] * W1[i * n2 + j];
    a[i] = Math.max(0, v * s1[i] + b1[i]);
  }
  for (let i = 0; i < m; i++) {
    let v = 0;
    for (let j = 0; j < h; j++) v += a[j] * W2[i * h + j];
    o[i] = v * s2[i] + b2[i];
  }
  return o;
};

// server/games/garabato.ts
var CASA = "casa", LETRA = /[a-zñáéíóúü]/i, COLORES = ["#1d1b26", "#2456d6", "#d1344b", "#137a4a", "#7a35c9", "#b8560f"], mascara = (s) => s.pal ? [...s.pal.n].map((x, i) => LETRA.test(x) ? s.ve.includes(i) ? x : "_" : x).join("") : "", quien = (s) => s.turnos[s.i], pub4 = (s, now) => ({ k: "estado", i: s.i, n: s.turnos.length, de: quien(s), fase: s.fase, resta: s.hasta - now, dur: s.dur, mas: mascara(s), ya: s.ya, pts: s.pts, casa: s.casa, pal: s.fase === "muestra" ? s.pal?.n : void 0 }), avisa = (c, now) => {
  let s = c.s;
  c.todos(pub4(s, now)), s.fase === "elige" && c.a(quien(s), { k: "ops", l: s.ops.map((o) => o.n) }), s.fase === "dibuja" && c.a(quien(s), { k: "palabra", p: s.pal.n });
}, saca = (s, conBots) => {
  let l2 = [];
  for (; l2.length < 3; ) {
    let deExtra = !conBots && !s.casa && Math.random() < 0.4, i = Math.floor(Math.random() * (deExtra ? EXTRAS : DIBUJOS).length), x = (deExtra ? EXTRAS : DIBUJOS)[i], q = { n: x.n, a: x.a, i: deExtra ? -1 : i };
    !s.usadas.includes(q.n) && !l2.some((o) => o.n === q.n) && l2.push(q);
  }
  return l2;
}, turno = (c, now) => {
  let s = c.s;
  for (; s.i < s.turnos.length && !s.casa && !c.jug.some((j) => j.pid === quien(s) && (j.bot || j.ok)); ) s.i++;
  if (s.i >= s.turnos.length)
    return s.fase = "fin", c.todos(pub4({ ...s, i: s.turnos.length - 1 }, now)), c.fin(puestos(c.jug.map((j) => ({ pid: j.pid, pts: s.pts[j.pid] }))).map((p) => ({ ...p, mejor: p.pts })));
  s.tr = [], s.np = 0, s.ya = {}, s.ve = [], s.plan = [], s.dichas = [], s.pal = null, s.aciertos = 0, s.ops = saca(s, c.jug.some((j) => j.bot));
  let b = c.jug.find((j) => j.pid === quien(s))?.bot;
  s.fase = "elige", s.hasta = now + (s.casa ? 900 : b ? 2600 : 12e3), (s.casa || b) && (s.ops = s.ops.filter((o) => o.i >= 0).slice(0, 1)), avisa(c, now);
}, empieza = (c, k, now) => {
  let s = c.s, seg = s.dur;
  s.pal = s.ops[k] ?? s.ops[0], s.usadas.push(s.pal.n), s.fase = "dibuja", s.hasta = now + seg;
  let b = c.jug.find((j) => j.pid === quien(s))?.bot;
  if (s.casa || b) {
    let d = azar(datos().m[s.pal.i]), col = azar(COLORES), tot2 = d.reduce((n2, t2) => n2 + t2.length / 2 + 5, 0), paso2 = Math.min(150, seg * 0.55 / tot2), t = now + 900, y1 = 0, x1 = 0;
    for (let q of d) for (let i = 0; i < q.length; i += 2)
      x1 = Math.max(x1, q[i]), y1 = Math.max(y1, q[i + 1]);
    let e2 = 2.35, ox = 500 - x1 * e2 / 2, oy = 350 - y1 * e2 / 2;
    d.forEach((q, j) => {
      for (let i = 0; i < q.length; i += 2)
        s.plan.push({ t, k: i ? 1 : 0, x: Math.round(ox + q[i] * e2), y: Math.round(oy + q[i + 1] * e2), c: col }), t += paso2;
      t += paso2 * 5 + (j ? 0 : 60);
    });
  }
  for (let j of c.jug) j.bot && (s.bot[j.pid] = now + seg * [0, 0.4, 0.3, 0.2][j.bot] * (0.8 + Math.random() * 0.5) + (b ? 5e3 : 0));
  c.todos({ k: "limpia" }), avisa(c, now);
}, muestra = (c, now) => {
  let s = c.s;
  s.fase = "muestra", s.hasta = now + 5200;
  let d = quien(s), otros = c.jug.filter((j) => j.pid !== d && (j.bot || j.ok)).length;
  if (!s.casa && s.aciertos && otros) {
    let g2 = Math.round(280 * s.aciertos / otros / 10) * 10;
    s.ya[d] = g2, s.pts[d] += g2;
  }
  avisa(c, now);
}, lejos = (a, b) => {
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let q = [i];
    for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + +(a[i - 1] !== b[j - 1]));
    p = q;
  }
  return p[b.length];
}, sinArt2 = (x) => x.replace(/^(un|una|unos|unas|el|la|los|las) /, ""), dice = (c, pid, txt, now) => {
  let s = c.s;
  if (s.fase !== "dibuja" || !s.pal || pid === quien(s) || s.ya[pid] !== void 0 || !c.jug.some((j) => j.pid === pid)) return;
  let t = sinArt2(llano(txt)), l2 = [s.pal.n, ...s.pal.a].map(llano);
  if (!t) return;
  if (l2.some((x) => x === t || x.replace(/ /g, "") === t.replace(/ /g, "") || x.length > 4 && (x + "s" === t || x + "es" === t || x === t + "s"))) {
    let g2 = Math.round((100 + 300 * Math.max(0, s.hasta - now) / s.dur) / 10) * 10 + (s.aciertos ? 0 : 50);
    s.aciertos++, s.ya[pid] = g2, s.pts[pid] += g2, c.todos({ k: "bien", pid, g: g2, pts: s.pts, ya: s.ya }), c.a(pid, { k: "palabra", p: s.pal.n }), c.jug.every((j) => j.pid === quien(s) || s.ya[j.pid] !== void 0 || !j.bot && !j.ok) && (s.hasta = Math.min(s.hasta, now + 900), c.todos({ k: "resta", ms: s.hasta - now }));
    return;
  }
  let cerca2 = l2.some((x) => x.length > 3 && lejos(x, t) <= (x.length > 7 ? 2 : 1));
  s.dichas.push(t), c.todos({ k: "dijo", pid, t: txt, ...cerca2 ? { cerca: !0 } : {} });
}, entero = (x, a, b) => Math.max(a, Math.min(b, Math.round(+x) || 0)), garabato = {
  crear(jug, op, now) {
    datos();
    let solo = jug.length === 1, n2 = [1, 2, 3].includes(+op.n) ? +op.n : 2, seg = [45, 60, 80].includes(+op.seg) ? +op.seg : 60, s = { turnos: solo ? Array(8).fill(CASA) : Array.from({ length: n2 }, () => baraja(jug.map((j) => j.pid))).flat(), i: 0, dur: (solo ? 40 : seg) * 1e3, pts: Object.fromEntries(jug.map((j) => [j.pid, 0])), usadas: [], bot: {}, casa: solo, solo, ult: 0, tr: [], np: 0, ya: {}, ve: [], plan: [], dichas: [], pal: null, aciertos: 0, fase: "elige", hasta: now + 3200, ops: [] };
    return s.i = -1, s;
  },
  msg(c, pid, m, now) {
    let s = c.s, mio = quien(s) === pid;
    if (m.k === "a") return dice(c, pid, String(m.t ?? "").replace(new RegExp("\\p{C}", "gu"), "").trim().slice(0, 40), now);
    if (mio) {
      if (m.k === "elige" && s.fase === "elige" && s.ops[m.i]) return empieza(c, m.i, now);
      if (s.fase === "dibuja") {
        if (m.k === "t" && Array.isArray(m.p) && m.p.length >= 2 && m.p.length <= 160 && m.p.length % 2 === 0 && s.np < 9e3) {
          let p = m.p.map((x, i) => entero(x, -20, i % 2 ? 720 : 1020)), c0 = /^#[0-9a-f]{6}$/i.test(m.c) ? m.c : "#1d1b26", w = entero(m.w, 2, 60);
          return s.np += p.length / 2, m.r ? s.tr.push({ c: c0, w, p: p.slice(0, 2), r: 1 }) : m.n || !s.tr.length || s.tr[s.tr.length - 1].r ? s.tr.push({ c: c0, w, p }) : s.tr[s.tr.length - 1].p.push(...p), c.todos({ k: "t", de: pid, n: m.n || m.r ? 1 : 0, r: m.r ? 1 : 0, c: c0, w, p });
        }
        if (m.k === "borra")
          return s.tr = [], s.np = 0, c.todos({ k: "limpia", de: pid });
        if (m.k === "atras")
          return s.tr.pop(), c.todos({ k: "atras", de: pid });
      }
    }
  },
  tick(c, now) {
    let s = c.s;
    if (s.fase === "fin") return;
    if (now >= s.hasta)
      return s.fase === "elige" && s.i >= 0 ? empieza(c, Math.floor(Math.random() * s.ops.length), now) : s.fase === "dibuja" ? muestra(c, now) : (s.i++, turno(c, now));
    if (s.fase !== "dibuja") return;
    if (s.plan.length && now - s.ult > 90) {
      s.ult = now;
      let ac = [], n2 = 0, col = "", suelta2 = () => {
        ac.length && c.todos({ k: "t", de: quien(s), n: n2, r: 0, c: col, w: 9, p: ac }), ac = [];
      };
      for (; s.plan.length && s.plan[0].t <= now; ) {
        let q = s.plan.shift();
        col = q.c, q.k ? (ac.length || (n2 = 0), s.tr[s.tr.length - 1].p.push(q.x, q.y), ac.push(q.x, q.y)) : (suelta2(), n2 = 1, s.tr.push({ c: q.c, w: 9, p: [q.x, q.y] }), ac = [q.x, q.y]);
      }
      suelta2();
    }
    let u = 1 - (s.hasta - now) / s.dur, letras = [...s.pal.n].map((x, i) => LETRA.test(x) ? i : -1).filter((i) => i >= 0), tope = letras.length < 4 ? 1 : letras.length > 8 ? 3 : 2, toca2 = u > 0.82 ? 3 : u > 0.65 ? 2 : u > 0.45 ? 1 : 0;
    s.ve.length < Math.min(tope, toca2) && (s.ve.push(azar(letras.filter((i) => !s.ve.includes(i)))), c.todos({ k: "pista", mas: mascara(s) }));
    for (let j of c.jug) {
      if (!j.bot || j.pid === quien(s) || s.ya[j.pid] !== void 0 || now < s.bot[j.pid]) continue;
      s.bot[j.pid] = now + [0, 9e3, 6200, 4200][j.bot] * (0.7 + Math.random() * 0.7);
      let d = s.tr.filter((t) => !t.r && t.c !== "#ffffff" && t.p.length >= 4).map((t) => t.p);
      if (!d.length || d.reduce((n2, t) => n2 + t.length, 0) < 16) break;
      let o = mira(d), mas = mascara(s), l2 = DIBUJOS.map((x, i) => ({ x, v: o[i] })).filter(({ x }) => x.n.length === mas.length && !s.dichas.includes(sinArt2(llano(x.n))) && [...x.n].every((q, i) => mas[i] === "_" ? LETRA.test(q) : mas[i] === q)).sort((a, b) => b.v - a.v);
      if (!l2.length) break;
      let e2 = l2.slice(0, [0, 6, 4, 2][j.bot]), w = e2.map((q) => Math.exp((q.v - e2[0].v) * 0.8)), tot2 = w.reduce((a, b) => a + b, 0), r = Math.random() * tot2, k = 0;
      for (; k < e2.length - 1 && (r -= w[k]) > 0; ) k++;
      dice(c, j.pid, e2[k].x.n, now);
      break;
    }
  },
  sale(c, pid, now) {
    let s = c.s;
    quien(s) === pid && (s.fase === "elige" || s.fase === "dibuja") && (s.pal ? muestra(c, now) : (s.i++, turno(c, now)));
  },
  vista(c, pid, now) {
    let s = c.s, sabe = !!pid && (pid === quien(s) || s.ya[pid] !== void 0);
    return { ...pub4(s, now), tr: s.tr, ops: pid === quien(s) && s.fase === "elige" ? s.ops.map((o) => o.n) : void 0, palabra: sabe ? s.pal?.n : void 0 };
  }
};

// server/salas.ts
var LOGICA = { ajedrez, carreras, cultura, abismo, bomba, royale, tropezon, golf, garabato }, BOTS = ["Canela", "Tuerca", "Pixel", "Do\xF1a Chispa", "Rayito", "Topo", "Clavito", "Mostaza", "Nube", "Pancho", "Lupe", "Cometa", "Biznaga", "\xD1o\xF1o", "Trueno", "Chamoy", "Pinole", "Tlacuache", "Tornillo", "Canica", "Bolillo", "Chicharra", "Rel\xE1mpago", "Matraca", "Pepita"], PILS = ["caballero", "maga", "barbaro", "picaro", "encapuchada", "huesos", "nigromante", "vikingo"], KS = ["k_rojo", "k_azul", "k_lima", "k_rosa", "k_negro", "k_cobre", "k_oro"], EJ = ["sombra", "jade", "hielo", "infernal", "solar"], Sala = class _Sala {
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
  publica = !1;
  solo = !1;
  metas = [];
  cue = {};
  get info() {
    return JUEGOS[this.juego];
  }
  get L() {
    return LOGICA[this.juego];
  }
  ctx() {
    return { s: this.s, jug: this.jug, op: this.op, todos: (m) => this.todos({ t: "g", d: m }), a: (p, m) => this.a(p, { t: "g", d: m }), fin: (p) => this.termina(p), suma: (p, k, v = 1, max) => this.suma(p, k, v, max) };
  }
  lasMetas() {
    return (METAS_DE[this.juego] ?? []).filter((m) => this.metas.includes(m.id));
  }
  suma(pid, k, v, max = !1) {
    if (this.jug.find((j) => j.pid === pid)?.bot !== 0) return;
    let q = this.cue[pid] ??= {};
    q[k] = max ? Math.max(q[k] ?? 0, v) : (q[k] ?? 0) + v, this.lasMetas().some((m) => m.k === k) && this.a(pid, { t: "metas", ids: this.metas, c: q });
  }
  todos(m) {
    let porInst = /* @__PURE__ */ new Map();
    for (let c of this.cons.values()) {
      let l2 = porInst.get(c.inst);
      l2 ? l2.push(c) : porInst.set(c.inst, [c]);
    }
    for (let l2 of porInst.values()) grupo(l2, m);
  }
  a(pid, m) {
    this.cons.get(pid)?.manda(m);
  }
  meta() {
    return { cod: this.cod, juego: this.juego, publica: this.publica, estado: this.estado, n: this.jug.length, max: this.info.max, esp: this.esp.size, host: this.jug.find((j) => j.pid === this.host)?.nombre ?? "", jug: this.jug.map((j) => ({ nombre: j.nombre, avatar: j.avatar, marco: j.marco })) };
  }
  pub() {
    return { cod: this.cod, juego: this.juego, publica: this.publica, solo: this.solo, estado: this.estado, host: this.host, op: this.op, jug: this.jug, esp: [...this.esp].map(([pid, e2]) => ({ pid, ...e2 })), res: this.res };
  }
  avisa() {
    this.todos({ t: "sala", s: this.pub() });
  }
  entra(c, f, ver = !1) {
    this.toca = Date.now(), this.vacia = 0, this.cons.set(c.pid, c), this.lejos.delete(c.pid);
    let j = this.jug.find((x) => x.pid === c.pid);
    j ? (j.ok = !0, Object.assign(j, f, { pid: c.pid })) : !ver && this.estado === "espera" && this.jug.length < this.info.max ? (this.esp.delete(c.pid), this.jug.push({ ...f, bot: 0, ok: !0, listo: !1 })) : this.esp.set(c.pid, { nombre: f.nombre, avatar: f.avatar }), this.jug.some((x) => x.pid === this.host && !x.bot) || (this.host = this.jug.find((x) => !x.bot)?.pid ?? c.pid), this.avisa(), this.a(c.pid, { t: "chats", l: this.chat.slice(-30) }), this.s && j && this.metas.length && this.a(c.pid, { t: "metas", ids: this.metas, c: this.cue[c.pid] ?? {} }), this.s && this.a(c.pid, { t: "juego", v: this.L.vista(this.ctx(), j ? c.pid : null, Date.now()) });
  }
  /** Se cayó la conexión: se le guarda el lugar un momento. */
  cae(pid) {
    this.cons.delete(pid);
    let j = this.jug.find((x) => x.pid === pid);
    j ? (j.ok = !1, this.lejos.set(pid, Date.now()), this.avisa()) : this.esp.delete(pid) && this.avisa();
  }
  sale(pid) {
    this.cons.delete(pid), this.lejos.delete(pid), this.esp.delete(pid);
    let i = this.jug.findIndex((x) => x.pid === pid);
    i >= 0 && (this.estado === "juega" && (this.jug[i].ok = !1, this.L.sale?.(this.ctx(), pid, Date.now())), this.estado !== "juega" && this.jug.splice(i, 1)), this.host === pid && (this.host = this.jug.find((x) => !x.bot && x.ok)?.pid ?? [...this.esp.keys()][0] ?? ""), this.avisa();
  }
  bot(nivel) {
    if (this.estado === "juega" || this.jug.length >= this.info.max) return;
    let usados = new Set(this.jug.map((j) => j.nombre)), nombre = azar(BOTS.filter((b) => !usados.has(b))), n2 = Math.max(1, Math.min(3, nivel | 0 || 2)), pil = PILS.filter((p) => !this.jug.some((j) => j.eq.piloto === p));
    this.jug.push({ pid: "bot-" + Math.random().toString(36).slice(2, 9), nombre, avatar: azar(AVATARES).id, marco: "m_liso", nivel: n2 * 5, trofeos: n2 * 260, bot: n2, ok: !0, listo: !0, eq: { ejercito: azar(EJ), piloto: azar(pil.length ? pil : PILS), kart: azar(KS) } });
  }
  empieza() {
    if (this.estado === "juega") return "";
    if (this.jug = this.jug.filter((j) => j.bot || j.ok), this.juego === "royale" && !this.solo) {
      let n2 = this.op.rel ?? 2;
      for (; n2 && this.jug.length < this.info.max; )
        this.bot(n2), this.jug[this.jug.length - 1].rel = !0;
      if (this.jug.length < 2) return "Falta un rival: invita a alguien o activa los bots.";
    }
    if (this.jug.length < this.info.min) return `Faltan jugadores: m\xEDnimo ${this.info.min}. Puedes a\xF1adir un bot.`;
    if (this.estado = "juega", this.res = null, this.humanos = this.jug.filter((j) => !j.bot).length, this.toca = Date.now(), this.s = this.L.crear(this.jug, this.op, Date.now()), this.metas = eligeMetas(this.juego, this.jug.length), this.cue = {}, this.avisa(), this.metas.length) for (let j of this.jug) j.bot || this.a(j.pid, { t: "metas", ids: this.metas, c: {} });
    for (let pid of this.cons.keys()) this.a(pid, { t: "juego", nuevo: !0, v: this.L.vista(this.ctx(), this.jug.some((j) => j.pid === pid) ? pid : null, Date.now()) });
    return "";
  }
  termina(p) {
    if (this.estado !== "juega") return;
    for (let x of p)
      if ((x.gano || x.pos === 1) && this.suma(x.pid, "top1", 1), x.pos <= 3 && this.suma(x.pid, "top3", 1), x.pos <= 5 && this.suma(x.pid, "top5", 1), !x.extra && this.metas.length) {
        let ok = this.lasMetas().filter((m) => (this.cue[x.pid]?.[m.k] ?? 0) >= m.n);
        x.extra = { mo: ok.reduce((a, m) => a + PAGA_META[m.nivel], 0), metas: ok.map((m) => m.txt), via: [] };
      }
    this.estado = "fin", this.tFin = Date.now();
    let n2 = this.jug.length, UMB = { ajedrez: 0, carreras: 1, cultura: 5e3, abismo: 3500, bomba: 8, royale: 3, tropezon: 150, golf: 250, garabato: 900 };
    n2 === 1 && (p[0].gano = p[0].pts >= UMB[this.juego]);
    let empate = n2 > 1 && p.every((x) => x.pos === 1) && !p.some((x) => x.gano);
    this.res = [...p].sort((a, b) => a.pos - b.pos).map((x) => {
      let j = this.jug.find((q) => q.pid === x.pid);
      return { ...x, nombre: j.nombre, avatar: j.avatar, marco: j.marco, bot: j.bot };
    });
    for (let x of p) {
      let j = this.jug.find((q) => q.pid === x.pid);
      j && !j.bot && this.a(j.pid, { t: "_premio", d: { juego: this.juego, pos: x.pos, n: n2, gano: x.gano, empate, pts: x.pts, mejor: x.mejor, extra: x.extra, humanos: this.humanos, bot: Math.max(0, ...this.jug.map((q) => q.bot)), publica: this.publica, solo: n2 === 1, diaria: !!this.op.diaria && n2 === 1 && this.op.dia === hoy() } });
    }
    this.jug.forEach((j) => j.listo = !1), this.jug = this.jug.filter((j) => !j.rel), this.avisa();
  }
  tick(now) {
    for (let [pid, t] of this.lejos) now - t > (this.estado === "juega" ? 3e4 : 12e3) && this.sale(pid);
    if (this.estado === "juega" && this.s) try {
      this.L.tick?.(this.ctx(), now);
    } catch (e2) {
      console.error("tick", this.juego, e2);
    }
    this.cons.size ? this.vacia = 0 : this.vacia ||= now;
  }
  get muerta() {
    return this.vacia > 0 && Date.now() - this.vacia > 45e3;
  }
  exporta() {
    return { cod: this.cod, juego: this.juego, jug: this.jug, estado: this.estado, host: this.host, s: this.s, op: this.op, res: this.res, humanos: this.humanos, chat: this.chat.slice(-30), publica: this.publica, solo: this.solo };
  }
  static importa(d) {
    let s = new _Sala(d.cod, d.juego);
    Object.assign(s, d);
    let n2 = Date.now();
    for (let j of s.jug) j.bot || (j.ok = !1, s.lejos.set(j.pid, n2));
    return s.vacia = 0, s.toca = n2, s;
  }
}, grupo = (l2, m) => {
  for (let c of l2) c.manda(m);
}, ponGrupo = (f) => {
  grupo = f;
};

// server/index.ts
var salas = /* @__PURE__ */ new Map(), clis = /* @__PURE__ */ new Set(), porPid = /* @__PURE__ */ new Map(), crudo = (c, s) => {
  c.ws.readyState === 1 && c.ws.send(s);
}, pubInst = (inst, m) => redis?.publish("i:" + inst, JSON.stringify(m)).catch(() => {
});
ponGrupo((l2, m) => {
  if (l2[0].inst !== INST) {
    pubInst(l2[0].inst, { k: "out", pids: l2.map((c) => c.pid), m });
    return;
  }
  let s = JSON.stringify(m);
  for (let c of l2) crudo(c, s);
});
var lejana = (pid, inst) => ({ pid, inst, manda: (m) => pubInst(inst, { k: "out", pids: [pid], m }) });
redisSub && (redisSub.subscribe("i:" + INST).catch(() => {
}), redisSub.on("message", (_c, txt) => {
  let d = JSON.parse(txt);
  if (d.k === "out") for (let pid of d.pids) {
    let c = porPid.get(pid);
    c && (d.m.t === "_premio" ? premia(c, d.m.d) : (d.m.t === "sala" && (c.lejana = d.de ?? c.lejana), crudo(c, JSON.stringify(d.m))));
  }
  else if (d.k === "in") {
    let s = salas.get(d.cod);
    s ? enSala(s, lejana(d.pid, d.inst), d.f, d.m) : pubInst(d.inst, { k: "out", pids: [d.pid], m: { t: "nosala" } });
  } else if (d.k === "adopta") {
    let s = Sala.importa(d.s);
    salas.set(s.cod, s);
    for (let pid of d.pids) {
      let c = porPid.get(pid);
      c && (c.lejana = "", c.sala = s.cod, s.entra(c, asiento(c.p), d.esp.includes(pid)));
    }
    publica();
  }
}));
var tPub = 0, publica = (forzar = !1) => {
  if (!redis || !forzar && Date.now() - tPub < 12e3 || (tPub = Date.now(), !salas.size)) return;
  let m = redis.pipeline();
  m.hset("lobby", INST, JSON.stringify({ t: Date.now(), on: clis.size, l: [...salas.values()].filter((s) => s.publica && s.cons.size).map((s) => s.meta()) }));
  for (let s of salas.values()) s.cons.size && m.set("s:" + s.cod, JSON.stringify({ inst: INST, t: Date.now(), d: s.exporta() }), "EX", 120);
  m.exec().catch(() => {
  });
}, lobbyCache = { t: 0, l: [], on: 0 }, lobby = async () => {
  let mias = [...salas.values()].filter((s) => s.publica && s.cons.size).map((s) => s.meta());
  if (redis && Date.now() - lobbyCache.t > 6e3) {
    lobbyCache.t = Date.now();
    let l2 = [], on = 0;
    try {
      let h = await redis.hgetall("lobby");
      for (let [i, v] of Object.entries(h)) {
        let d = JSON.parse(v);
        if (Date.now() - d.t > 4e4) {
          redis.hdel("lobby", i).catch(() => {
          });
          continue;
        }
        i !== INST && (l2.push(...d.l), on += d.on);
      }
    } catch {
    }
    lobbyCache.l = l2, lobbyCache.on = on;
  }
  return { t: "lobby", on: clis.size + lobbyCache.on, l: [...mias, ...lobbyCache.l] };
}, asiento = (p) => ({ pid: p.id, nombre: p.nombre, avatar: p.avatar, marco: p.marco, nivel: nivelDe(p.xp).nivel, trofeos: p.trofeos, eq: p.equipo }), mandaPerfil = (c, extra = {}) => c.manda({ t: "perfil", p: c.p, ficha: sella(c.p), ...extra }), premia = (c, d) => {
  let p = c.p;
  if (!p) return;
  alDia(p);
  let n0 = nivelDe(p.xp).nivel, l0 = ligaDe(p.trofeos), st = p.stats[d.juego] ??= { j: 0, g: 0, mejor: 0 };
  d.abandono || st.j++, d.gano && st.g++;
  let record = (d.mejor ?? 0) > st.mejor;
  record && (st.mejor = d.mejor);
  let tr = 0;
  d.humanos >= 2 ? (tr = d.empate ? 5 : Math.round(30 - 48 * (d.pos - 1) / Math.max(1, d.n - 1)), tr < 0 ? tr = Math.round(tr * l0.pierde) : d.publica || (tr = Math.ceil(tr * 0.6))) : d.gano && p.trofeos < TOPE_BOTS && (tr = d.solo ? 6 : [0, 6, 10, 16][d.bot]), tr = Math.max(-p.trofeos, tr), d.humanos < 2 && (tr = Math.min(tr, TOPE_BOTS - p.trofeos)), p.trofeos += tr, p.maxTrofeos = Math.max(p.maxTrofeos, p.trofeos);
  let desempeno = d.solo ? d.gano ? 1 : 0.4 : 1 - (d.pos - 1) / Math.max(1, d.n), k = d.humanos >= 2 ? 1.5 : 1, xp = d.abandono ? 0 : Math.round((20 + 40 * desempeno + (d.gano ? 20 : 0)) * k), mo = d.abandono ? 0 : Math.round((8 + 18 * desempeno + (d.gano ? 14 : 0)) * k), cumplidas = [];
  if (!d.abandono) for (let m of misionesDe(p.dia)) {
    if (m.juego && m.juego !== d.juego) continue;
    let v = p.misiones[m.id] ?? 0;
    if (m.tipo === "juega") v++;
    else if (m.tipo === "gana") v += +d.gano;
    else if (m.tipo === "gente") v += +(d.humanos >= 2);
    else {
      let k2 = "x_" + d.juego;
      p.misiones[k2] || (p.misiones[k2] = 1, v++);
    }
    p.misiones[m.id] = Math.min(m.meta, v), p.misiones[m.id] >= m.meta && !p.cobradas.includes(m.id) && (p.cobradas.push(m.id), xp += m.xp, mo += m.monedas, cumplidas.push(m.texto));
  }
  let nuevos = [];
  if (d.extra) {
    mo += d.extra.mo;
    for (let id of d.extra.via) {
      let x = HALLAZGOS.find((q) => q.id === id);
      x && !(p.bit ??= []).includes(id) && (p.bit.push(id), mo += RAREZA[x.r].mo, nuevos.push(id));
    }
  }
  p.xp += xp;
  let n1 = nivelDe(p.xp).nivel;
  for (let i = n0; i < n1; i++) mo += 60 + i * 10;
  p.monedas += mo, p.ptsSemana += Math.max(0, tr) + Math.round(xp / 10);
  let logros = LOGROS.filter((l2) => !p.logros.includes(l2.id) && l2.ok(p));
  for (let l2 of logros)
    p.logros.push(l2.id), p.monedas += l2.monedas, mo += l2.monedas;
  d.gano && !d.abandono && marca("g:" + d.juego, p.id, 1, "suma");
  let diaria = !1;
  d.diaria && p.diaria !== hoy() && (p.diaria = hoy(), diaria = !0, marca("dia:" + hoy(), p.id, d.pts, "max", 86400 * 3));
  let l1 = ligaDe(p.trofeos);
  guardaPerfil(p), mandaPerfil(c, { premio: { ...d, tr, xp, mo, nivel: n1 > n0 ? n1 : 0, liga: l1.i > l0.i ? l1.id : "", baja: l1.i < l0.i ? l1.id : "", div: l1.etiqueta !== l0.etiqueta ? l1.etiqueta : "", logros: logros.map((l2) => l2.id), cumplidas, nuevos, record, diaria, xpNivel: xpDeNivel(n1) } });
}, LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ", codigo = () => {
  let c;
  do
    c = Array.from({ length: 4 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join("");
  while (salas.has(c));
  return c;
}, limpiaOp = (o) => {
  let r = {};
  if (o && typeof o == "object") for (let k of ["min", "color", "nivel", "pista", "vueltas", "n", "cats", "diaria", "rel", "ronda", "seg"]) k in o && (r[k] = k === "cats" ? Array.isArray(o[k]) ? o[k].slice(0, 20).map(String) : [] : typeof o[k] == "object" ? void 0 : o[k]);
  return r.diaria && (r.dia = hoy()), r;
}, fuera = (c, abandono = !0) => {
  if (c.lejana) pubInst(c.lejana, { k: "in", cod: c.sala, pid: c.pid, inst: INST, m: { t: "salir" } });
  else {
    let s = salas.get(c.sala);
    s && saleDe(s, c, abandono);
  }
  c.sala = c.lejana = "";
}, saleDe = (s, c, castiga) => {
  if (castiga && s.estado === "juega" && s.humanos >= 2 && s.jug.some((j) => j.pid === c.pid)) {
    let m = { t: "_premio", d: { juego: s.juego, pos: s.jug.length, n: s.jug.length, gano: !1, empate: !1, pts: 0, humanos: s.humanos, bot: 0, publica: s.publica, solo: !1, abandono: !0 } };
    c.inst === INST ? premia(c, m.d) : c.manda(m);
  }
  s.sale(c.pid);
}, entra = async (c, cod, ver) => {
  cod = cod.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4), c.sala && c.sala !== cod && fuera(c);
  let s = salas.get(cod);
  if (!s && redis) {
    let j = await redis.get("s:" + cod).catch(() => null), d = j ? JSON.parse(j) : null;
    if (d && d.inst !== INST && Date.now() - d.t < 4e4) {
      c.sala = cod, c.lejana = d.inst, pubInst(d.inst, { k: "in", cod, pid: c.pid, inst: INST, f: asiento(c.p), m: { t: "entra", ver } });
      return;
    }
    d && (s = Sala.importa(d.d), salas.set(cod, s));
  }
  if (!s)
    return c.sala = "", c.manda({ t: "nosala" });
  c.sala = cod, c.lejana = "", s.entra(c, asiento(c.p), ver), publica();
}, enSala = (s, c, f, m) => {
  s.toca = Date.now();
  let soy = s.host === c.pid;
  switch (m.t) {
    case "entra":
      return s.entra(c, f, m.ver);
    case "cae":
      return s.cae(c.pid);
    case "salir":
      return saleDe(s, c, !0);
    case "g":
      s.estado === "juega" && s.s && m.d && typeof m.d == "object" && s.L.msg?.(s.ctx(), c.pid, m.d, Date.now());
      return;
    case "reac":
      return s.todos({ t: "reac", pid: c.pid, e: m.e });
    case "chat": {
      let x = { pid: c.pid, n: m.n, m: m.m };
      return s.chat.push(x), s.chat.length > 40 && s.chat.shift(), s.todos({ t: "chat", ...x });
    }
    case "listo": {
      let j = s.jug.find((x) => x.pid === c.pid);
      j && (j.listo = !j.listo, s.avisa());
      return;
    }
    case "sentar": {
      if (s.estado === "juega") return;
      let i = s.jug.findIndex((x) => x.pid === c.pid);
      if (i >= 0) {
        let [j] = s.jug.splice(i, 1);
        s.esp.set(c.pid, { nombre: j.nombre, avatar: j.avatar });
      } else s.jug.length < s.info.max && (s.esp.delete(c.pid), s.jug.push({ ...f, bot: 0, ok: !0, listo: !1 }));
      return s.avisa();
    }
    case "op":
      soy && s.estado !== "juega" && (Object.assign(s.op, limpiaOp(m.op)), "publica" in m && (s.publica = !!m.publica), s.avisa());
      return;
    case "bot":
      if (soy && s.estado !== "juega") {
        if (m.quita) s.jug = s.jug.filter((j) => !(j.bot && j.pid === m.quita));
        else if (m.sube) {
          let j = s.jug.find((x) => x.pid === m.sube && x.bot);
          j && (j.bot = j.bot % 3 + 1, j.nivel = j.bot * 5, j.trofeos = j.bot * 260);
        } else s.bot(m.nivel);
        s.avisa();
      }
      return;
    case "saca":
      soy && m.pid !== c.pid && s.estado !== "juega" && (s.a(m.pid, { t: "fuera" }), s.sale(m.pid));
      return;
    case "iniciar":
      if (soy) {
        let e2 = s.empieza();
        e2 && c.manda({ t: "aviso", m: e2 });
      }
      return;
  }
}, maneja = async (c, m) => {
  if (m.t === "hola") {
    let p2 = m.ficha ? abreFicha(m.ficha) : null;
    if (p2) {
      let r = await leePerfil(p2.id);
      r && r.rev > p2.rev && (p2 = r);
    }
    if (!p2) {
      if (!m.nombre) return c.manda({ t: "quien" });
      p2 = nuevoPerfil(m.nombre);
    }
    let otra = porPid.get(p2.id);
    otra && otra !== c && (otra.manda({ t: "otra" }), otra.p = null, setTimeout(() => otra.ws.close(4001), 100)), c.p = p2, c.pid = p2.id, porPid.set(p2.id, c);
    let bono = alDia(p2);
    await guardaPerfil(p2), mandaPerfil(c, { bono, racha: p2.racha, fijo: !!redis }), m.sala && await entra(c, m.sala, !!m.ver);
    return;
  }
  let p = c.p;
  if (p) {
    switch (m.t) {
      case "lobby":
        c.lobby = !!m.ver, c.lobby && c.manda(await lobby());
        return;
      case "crear": {
        if (!(m.juego in JUEGOS)) return;
        fuera(c);
        let s = new Sala(codigo(), m.juego);
        s.publica = !!m.publica && !m.solo, s.solo = !!m.solo, s.op = limpiaOp(m.op), salas.set(s.cod, s), c.sala = s.cod, s.host = c.pid, s.entra(c, asiento(p));
        let nb = Math.max(0, Math.min(JUEGOS[s.juego].max - 1, m.bots | 0));
        for (let i = 0; i < nb; i++) s.bot(m.nivel);
        m.ya ? s.empieza() : s.avisa(), publica(!0);
        return;
      }
      case "rapida": {
        if (!(m.juego in JUEGOS)) return;
        let l2 = (await lobby()).l.filter((x) => x.juego === m.juego && x.estado === "espera" && x.n < x.max && x.cod !== c.sala).sort((a, b) => b.n - a.n);
        return l2.length ? entra(c, l2[0].cod, !1) : maneja(c, { t: "crear", juego: m.juego, publica: !0, op: {} });
      }
      case "unir":
        return entra(c, String(m.cod ?? ""), !!m.ver);
      case "salir":
        fuera(c);
        return;
      case "rank": {
        let k = m.k === "dia" ? "dia:" + hoy() : m.k === "semana" ? "sem:" + p.semana : m.k === "liga" ? "liga" : m.k in JUEGOS ? "g:" + m.k : "liga";
        return c.manda({ t: "rank", k: m.k, ...await top(k, p.id) });
      }
      case "comprar": {
        let i = CATALOGO.get(m.id);
        return !i || tiene(p, i.id) ? void 0 : nivelDe(p.xp).nivel < i.nivel ? c.manda({ t: "aviso", m: `Se desbloquea en el nivel ${i.nivel}` }) : p.monedas < i.precio ? c.manda({ t: "aviso", m: `Te faltan ${i.precio - p.monedas} monedas` }) : (p.monedas -= i.precio, p.items.push(i.id), equipa(p, i), await guardaPerfil(p), mandaPerfil(c, { compra: i.id }));
      }
      case "equipar": {
        let i = CATALOGO.get(m.id);
        if (!i || !tiene(p, i.id)) return;
        equipa(p, i), await guardaPerfil(p), mandaPerfil(c), refresca(c);
        return;
      }
      case "nombre": {
        let n2 = limpiaNombre(m.n);
        if (n2.length < 2) return;
        p.nombre = n2, await guardaPerfil(p), mandaPerfil(c), refresca(c);
        return;
      }
      case "ping":
        return c.manda({ t: "pong", x: m.x, now: Date.now() });
    }
    if (c.sala) {
      if (m.t === "reac") {
        let r = REACCIONES.find((x) => x.id === m.e);
        if (!r || !tiene(p, r.id) || Date.now() - c.tReac < 250) return;
        c.tReac = Date.now(), m = { t: "reac", e: r.valor };
      }
      if (m.t === "chat") {
        let x = String(m.m ?? "").replace(new RegExp("\\p{C}", "gu"), "").trim().slice(0, 140);
        if (!x || Date.now() - c.tChat < 600) return;
        c.tChat = Date.now(), m = { t: "chat", m: x, n: p.nombre };
      }
      if (!["entra", "cae"].includes(m.t))
        if (c.lejana) pubInst(c.lejana, { k: "in", cod: c.sala, pid: c.pid, inst: INST, f: asiento(p), m });
        else {
          let s = salas.get(c.sala);
          s ? enSala(s, c, asiento(p), m) : c.manda({ t: "nosala" });
        }
    }
  }
}, equipa = (p, i) => {
  i.tipo === "avatar" ? p.avatar = i.id : i.tipo === "marco" ? p.marco = i.id : (i.tipo === "ejercito" || i.tipo === "piloto" || i.tipo === "kart") && (p.equipo[i.tipo] = i.id);
}, refresca = (c) => {
  let s = salas.get(c.sala), j = s?.jug.find((x) => x.pid === c.pid);
  s && j && s.estado !== "juega" && (Object.assign(j, asiento(c.p)), s.avisa());
}, server = import_node_http.default.createServer((req, res) => {
  res.setHeader("content-type", "application/json"), res.end(JSON.stringify({ ok: !0, salas: salas.size, en: clis.size, base: !!redis }));
}), wss = new import_websocket_server.default({ server, maxPayload: 16 * 1024 });
wss.on("connection", (ws) => {
  let c = { ws, pid: "", inst: INST, p: null, sala: "", lejana: "", lobby: !1, ficha: 60, tChat: 0, tReac: 0, viva: !0, manda: (m) => {
    m.t === "_premio" ? premia(c, m.d) : crudo(c, JSON.stringify(m));
  } };
  clis.add(c), reloj();
  let cola = Promise.resolve();
  ws.on("message", (d) => {
    if (--c.ficha < 0) return;
    let m;
    try {
      m = JSON.parse(String(d));
    } catch {
      return;
    }
    !m || typeof m != "object" || (cola = cola.then(() => maneja(c, m)).catch((e2) => console.error("msg", m.t, e2)));
  }), ws.on("close", () => {
    if (clis.delete(c), porPid.get(c.pid) === c)
      if (porPid.delete(c.pid), c.lejana) pubInst(c.lejana, { k: "in", cod: c.sala, pid: c.pid, inst: INST, m: { t: "cae" } });
      else {
        let s = salas.get(c.sala);
        s && s.cons.get(c.pid) === c && (s.cae(c.pid), muda(s));
      }
  }), ws.on("error", () => {
  });
});
var muda = (s) => {
  if (!redis || !s.cons.size || [...s.cons.values()].some((c) => c.inst === INST)) return;
  let inst = [...s.cons.values()][0].inst, pids = [...s.cons.keys()];
  salas.delete(s.cod), pubInst(inst, { k: "adopta", s: s.exporta(), pids, esp: [...s.esp.keys()] });
}, rel = null, n = 0, reloj = () => {
  rel ??= setInterval(() => {
    n++;
    let now = Date.now();
    for (let c of clis) c.ficha = Math.min(90, c.ficha + 3);
    for (let s of salas.values())
      s.tick(now), s.muerta && (salas.delete(s.cod), redis?.del("s:" + s.cod).catch(() => {
      }));
    if (n % 40 === 0) {
      publica();
      let l2 = [...clis].filter((c) => c.lobby && !c.sala);
      l2.length && lobby().then((m) => {
        let s = JSON.stringify(m);
        for (let c of l2) crudo(c, s);
      });
    }
    !clis.size && !salas.size && (clearInterval(rel), rel = null);
  }, 50);
};
process.env.PUERTO && server.listen(+process.env.PUERTO, () => console.log("ws en", process.env.PUERTO));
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
