(function () {
    var CHARSETS = {
        upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
        lower: "abcdefghijklmnopqrstuvwxyz",
        digits: "0123456789",
        symbols: "!@#$%^&*()-_=+[]{}<>?",
    };

    function secureIndex(max) {
        // Rejection sampling with crypto.getRandomValues: unbiased, no Math.random.
        var limit = Math.floor(256 / max) * max;
        var buf = new Uint8Array(1);
        var value;
        do {
            crypto.getRandomValues(buf);
            value = buf[0];
        } while (value >= limit);
        return value % max;
    }

    function pickChar(set) {
        return set[secureIndex(set.length)];
    }

    function generatePassword(length, selectedSets) {
        var pool = selectedSets.join("");
        var chars = [];
        // Guarantee at least one character from every selected set.
        selectedSets.forEach(function (set) { chars.push(pickChar(set)); });
        while (chars.length < length) chars.push(pickChar(pool));
        // Fisher-Yates shuffle so guaranteed characters are not always first.
        for (var i = chars.length - 1; i > 0; i--) {
            var j = secureIndex(i + 1);
            var tmp = chars[i]; chars[i] = chars[j]; chars[j] = tmp;
        }
        return chars.join("");
    }

    function selectedCharsets() {
        var sets = [];
        if (document.getElementById("opt-upper").checked) sets.push(CHARSETS.upper);
        if (document.getElementById("opt-lower").checked) sets.push(CHARSETS.lower);
        if (document.getElementById("opt-digits").checked) sets.push(CHARSETS.digits);
        if (document.getElementById("opt-symbols").checked) sets.push(CHARSETS.symbols);
        return sets;
    }

    function generate() {
        var msg = document.getElementById("msg");
        var sets = selectedCharsets();
        if (sets.length === 0) {
            msg.textContent = "Select at least one character type.";
            document.getElementById("output").value = "";
            return;
        }
        var length = parseInt(document.getElementById("length").value, 10);
        if (isNaN(length) || length < 8) length = 8;
        if (length > 64) length = 64;
        if (length < sets.length) length = sets.length;
        document.getElementById("output").value = generatePassword(length, sets);
        msg.textContent = "Generated a " + length + "-character password.";
    }

    function copyOutput() {
        var output = document.getElementById("output");
        var msg = document.getElementById("msg");
        if (!output.value) { msg.textContent = "Generate a password first."; return; }
        function done() { msg.textContent = "Copied to clipboard."; }
        function fail() {
            output.select();
            msg.textContent = "Copy failed: select the password and copy it manually.";
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(output.value).then(done, fail);
        } else {
            fail();
        }
    }

    document.getElementById("generate").addEventListener("click", generate);
    document.getElementById("copy").addEventListener("click", copyOutput);
    generate();
})();
