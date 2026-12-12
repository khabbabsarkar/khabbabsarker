(function () {
            try {
                if (localStorage.getItem('innominate.theme') === 'light') {
                    document.documentElement.classList.remove('dark');
                }
            } catch (e) {}
        })();
