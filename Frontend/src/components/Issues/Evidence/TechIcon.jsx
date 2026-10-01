import React from 'react';
import { 
    FileCode2, 
    FileText, 
    Image as ImageIcon, 
    Film, 
    Music, 
    FileArchive, 
    Settings, 
    Terminal, 
    Database, 
    Box, 
    File, 
    FolderGit2 
} from 'lucide-react';

export const TechIcon = ({ filename, className = "w-4 h-4" }) => {
    if (!filename) {
        return <File className={`${className} text-theme-text-muted`} />;
    }

    const lower = filename.toLowerCase();
    const parts = lower.split('/');
    const basename = parts[parts.length - 1];

    // Special filename checks
    if (basename === 'dockerfile' || basename.startsWith('docker-compose')) {
        return (
            <svg className={className} viewBox="0 0 24 24" fill="currentColor">
                <path fill="#2496ED" d="M13.983 11.078h2.119a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.119a.185.185 0 00-.185.185v1.888c0 .102.083.185.185.185m-2.954-5.43h2.118a.186.186 0 00.186-.186V3.574a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.186.185.186m0 2.716h2.118a.187.187 0 00.186-.186V6.29a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.186.185.186m-2.93 2.714h2.119a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186H8.099a.185.185 0 00-.185.185v1.888c0 .102.083.185.185.185m0-2.714h2.119a.186.186 0 00.186-.186V6.29a.186.186 0 00-.186-.185H8.099a.185.185 0 00-.185.185v1.888c0 .102.083.186.185.186m-2.955 5.428h2.118a.186.186 0 00.186-.185V11.72a.186.186 0 00-.186-.186H5.144a.185.185 0 00-.185.186v1.888c0 .102.083.185.185.185m0-2.714h2.118a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186H5.144a.185.185 0 00-.185.185v1.888c0 .102.083.185.185.185m0-2.714h2.118a.186.186 0 00.186-.186V6.29a.186.186 0 00-.186-.185H5.144a.185.185 0 00-.185.185v1.888c0 .102.083.186.185.186m-2.93 5.428h2.118a.186.186 0 00.186-.185V11.72a.186.186 0 00-.186-.186H2.214a.185.185 0 00-.185.186v1.888c0 .102.083.185.185.185m18.06-2.483c-.496-.343-1.428-.504-2.583-.504-.268 0-.535.01-.796.033-.314-1.745-1.76-3.056-3.486-3.056H4.218a.93.93 0 00-.928.928v6.602c0 2.274 1.85 4.124 4.124 4.124h8.337c4.605 0 8.249-3.743 8.249-8.348 0-.17-.008-.34-.025-.508-.492.404-1.12.637-1.815.637-.624 0-1.189-.188-1.68-.494" />
            </svg>
        );
    }

    if (basename.startsWith('.git') || basename === '.gitignore') {
        return (
            <svg className={className} viewBox="0 0 24 24" fill="none">
                <path fill="#F05032" d="M21.62 10.95L13.05 2.38a1.5 1.5 0 00-2.12 0L8.8 4.51l2.69 2.69a1.77 1.77 0 012.24 2.24l2.59 2.59a1.77 1.77 0 11-1.07 1.05l-2.42-2.42v5.18a1.77 1.77 0 11-1.5 0V9.45L8.74 6.86 2.38 13.22a1.5 1.5 0 000 2.12l8.57 8.57a1.5 1.5 0 002.12 0l8.55-8.55a1.5 1.5 0 000-2.12z" />
            </svg>
        );
    }

    if (basename.includes('tailwind.config')) {
        return (
            <svg className={className} viewBox="0 0 24 24" fill="#06B6D4">
                <path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.336 6.182 14.975 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.336 13.382 8.975 12 6.001 12z" />
            </svg>
        );
    }

    const ext = basename.includes('.') ? basename.split('.').pop().toLowerCase() : '';

    switch (ext) {
        // React & JSX/TSX
        case 'jsx':
        case 'tsx':
            return (
                <svg className={className} viewBox="0 0 24 24" fill="none">
                    <ellipse cx="12" cy="12" rx="10" ry="4.5" stroke="#61DAFB" strokeWidth="1.5" transform="rotate(30 12 12)" />
                    <ellipse cx="12" cy="12" rx="10" ry="4.5" stroke="#61DAFB" strokeWidth="1.5" transform="rotate(90 12 12)" />
                    <ellipse cx="12" cy="12" rx="10" ry="4.5" stroke="#61DAFB" strokeWidth="1.5" transform="rotate(150 12 12)" />
                    <circle cx="12" cy="12" r="1.8" fill="#61DAFB" />
                </svg>
            );

        // JavaScript
        case 'js':
        case 'mjs':
        case 'cjs':
            return (
                <svg className={className} viewBox="0 0 24 24">
                    <rect width="24" height="24" rx="4" fill="#F7DF1E" />
                    <path fill="#000000" d="M7.5 17.5c0 1.2.8 1.8 2 1.8 1.4 0 2-.8 2-2.3V9.8H9.8v7.2c0 .5-.2.8-.7.8-.4 0-.6-.3-.6-.8V13H7.5v4.5zm7.3 1.8c2.1 0 3.7-1 3.7-3.1 0-1.8-1.1-2.6-2.7-3.2l-.7-.3c-.8-.3-1.2-.6-1.2-1.2 0-.6.5-1 1.3-1 .8 0 1.4.3 1.8 1l1.3-.9c-.6-1.1-1.7-1.6-3.1-1.6-2 0-3.3 1.1-3.3 2.9 0 1.7 1.1 2.5 2.6 3.1l.7.3c.9.4 1.4.7 1.4 1.4 0 .7-.6 1.2-1.6 1.2-.9 0-1.7-.5-2.2-1.3l-1.4 1c.7 1.3 1.9 1.8 3.3 1.8z" />
                </svg>
            );

        // TypeScript
        case 'ts':
        case 'mts':
        case 'cts':
            return (
                <svg className={className} viewBox="0 0 24 24">
                    <rect width="24" height="24" rx="4" fill="#3178C6" />
                    <path fill="#FFFFFF" d="M11.6 11.2h-3v8.1H6.7v-8.1H3.8V9.6h7.8v1.6zm5.8 8.1c2.1 0 3.7-1 3.7-3.1 0-1.8-1.1-2.6-2.7-3.2l-.7-.3c-.8-.3-1.2-.6-1.2-1.2 0-.6.5-1 1.3-1 .8 0 1.4.3 1.8 1l1.3-.9c-.6-1.1-1.7-1.6-3.1-1.6-2 0-3.3 1.1-3.3 2.9 0 1.7 1.1 2.5 2.6 3.1l.7.3c.9.4 1.4.7 1.4 1.4 0 .7-.6 1.2-1.6 1.2-.9 0-1.7-.5-2.2-1.3l-1.4 1c.7 1.3 1.9 1.8 3.3 1.8z" />
                </svg>
            );

        // Python
        case 'py':
        case 'pyw':
        case 'ipynb':
            return (
                <svg className={className} viewBox="0 0 24 24">
                    <path fill="#3776AB" d="M11.9 2c-4 0-3.7 1.7-3.7 1.7v1.8h3.8v.5H4.6S2 5.8 2 9.8c0 4.1 2.3 3.9 2.3 3.9h1.4v-1.9s-.1-2.3 2.3-2.3h3.9s2.2.1 2.2-2.1V4.1s.4-2.1-2.2-2.1zm-2 1.3c.4 0 .8.3.8.8 0 .4-.3.7-.8.7-.4 0-.7-.3-.7-.7.1-.5.4-.8.7-.8z" />
                    <path fill="#FFD438" d="M12.1 22c4 0 3.7-1.7 3.7-1.7v-1.8H12v-.5h7.4s2.6.2 2.6-3.8c0-4.1-2.3-3.9-2.3-3.9h-1.4v1.9s.1 2.3-2.3 2.3h-3.9s-2.2-.1-2.2 2.1v3.3s-.4 2.1 2.2 2.1zm2-1.3c-.4 0-.8-.3-.8-.8 0-.4.3-.7.8-.7.4 0 .7.3.7.7-.1.5-.4.8-.7.8z" />
                </svg>
            );

        // Go / Golang
        case 'go':
            return (
                <svg className={className} viewBox="0 0 24 24" fill="#00ADD8">
                    <path d="M1.5 10.3c.2-.5.5-1 1-1.3 1-.7 2.4-.4 3.1.6.7 1 .4 2.4-.6 3.1-.6.4-1.3.4-1.9.2l-.6 1.4c.8.4 1.8.4 2.7.1 1.7-.6 2.5-2.5 1.9-4.2C6.5 8.5 4.6 7.7 2.9 8.3 2 8.7 1.3 9.4.9 10.3l.6 0zm10.7 2.1h-3v1.6h4.8c-.4 2.3-2.4 4-4.8 4-2.7 0-4.9-2.2-4.9-4.9s2.2-4.9 4.9-4.9c1.3 0 2.5.5 3.4 1.4l1.2-1.2C12.4 7.2 10.8 6.5 9 6.5c-3.6 0-6.5 2.9-6.5 6.5s2.9 6.5 6.5 6.5c3.3 0 6.1-2.5 6.5-5.7v-1.4h-3.3zM22.5 9h-6.2v1.6h4.5c-.3 1.9-1.9 3.4-3.8 3.4-2.1 0-3.8-1.7-3.8-3.8s1.7-3.8 3.8-3.8c1 0 1.9.4 2.6 1l1.1-1.1C19.7 5.4 18.4 4.8 17 4.8c-3.1 0-5.6 2.5-5.6 5.6s2.5 5.6 5.6 5.6c2.8 0 5.2-2.1 5.5-4.9V9z" />
                </svg>
            );

        // Rust
        case 'rs':
            return (
                <svg className={className} viewBox="0 0 24 24" fill="#CE412B">
                    <path d="M22.2 14.1l-1.3-.4c-.1-.4-.2-.8-.4-1.2l.9-1-1.4-1.4-1 .9c-.4-.2-.8-.3-1.2-.4l-.4-1.3h-2l-.4 1.3c-.4.1-.8.2-1.2.4l-1-.9-1.4 1.4.9 1c-.2.4-.3.8-.4 1.2l-1.3.4v2l1.3.4c.1.4.2.8.4 1.2l-.9 1 1.4 1.4 1-.9c.4.2.8.3 1.2.4l.4 1.3h2l.4-1.3c.4-.1.8-.2 1.2-.4l1 .9 1.4-1.4-.9-1c.2-.4.3-.8.4-1.2l1.3-.4v-2zM15 17.5c-2.5 0-4.5-2-4.5-4.5s2-4.5 4.5-4.5 4.5 2 4.5 4.5-2 4.5-4.5 4.5zM6 13.5h2.5c1.4 0 2.5-1.1 2.5-2.5S9.9 8.5 8.5 8.5H3v10h2.5v-3H7l2.5 3H12l-3-3.4c1.1-.3 2-1.3 2-2.6 0-1.7-1.3-3-3-3H4.5v5H6z" />
                </svg>
            );

        // Java
        case 'java':
        case 'jar':
            return (
                <svg className={className} viewBox="0 0 24 24" fill="none">
                    <path fill="#ED8B00" d="M9.5 17.8c0 0-2.3.3-3.3-1.2 1.5 0 2.7-.4 3.7-.8 1.4-.6 3.1-1.3 5.4-.5-1 .5-2.2 1-3.6 1.4-.7.4-1.4.8-2.2 1.1z" />
                    <path fill="#007396" d="M14.5 14.8c1.3.6 2.6 1.1 4.1 1.3-1.3.5-2.9.7-4.5.7-2.3 0-4.4-.5-6.2-1.2 1.5-.2 3.4-.6 5-1.2.5.1 1.1.2 1.6.4zM8.3 11.2c-.4 1.3-.5 2.5-.2 3.6-1.5-.7-2.3-1.7-2.3-2.8 0-1.8 2.2-3.3 5.3-3.9-.9.8-2.2 1.8-2.8 3.1zM16.5 10.4c.8 1.4.4 2.8-.7 4-1.1.9-2.6 1.6-4.3 2.1.8-.7 1.5-1.5 1.8-2.5.6-1.7-.1-3.4-1.4-4.8 2.2.3 3.9.7 4.6 1.2z" />
                </svg>
            );

        // C / C++
        case 'c':
        case 'cpp':
        case 'cc':
        case 'cxx':
        case 'h':
        case 'hpp':
            return (
                <svg className={className} viewBox="0 0 24 24">
                    <path fill="#00599C" d="M12 2l9.5 5.5v11L12 24 2.5 18.5v-11L12 2z" />
                    <path fill="#FFFFFF" d="M11.5 15.8c-2.4 0-4.1-1.6-4.1-3.8 0-2.3 1.7-3.9 4.1-3.9 1.4 0 2.5.6 3.1 1.5l-1.5 1.1c-.4-.6-1-1-1.6-1-1.3 0-2.2 1-2.2 2.3s.9 2.3 2.2 2.3c.7 0 1.2-.3 1.6-1l1.5 1.1c-.6.9-1.7 1.4-3.1 1.4zm6-3.2v-1.4h-1.4V9.8h1.4V8.4h1.4v1.4h1.4v1.4h-1.4v1.4h-1.4zm3.8 0v-1.4h-1.4V9.8h1.4V8.4h1.4v1.4h1.4v1.4h-1.4v1.4h-1.4z" />
                </svg>
            );

        // HTML
        case 'html':
        case 'htm':
            return (
                <svg className={className} viewBox="0 0 24 24">
                    <path fill="#E34F26" d="M3 2l1.6 18.4 7.4 2.1 7.4-2.1L21 2H3z" />
                    <path fill="#EF652A" d="M12 3.7v17l5.9-1.6L19.3 3.7H12z" />
                    <path fill="#ECECEC" d="M7 6.9h10l-.2 2.4h-7.4l.2 2.4h7l-.5 5.9-4.1 1.1-4.1-1.1-.3-3.2h2.4l.1 1.6 1.9.5 1.9-.5.2-2.4H7.2L7 6.9z" />
                </svg>
            );

        // CSS
        case 'css':
            return (
                <svg className={className} viewBox="0 0 24 24">
                    <path fill="#1572B6" d="M3 2l1.6 18.4 7.4 2.1 7.4-2.1L21 2H3z" />
                    <path fill="#33A9DC" d="M12 3.7v17l5.9-1.6L19.3 3.7H12z" />
                    <path fill="#FFFFFF" d="M17 6.9H7l.2 2.4h7.4l-.2 2.4h-7l.2 2.4h6.7l-.4 4.3-3.9 1.1-3.9-1.1-.2-2h-2.4l.4 3.7 6.1 1.7 6.1-1.7.8-8.9.2-2.3H17z" />
                </svg>
            );

        // SCSS / SASS
        case 'scss':
        case 'sass':
            return (
                <svg className={className} viewBox="0 0 24 24" fill="#CC6699">
                    <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm4.8 13.5c-.8.8-2 1.3-3.4 1.3-2.6 0-4.5-1.7-4.5-4.3 0-2.8 2.2-4.5 4.8-4.5 1.8 0 3 .7 3.7 1.8l-1.3 1c-.5-.7-1.3-1.1-2.3-1.1-1.7 0-3 1.1-3 2.8 0 1.6 1.2 2.7 2.8 2.7.9 0 1.7-.3 2.2-.8l1 1.1z" />
                </svg>
            );

        // JSON
        case 'json':
        case 'json5':
            return (
                <svg className={className} viewBox="0 0 24 24">
                    <rect width="24" height="24" rx="4" fill="#CBCB41" />
                    <path fill="#000000" d="M7 6h2v2H8v3a2 2 0 01-2 2 2 2 0 012 2v3h1v2H7a2 2 0 01-2-2v-2a2 2 0 00-2-2 2 2 0 002-2V8a2 2 0 012-2zm10 0h-2v2h1v3a2 2 0 012 2 2 2 0 01-2 2v3h-1v2h2a2 2 0 002-2v-2a2 2 0 002-2 2 2 0 00-2-2V8a2 2 0 00-2-2z" />
                </svg>
            );

        // Markdown
        case 'md':
        case 'mdx':
            return (
                <svg className={className} viewBox="0 0 24 24">
                    <rect width="24" height="24" rx="4" fill="#083FA1" />
                    <path fill="#FFFFFF" d="M3.5 7.5h3.2l2.3 3 2.3-3h3.2v9h-2.5v-5.2l-2.1 2.7h-1.8l-2.1-2.7v5.2H3.5v-9zm15.5 0h2.5v5.5h2.2l-3.5 3.5-3.5-3.5h2.3V7.5z" />
                </svg>
            );

        // YAML / Config
        case 'yml':
        case 'yaml':
        case 'toml':
        case 'env':
            return (
                <svg className={className} viewBox="0 0 24 24">
                    <rect width="24" height="24" rx="4" fill="#CB171E" />
                    <path fill="#FFFFFF" d="M6 7l3.5 5v5h2v-5L15 7h-2.3L10.5 10.2 8.3 7H6z" />
                </svg>
            );

        // SQL / Database
        case 'sql':
        case 'prisma':
            return <Database className={`${className} text-sky-400`} />;

        // Shell scripts
        case 'sh':
        case 'bash':
        case 'zsh':
            return <Terminal className={`${className} text-emerald-400`} />;

        // Images
        case 'png':
        case 'jpg':
        case 'jpeg':
        case 'svg':
        case 'gif':
        case 'webp':
        case 'ico':
            return <ImageIcon className={`${className} text-purple-400`} />;

        // Video
        case 'mp4':
        case 'webm':
        case 'mov':
            return <Film className={`${className} text-rose-400`} />;

        // Audio
        case 'mp3':
        case 'wav':
        case 'ogg':
            return <Music className={`${className} text-amber-400`} />;

        // Archives
        case 'zip':
        case 'tar':
        case 'gz':
        case 'rar':
            return <FileArchive className={`${className} text-amber-500`} />;

        default:
            return <FileCode2 className={`${className} text-theme-text-muted`} />;
    }
};

export default TechIcon;
