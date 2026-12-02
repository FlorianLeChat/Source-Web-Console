<?php

//
// Contrôleur du tableau de bord de l'administration.
//
namespace App\Controller\Admin;

use App\Twig\AppRuntime;
use Symfony\Component\Intl\Languages;
use Symfony\Component\HttpFoundation\Response;
use EasyCorp\Bundle\EasyAdminBundle\Config\Locale;
use EasyCorp\Bundle\EasyAdminBundle\Config\UserMenu;
use EasyCorp\Bundle\EasyAdminBundle\Config\MenuItem;
use EasyCorp\Bundle\EasyAdminBundle\Config\Dashboard;
use Symfony\Component\Security\Core\User\UserInterface;
use EasyCorp\Bundle\EasyAdminBundle\Attribute\AdminDashboard;
use EasyCorp\Bundle\EasyAdminBundle\Controller\AbstractDashboardController;

#[AdminDashboard(routePath: "/admin", routeName: "admin_page")]
final class DashboardController extends AbstractDashboardController
{
    //
    // Initialisation de certaines dépendances du contrôleur.
    //
    public function __construct(
        private readonly AppRuntime $runtime
    ) {}

    //
    // Route vers la page de l'administration.
    //
    public function index(): Response
    {
        // Récupération des méta-données du site.
        $metadata = $this->runtime->getMetadata();

        // Affichage de la page.
        return $this->render("admin.html.twig", [
            "title" => $metadata["title"]
        ]);
    }

    //
    // Paramètres de configuration du tableau de bord.
    //
    public function configureDashboard(): Dashboard
    {
        // Récupération des méta-données du site.
        $metadata = $this->runtime->getMetadata();

        // Génération du tableau de bord.
        return Dashboard::new()
            ->setTitle($metadata["title"])
            ->setLocales([
                Locale::new("en", ucfirst(Languages::getName("en")), "fa fa-language"),
                Locale::new("fr", ucfirst(Languages::getName("fr")), "fa fa-language")
            ])
            ->setFaviconPath("build/favicons/512x512.webp")
            ->generateRelativeUrls();
    }

    //
    // Paramètres de configuration du menu de navigation.
    //
    public function configureUserMenu(UserInterface $user): UserMenu
    {
        return UserMenu::new()
            ->setName($user->getUserIdentifier())
            ->setMenuItems([
                MenuItem::section(),
                MenuItem::linkToLogout("user.disconnect", "fa-solid fa-right-from-bracket"),
            ])
            ->displayUserName();
    }

    //
    // Paramètres de configuration des éléments du menu de navigation.
    //
    public function configureMenuItems(): iterable
    {
        // Récupération des méta-données du site.
        $metadata = $this->runtime->getMetadata();

        return [
            // Utilisateurs.
            MenuItem::section("admin.users"),
            MenuItem::linkTo(ContactCrudController::class, "footer.contact", "fa-solid fa-envelope"),
            MenuItem::linkTo(UserCrudController::class, "dashboard.users", "fa-solid fa-users"),
            MenuItem::linkTo(CommandCrudController::class, "header.subtitle.commands", "fa-solid fa-bolt"),

            // Serveurs.
            MenuItem::section("admin.servers"),
            MenuItem::linkTo(ServerCrudController::class, "dashboard.servers", "fa-solid fa-server"),
            MenuItem::linkTo(EventCrudController::class, "header.subtitle.events", "fa fa-comment"),
            MenuItem::linkTo(StatsCrudController::class, "header.subtitle.statistics", "fa-solid fa-chart-line"),
            MenuItem::linkTo(TaskCrudController::class, "header.subtitle.tasks", "fa-solid fa-list-check"),
            MenuItem::linkTo(StorageCrudController::class, "header.subtitle.storage", "fa-solid fa-cloud-arrow-down"),

            // Pages.
            MenuItem::section("admin.pages"),
            MenuItem::linkToUrl("header.subtitle.dashboard", "fa-solid fa-house-user", "dashboard"),
            MenuItem::linkToUrl("header.subtitle.statistics", "fa-solid fa-chart-line", "statistics"),
            MenuItem::linkToUrl("header.subtitle.configuration", "fa-solid fa-screwdriver-wrench", "configuration"),
            MenuItem::linkToUrl("header.subtitle.actions", "fa-solid fa-bolt", "actions"),
            MenuItem::linkToUrl("header.subtitle.console", "fa-solid fa-terminal", "console"),
            MenuItem::linkToUrl("header.subtitle.tasks", "fa-solid fa-list-check", "tasks"),
            MenuItem::linkToUrl("header.subtitle.user", "fa-solid fa-user", "user"),
            MenuItem::linkToUrl("header.subtitle.admin", "fa-solid fa-database", "admin"),

            // Divers.
            MenuItem::section("admin.misc"),
            MenuItem::linkToUrl("admin.public_website", "fa-solid fa-globe", $metadata["url"])
                ->setLinkTarget("_blank"),
            MenuItem::linkToUrl("admin.code_source", "fa-brands fa-github", $metadata["source"])
                ->setLinkTarget("_blank"),
            MenuItem::linkToUrl("user.disconnect", "fa-solid fa-right-from-bracket", "user")
        ];
    }
}
