// craco.config.js
module.exports = {
    style: {
        postcss: {
            // Use function form so CRACO reliably merges with CRA defaults.
            plugins: (plugins) => [require("tailwindcss"), require("autoprefixer"), ...plugins],
        },
    },
};
