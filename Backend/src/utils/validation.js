const validator = require("validator");


/**
 * weakPasswordPatterns.js
 * Blocklist of common weak/predictable password patterns for client or server-side
 * password-strength validation. Use with String.includes() / regex, not exact-match only,
 * since users often pad these (e.g. "qwerty!23").
 */

const weakPatterns = [
    // Sequential digits
    '1234', '12345', '123456', '1234567', '12345678', '123456789',
    '0123456789', '1234567890', '0987654321',
    '234567', '345678', '456789', '567890',
    '987654', '876543', '765432', '654321',

    // Repeated single characters
    '111111', '222222', '333333', '444444', '555555',
    '666666', '777777', '888888', '999999', '000000',
    'aaaaaa', 'bbbbbb', 'cccccc', 'zzzzzz', 'AAAAAA', 'BBBBBB',

    // Doubled words
    'hellohello', 'passwordpassword', 'adminadmin', 'abcabcabc', 'loveLoveLove',

    // Keyboard row/pattern walks
    'qwerty', 'qwertyui', 'qwerty123', 'qwertyuiop',
    'asdfgh', 'asdfghjkl',
    'zxcvbn', 'zxcvbnm',
    '1q2w3e', '1qaz2wsx', 'qazwsx', 'zaq12wsx',
    'poiuyt', 'lkjhg', 'mnbvc',
    '1qaz', '2wsx', '3edc',

    // Alphabet sequences
    'abc', 'abcd', 'abcde', 'abcdef', 'abcdefg', 'abcdefgh',
    'abcdefghijklmnopqrstuvwxyz',
    'zyx', 'zyxw', 'zyxwvuts',

    // Repeating short blocks
    '12121212', 'abababab', 'abcabcabc', 'xyzxyzxyz',

    // Calendar words
    'january', 'february', 'march', 'april', 'may', 'june',
    'july', 'august', 'september', 'october', 'november', 'december',
    'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',

    // "password" variants
    'password', 'Password', 'PASSWORD', 'Password1', 'Password123',
    'P@ssword', 'P@ssword1', 'password1', 'password123', 'passw0rd',

    // Default/system credentials
    'admin', 'administrator', 'guest', 'welcome',
    'letmein', 'login', 'root', 'default', 'changeme',
    'user', 'test', 'demo', 'system',

    // Common pets/animals
    'dog', 'cat', 'tiger', 'lion', 'monkey', 'dragon', 'shadow',

    // Common first names
    'john', 'michael', 'david', 'james', 'daniel', 'robert', 'jennifer',

    // Pop culture / fictional characters
    'avatar', 'batman', 'superman', 'spiderman', 'harrypotter', 'ironman',

    // Sports
    'football', 'cricket', 'soccer', 'basketball', 'baseball',

    // Sentiment / phrase-based
    'iloveyou', 'trustno1', 'sunshine', 'master', 'freedom', 'whatever',
    'starwars', 'princess', 'monkey123', 'flower', 'hunter2',
];

module.exports = weakPatterns;
const validateSignUpData = (data) => {
    const { firstName, lastName, gmail, password, username, termsAccepted } = data;

    // Name validation: Only the first name and last name are required. Providing a middle name is optional.
    if (!firstName || !lastName) {
        throw new Error("Name is not valid!");
    }
    // Email validation
    else if (data.email && typeof data.email === "string") {
        if (!validator.isEmail(gmail)) {
            throw new Error("Email is not valid!");
        }
    }
    // Password validation : We also have the good check on the strength of the password
    else if (!validator.isStrongPassword(password)) {
        throw new Error("Please enter a strong Password!");
    }
    else if (weakPatterns.some((item) =>
        password.toLowerCase().trim().includes(item.toLowerCase())
    )) {
        throw new Error("Please enter a strong Password!");
    }

    // Username validation 
    else if (!validator.matches(username, /^[a-z0-9._]{3,20}$/)) {
        throw new Error("Please enter a username! which has lowercase letters , underscores and numbers");
    }
    // Term Accepted validation 
    else if (termsAccepted == 0 || termsAccepted == false) {
        throw new Error("You must accept the terms and conditions")
    }
};

const validateEditProfileData = (req) => {

    // these are the fields that are allowed to be edited by the user
    const allowedEditFields = [
        "firstName",
        "lastName",
        "middleName",
        "photoUrl",
        "gender",
        "age",
        "about",
        "skills",
        "profession",
        "college"
    ];
    // check 1
    const isEditAllowed = Object.keys(req.body).every(field =>
        allowedEditFields.includes(field)
    );

    if (!isEditAllowed) {
        throw new Error("Invalid edit fields");
    }

    const { age, gender, skills } = req.body;

    // ✅ validate only if provided
    if (age !== undefined && age <= 10) {
        throw new Error("Age must be greater than 10");
    }

    if (gender && !["male", "female", "other"].includes(gender)) {
        throw new Error("Please specify your gender properly");
    }

    return true;
};

// Removed resume validators

module.exports = {
    validateSignUpData,
    validateEditProfileData
};