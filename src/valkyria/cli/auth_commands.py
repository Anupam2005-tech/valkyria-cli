"""
Auth CLI commands — login, switch, delete, logout, and status.
"""

import sys

import click

from valkyria.auth.account import (
    delete_account,
    login_account,
    logout_account,
    show_account_status,
    switch_account,
)
from valkyria.core.config import ValkyriaConfig
from valkyria.core.console import console, print_info


@click.group()
def auth() -> None:
    """Manage authentication and account lifecycle."""
    pass


def _is_interactive_tty() -> bool:
    """Return True when stdin is attached to an interactive terminal."""
    return sys.stdin.isatty()


@auth.command()
def login() -> None:
    """Sign in with Google via browser handoff."""
    user = login_account(select_account=False)
    if user is None:
        raise SystemExit(1)

    if ValkyriaConfig.load().is_first_run:
        if _is_interactive_tty():
            if click.confirm(
                "  First-time setup is incomplete. Continue to onboarding setup now?",
                default=True,
            ):
                from valkyria.cli.setup_wizard import run_setup_wizard

                run_setup_wizard()
                return
            console.print()
        print_info(
            "Run [bold]valkyria setup[/bold] when you're ready to configure providers and models."
        )
        console.print()


@auth.command()
def switch() -> None:
    """Switch to another Google account via browser selector."""
    user = switch_account(interactive=True)
    if user is None:
        raise SystemExit(1)


@auth.command()
@click.option("--yes", is_flag=True, help="Skip confirmation prompts.")
@click.option(
    "--purge-local",
    is_flag=True,
    help="Also delete the local encrypted key vault (vault.enc).",
)
def delete(yes: bool, purge_local: bool) -> None:
    """Permanently delete the signed-in account and remote synced vault."""
    if not delete_account(assume_yes=yes, purge_local=purge_local):
        raise SystemExit(1)


@auth.command()
def logout() -> None:
    """Sign out and clear stored credentials."""
    logout_account()


@auth.command(name="status")
def auth_status() -> None:
    """Show current authentication state."""
    show_account_status()

