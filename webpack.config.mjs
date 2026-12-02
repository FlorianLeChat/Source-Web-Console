import Encore from "@symfony/webpack-encore";
import dotenv from "dotenv";

dotenv.config();

if ( !Encore.isRuntimeEnvironmentConfigured() )
{
	Encore.configureRuntimeEnvironment( process.env.NODE_ENV || "dev" );
}

Encore.configureDefinePlugin( ( options ) =>
{
	// Définition des variables d'environnement personnalisées.
	options[ "process.env.RECAPTCHA_ENABLED" ] = JSON.stringify( process.env.RECAPTCHA_ENABLED );
} );

Encore
	.setOutputPath( "public/build/" )
	.setPublicPath( "/build" )
	.setManifestKeyPrefix( "build/" )
	.addEntry( "actions", "./assets/scripts/pages/actions.ts" )
	.addEntry( "configuration", "./assets/scripts/pages/configuration.ts" )
	.addEntry( "console", "./assets/scripts/pages/console.ts" )
	.addEntry( "dashboard", "./assets/scripts/pages/dashboard.ts" )
	.addEntry( "help", "./assets/scripts/pages/help.ts" )
	.addEntry( "index", "./assets/scripts/pages/index.ts" )
	.addEntry( "legal", "./assets/scripts/pages/legal.ts" )
	.addEntry( "statistics", "./assets/scripts/pages/statistics.ts" )
	.addEntry( "tasks", "./assets/scripts/pages/tasks.ts" )
	.addEntry( "user", "./assets/scripts/pages/user.ts" )
	.splitEntryChunks()
	.enableTypeScriptLoader()
	.enableSingleRuntimeChunk()
	.cleanupOutputBeforeBuild()
	.enableForkedTypeScriptTypesChecking()
	.enableSourceMaps( !Encore.isProduction() )
	.enableVersioning( Encore.isProduction() )
	.configureFilenames( {
		js: "[name].[contenthash:8].min.js",
		css: "[name].[contenthash:8].min.css"
	} )
	.configureManifestPlugin( ( options ) =>
	{
		options.fileName = "webpack-manifest.json";
		options.publicPath = "build/";
	} )
	.configureBabel( ( config ) =>
	{
		config.plugins.push( [ "polyfill-corejs3", { method: "usage-global", version: "3.51" } ] );
	} )
	.copyFiles( [
		{ from: "./assets/favicons", to: "favicons/[path][name].[ext]" }, // https://github.com/symfony/webpack-encore/issues/796#issuecomment-653091438
		{ from: "./assets/fonts", to: "fonts/[path][name].[hash:8].[ext]" },
		{ from: "./assets/images", to: "favicons/[path][name].[ext]", includeSubdirectories: false }, // Voir commentaire précédent.
		{ from: "./assets/images", to: "images/[path][name].[hash:8].[ext]" },
		{ from: "./assets/videos", to: "videos/[path][name].[hash:8].[ext]" }
	] )
	.configureImageRule( {
		type: "asset"
	} )
	.configureFontRule( {
		type: "asset"
	} )
	.configureCssMinimizerPlugin( ( options, MinimizerPlugin ) =>
	{
		options.minify = MinimizerPlugin.lightningCssMinify;
	} )
	.enableSassLoader()
	.enableIntegrityHashes( Encore.isProduction() );

const config = await Encore.getWebpackConfig();
config.output.publicPath = "auto";
config.plugins
	.filter( ( plugin ) => plugin.constructor.name === "EntryPointsPlugin" )
	.forEach( ( plugin ) =>
	{
		plugin.publicPath = "build/";
	} );

export default config;
