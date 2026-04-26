const fs = require('fs');
const path = require('path');

let data = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed.json'), 'utf8'));

let _idCounter = 2000;
function nextId() { return String(++_idCounter); }

function matchFilter(item, filter) {
  for (const [k, v] of Object.entries(filter)) {
    if (String(item[k] ?? '') !== String(v ?? '')) return false;
  }
  return true;
}

function applySet(target, setObj) {
  Object.assign(target, setObj);
  target.updatedAt = new Date().toISOString();
}

// Thenable for find() — supports .lean(), .populate(), .session()
class FindQuery {
  constructor(collectionName, filter) {
    this._name = collectionName;
    this._filter = filter;
  }
  _resolve() {
    const col = data[this._name];
    const keys = Object.keys(this._filter);
    return col.filter(item => keys.length === 0 || matchFilter(item, this._filter));
  }
  then(resolve, reject) {
    return Promise.resolve(JSON.parse(JSON.stringify(this._resolve()))).then(resolve, reject);
  }
  lean() {
    return Promise.resolve(JSON.parse(JSON.stringify(this._resolve())));
  }
  populate(field) {
    const results = JSON.parse(JSON.stringify(this._resolve())).map(item => {
      if (field === 'user' && item.user) {
        const user = data.users.find(u => String(u._id) === String(item.user));
        return { ...item, user: user ? { ...user } : item.user };
      }
      return item;
    });
    return { exec: () => Promise.resolve(results) };
  }
  session() { return this; }
}

// Thenable for findOne() — supports .session()
class FindOneQuery {
  constructor(collectionName, filter) {
    this._name = collectionName;
    this._filter = filter;
  }
  session() { return this; }
  then(resolve, reject) {
    const col = data[this._name];
    const idx = col.findIndex(item => matchFilter(item, this._filter));
    if (idx === -1) {
      return Promise.resolve(null).then(resolve, reject);
    }
    const result = JSON.parse(JSON.stringify(col[idx]));
    result.save = async function() {
      const currentCol = data[this._name] || col;
      const currentIdx = currentCol.findIndex(i => String(i._id) === String(result._id));
      if (currentIdx !== -1) {
        const keys = Object.keys(this).filter(k => k !== 'save' && k !== '_name');
        keys.forEach(k => { currentCol[currentIdx][k] = this[k]; });
      }
    }.bind({ _name: this._name, ...result });
    return Promise.resolve(result).then(resolve, reject);
  }
}

// Thenable for findOneAndUpdate() / findOneAndDelete() — supports .session()
class MutationQuery {
  constructor(fn) {
    this._fn = fn;
  }
  session() { return this; }
  then(resolve, reject) {
    return Promise.resolve().then(this._fn).then(resolve, reject);
  }
}

function makeCollection(collectionName) {
  function Model(attrs) {
    Object.assign(this, attrs);
    if (!this._id) this._id = nextId();
    if (!this.createdAt) this.createdAt = new Date().toISOString();
    this.updatedAt = new Date().toISOString();
  }

  Model.prototype.save = async function() {
    const plain = JSON.parse(JSON.stringify(this));
    data[collectionName].push(plain);
  };

  Model.find = function(filter = {}) {
    return new FindQuery(collectionName, filter);
  };

  Model.findOne = function(filter = {}) {
    return new FindOneQuery(collectionName, filter);
  };

  Model.findOneAndUpdate = function(filter, update, opts = {}) {
    return new MutationQuery(() => {
      const col = data[collectionName];
      const idx = col.findIndex(item => matchFilter(item, filter));
      if (idx === -1) return null;
      if (update.$set) applySet(col[idx], update.$set);
      return JSON.parse(JSON.stringify(col[idx]));
    });
  };

  Model.findOneAndDelete = function(filter) {
    return new MutationQuery(() => {
      const col = data[collectionName];
      const idx = col.findIndex(item => matchFilter(item, filter));
      if (idx === -1) return null;
      const [deleted] = col.splice(idx, 1);
      return deleted;
    });
  };

  Model.deleteMany = async function(filter) {
    const before = data[collectionName].length;
    data[collectionName] = data[collectionName].filter(item => !matchFilter(item, filter));
    return { deletedCount: before - data[collectionName].length };
  };

  return Model;
}

const User         = makeCollection('users');
const Plan         = makeCollection('plans');
const Transaction  = makeCollection('transactions');
const Wallet       = makeCollection('wallets');
const BankInfo     = makeCollection('bankInfos');
const Verification = makeCollection('verifications');
const Transfer     = makeCollection('transfers');
const Admin        = makeCollection('admins');
const Winners      = makeCollection('winners');
const Review       = makeCollection('reviews');
const Token        = makeCollection('tokens');
const OTP          = makeCollection('otps');

const mongoose = {
  startSession: async () => ({
    startTransaction: () => {},
    commitTransaction: async () => {},
    abortTransaction:  async () => {},
    endSession:        () => {},
  }),
};

module.exports = {
  User, Plan, Transaction, Wallet, BankInfo, Verification,
  Transfer, Admin, Winners, Review, Token, OTP, mongoose,
};
