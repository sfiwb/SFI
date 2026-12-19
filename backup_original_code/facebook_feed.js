(function () {
    'use strict';

    function loadSdk() {
        if (document.getElementById('facebook-jssdk')) return;
        const sdk = document.createElement('script');
        sdk.id = 'facebook-jssdk';
        sdk.async = true;
        sdk.defer = true;
        sdk.crossOrigin = 'anonymous';
        sdk.src = 'https://connect.facebook.net/en_US/sdk.js#xfbml=1&version=v23.0';
        document.body.appendChild(sdk);
    }

    function refreshPlugin() {
        if (window.FB && window.FB.XFBML) window.FB.XFBML.parse();
    }

    document.addEventListener('DOMContentLoaded', function () {
        if (!document.getElementById('facebook-live-feed')) return;
        loadSdk();
        window.setInterval(refreshPlugin, 30 * 60 * 1000);
    });
})();
