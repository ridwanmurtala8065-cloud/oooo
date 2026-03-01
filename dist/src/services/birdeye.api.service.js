"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BirdEyeAPIService = void 0;
const config_1 = require("../config");
exports.BirdEyeAPIService = {
    getTokenOverview: (mint) => {
        return new Promise((resolve, reject) => {
            if (!mint) {
                reject(new Error("Mint address is not provided"));
                return;
            }
            const url = config_1.BIRDEYE_API_URL + "/defi/token_overview?address=" + mint;
            const options = { method: "GET", headers: config_1.REQUEST_HEADER };
            fetch(url, options)
                .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch data");
                }
                return response.json();
            })
                .then((data) => resolve(data.data))
                .catch((err) => reject(err));
        });
    },
    getTokenSecurity: (mint) => {
        return new Promise((resolve, reject) => {
            if (!mint) {
                reject(new Error("Mint address is not provided"));
                return;
            }
            const url = config_1.BIRDEYE_API_URL + "/defi/token_security?address=" + mint;
            const options = { method: "GET", headers: config_1.REQUEST_HEADER };
            fetch(url, options)
                .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch data");
                }
                return response.json();
            })
                .then((data) => resolve(data.data))
                .catch((err) => reject(err));
        });
    },
    getTokenCreationInfo: (mint) => {
        return new Promise((resolve, reject) => {
            if (!mint) {
                reject(new Error("Mint address is not provided"));
                return;
            }
            const url = config_1.BIRDEYE_API_URL + "/defi/token_creation_info?address=" + mint;
            const options = { method: "GET", headers: config_1.REQUEST_HEADER };
            fetch(url, options)
                .then((response) => {
                if (!response.ok) {
                    throw new Error("Failed to fetch data");
                }
                return response.json();
            })
                .then((data) => resolve(data.data))
                .catch((err) => reject(err));
        });
    },
};
