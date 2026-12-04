package com.elkay.taskstream.auth.service;

import com.elkay.taskstream.auth.jwt.JWTUtil;
import com.elkay.taskstream.auth.model.OAuthCredentials;
import com.elkay.taskstream.auth.model.OAuthIdentity;
import com.elkay.taskstream.auth.model.Role;
import com.elkay.taskstream.auth.model.User;
import com.elkay.taskstream.auth.oauth.OAuthConfiguration;
import com.elkay.taskstream.auth.oauth.OAuthProvider;
import com.elkay.taskstream.auth.oauth.github.GithubOAuthClient;
import com.elkay.taskstream.auth.oauth.github.GithubOAuthUrls;
import com.elkay.taskstream.auth.oauth.github.model.GithubEmail;
import com.elkay.taskstream.auth.oauth.github.model.GithubUser;
import com.elkay.taskstream.auth.oauth.github.model.OAuthMode;
import com.elkay.taskstream.auth.oauth.github.model.OAuthUserInfo;
import com.elkay.taskstream.auth.oauth.gitlab.GitlabOAuthClient;
import com.elkay.taskstream.auth.payload.OAuthConfigRequest;
import com.elkay.taskstream.auth.repository.OAuthCredentialsRepository;
import com.elkay.taskstream.auth.repository.OAuthIdentityRepository;
import com.elkay.taskstream.auth.repository.RoleRepository;
import com.elkay.taskstream.auth.repository.UserRepository;
import com.elkay.taskstream.auth.utils.OAuthUtils;
import com.elkay.taskstream.common_utils.SecurityUtils;
import com.elkay.taskstream.config.AdminConfig;
import com.elkay.taskstream.exception.ResourceAlreadyExistsException;
import com.elkay.taskstream.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;
import java.util.Optional;
import java.util.Set;

@Service
public class OAuthService {

    private final OAuthCredentialsRepository oauthCredentialsRepository;
    private final OAuthIdentityRepository oauthIdentityRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final JWTUtil jwtUtil;
    private final SecureRandom secureRandom = new SecureRandom();
    private final GithubOAuthClient githubOAuthClient;
    private final GitlabOAuthClient gitlabOAuthClient;
    private final SecurityUtils securityUtils;

    @Value("${spring.application.server_domain}")
    private String serverDomain;

    public OAuthService(
            OAuthCredentialsRepository oauthCredentialsRepository,
            OAuthIdentityRepository oauthIdentityRepository,
            UserRepository userRepository,
            RoleRepository roleRepository,
            JWTUtil jwtUtil,
            GithubOAuthClient githubOAuthClient,
            GitlabOAuthClient gitlabOAuthClient,
            SecurityUtils securityUtils
            ) {

        this.oauthCredentialsRepository = oauthCredentialsRepository;
        this.oauthIdentityRepository = oauthIdentityRepository;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.jwtUtil = jwtUtil;
        this.githubOAuthClient = githubOAuthClient;
        this.gitlabOAuthClient = gitlabOAuthClient;
        this.securityUtils = securityUtils;
    }

    /*
     * -------------------------------------------------------------------------
     * OAuth configuration
     * -------------------------------------------------------------------------
     */

    public OAuthConfiguration getProviderConfiguration(OAuthProvider provider) {
        OAuthCredentials credentials =
                oauthCredentialsRepository
                        .findByProvider(provider)
                        .orElseThrow(() ->
                                new IllegalStateException(
                                        provider + " OAuth configuration not found"
                                )
                        );

        if (!credentials.isOauthEnabled()) {
            throw new IllegalStateException(
                    provider + " OAuth is not enabled"
            );
        }

        if (credentials.getClientId() == null
                || credentials.getClientId().isBlank()) {

            throw new IllegalStateException(
                    provider + " OAuth client ID is not configured"
            );
        }

        if (credentials.getClientSecret() == null
                || credentials.getClientSecret().isBlank()) {

            throw new IllegalStateException(
                    provider + " OAuth client secret is not configured"
            );
        }

        if (credentials.getServerUrl() == null
                || credentials.getServerUrl().isBlank()) {

            throw new IllegalStateException(
                    provider + " OAuth server URL is not configured"
            );
        }
        // OAUTH:DECRYPT | decrypt values here
        String decryptedClientId = securityUtils.decrypt(credentials.getClientId());
        String decryptedClientSecret = securityUtils.decrypt(credentials.getClientSecret());
        return new OAuthConfiguration(
                decryptedClientId,
                decryptedClientSecret,
                credentials.getServerUrl().replaceAll("/+$", "")
        );
    }

    @Transactional
    public void saveOAuthCredentials(OAuthConfigRequest oauthConfigRequest) {

        OAuthCredentials credentials = oauthCredentialsRepository.findByProvider(oauthConfigRequest.getOAuthProvider())
                                        .orElseGet(OAuthCredentials::new);

        boolean newConfiguration = credentials.getId() == null;

        if (newConfiguration) {
            if (oauthConfigRequest.getClientId() == null || oauthConfigRequest.getClientSecret() == null) {
                throw new IllegalArgumentException(
                        "Client ID and Client Secret are required " +
                                "for new OAuth configuration"
                );
            }
        }

        disableActiveOAuthCredentials();

        credentials.setProvider(oauthConfigRequest.getOAuthProvider());

        credentials.setServerUrl(oauthConfigRequest.getServerUrl());

        if (oauthConfigRequest.getClientId() != null) {
            // OAUTH:ENCRYPT | encrypt the client secret here
            String encryptedClientId = securityUtils.encrypt(oauthConfigRequest.getClientId());
            credentials.setClientId(encryptedClientId);
        }

        if (oauthConfigRequest.getClientSecret() != null) {
            // OAUTH:ENCRYPT | encrypt the client secret here
            String encryptedClientSecret = securityUtils.encrypt(oauthConfigRequest.getClientSecret());
            credentials.setClientSecret(encryptedClientSecret);
        }

        credentials.setOauthEnabled(true);

        oauthCredentialsRepository.save(credentials);
    }

    @Transactional(readOnly = true)
    public OAuthProvider getConfiguredOAuthProvider() {

        return oauthCredentialsRepository.findByOauthEnabledTrue()
                                            .map(OAuthCredentials::getProvider)
                                            .orElse(OAuthProvider.LOCAL);
    }

    @Transactional
    public void disableOAuthCredentials() {
        disableActiveOAuthCredentials();
    }

    @Transactional
    public User registerUser(OAuthProvider provider, OAuthUserInfo oauthUserInfo) {

        if (oauthUserInfo.providerId() == null || oauthUserInfo.providerId().isBlank()) {
            throw new IllegalStateException("OAuth provider ID is missing");
        }
        if (oauthUserInfo.email() == null || oauthUserInfo.email().isBlank()) {
            throw new IllegalStateException("OAuth email is missing");
        }
        // Check whether this OAuth identity already exists.
        boolean identityExists = oauthIdentityRepository.findByProviderAndProviderId(provider, oauthUserInfo.providerId())
                                                        .isPresent();

        if (identityExists) {
            throw new ResourceAlreadyExistsException(String.format("An account already exists for this %s account. Please log in instead.", provider));
        }

        // Check whether a Taskstream account already exists
        // with this email.
        boolean userExists = userRepository.findByEmail(oauthUserInfo.email())
                            .isPresent();

        if (userExists) {
            throw new ResourceAlreadyExistsException("An account already exists with this email. Please sign in instead.");
        }

        // Create new OAuth-only user.
        User user = new User(
                oauthUserInfo.name(),
                oauthUserInfo.email(),
                null
        );

        long roleId;

        if (AdminConfig.getAdminEmails().contains(oauthUserInfo.email())) {
            roleId = 2L;
        } else {
            roleId = 1L;
        }

        Role role = roleRepository.findById(roleId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Role to be assigned could not be found"
                        )
                );

        user.addRole(role);

        userRepository.save(user);

        OAuthIdentity oauthIdentity = new OAuthIdentity(user, provider, oauthUserInfo.providerId());

        user.addOAuthIdentity(oauthIdentity);

        oauthIdentityRepository.save(oauthIdentity);

        return user;
    }

    private void disableActiveOAuthCredentials() {
        oauthCredentialsRepository.findAllByOauthEnabledTrue().forEach(activeCredentials -> activeCredentials.setOauthEnabled(false));
    }

    /*
     * -------------------------------------------------------------------------
     * OAuth identity resolution
     * -------------------------------------------------------------------------
     */

    @Transactional
    public User resolveUser(OAuthProvider provider, OAuthUserInfo oauthUserInfo) {

        if (oauthUserInfo.providerId() == null || oauthUserInfo.providerId().isBlank()) {
            throw new IllegalStateException(
                    "OAuth provider ID is missing"
            );
        }
        if (oauthUserInfo.email() == null || oauthUserInfo.email().isBlank()) {
            throw new IllegalStateException(
                    "OAuth email is missing"
            );
        }

        // 1. Existing OAuth identity
        Optional<OAuthIdentity> existingIdentity = oauthIdentityRepository
                                                        .findByProviderAndProviderId(
                                                                provider,
                                                                oauthUserInfo.providerId()
                                                        );

        if (existingIdentity.isPresent()) {
            return existingIdentity.get().getUser();
        }

        // 2. Existing Taskstream user with the same email
        Optional<User> existingUser = userRepository.findByEmail(oauthUserInfo.email());

        if (existingUser.isPresent()) {
            User user = existingUser.get();
            OAuthIdentity oauthIdentity = new OAuthIdentity(
                                                    user,
                                                    provider,
                                                    oauthUserInfo.providerId()
                                            );

            user.addOAuthIdentity(oauthIdentity);
            oauthIdentityRepository.save(oauthIdentity);

            return user;
        }

        // 3. Create a new OAuth-only user
        User user = new User(oauthUserInfo.name(), oauthUserInfo.email(), null);

        long roleId;

        if (AdminConfig.getAdminEmails()
                .contains(oauthUserInfo.email())) {
            roleId = 2L;
        } else {
            roleId = 1L;
        }

        Role role = roleRepository.findById(roleId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Role to be assigned could not be found"
                        )
                );

        user.addRole(role);

        userRepository.save(user);

        OAuthIdentity oauthIdentity = new OAuthIdentity(user, provider, oauthUserInfo.providerId());

        user.addOAuthIdentity(oauthIdentity);

        oauthIdentityRepository.save(oauthIdentity);

        return user;
    }

    private User createOAuthUser(
            String name,
            String email) {

        User user = new User();

        user.setName(
                resolveName(name, email)
        );

        user.setEmail(email);

        /*
         * OAuth-only users do not have a local password.
         */
        user.setPassword(null);

        /*
         * Keep the same role assignment logic
         * that is currently used in AuthService.signup().
         */
        long roleId;

        if (AdminConfig.getAdminEmails().contains(email)) {
            roleId = 2L;
        } else {
            roleId = 1L;
        }

        Role role = roleRepository.findById(roleId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Role to be assigned could not be found"
                        )
                );

        user.addRole(role);

        return user;
    }

    private String resolveName(
            String name,
            String email) {

        if (name != null && !name.isBlank()) {
            return name;
        }

        int atIndex = email.indexOf('@');

        if (atIndex > 0) {
            return email.substring(0, atIndex);
        }

        return email;
    }

    public String buildGithubAuthorizationUrl(
            String state,
            OAuthMode mode) {

        OAuthConfiguration configuration = getProviderConfiguration(OAuthProvider.GITHUB);

        String redirectUri = serverDomain +
                "/api/v1/auth/oauth2/github/callback";

        return GithubOAuthUrls.authorizationUrl(
                configuration.serverUrl()
        )
                + "?client_id="
                + OAuthUtils.urlEncode(configuration.clientId())
                + "&redirect_uri="
                + OAuthUtils.urlEncode(redirectUri)
                + "&scope="
                + OAuthUtils.urlEncode("read:user user:email")
                + "&state="
                + OAuthUtils.urlEncode(state);
    }

    public OAuthUserInfo authenticateGithub(String code) {

        OAuthConfiguration configuration = getProviderConfiguration(OAuthProvider.GITHUB);

        String redirectUri = serverDomain +
                "/api/v1/auth/oauth2/github/callback";

        String accessToken =
                githubOAuthClient.exchangeCodeForAccessToken(
                        configuration,
                        code,
                        redirectUri
                );

        GithubUser githubUser =
                githubOAuthClient.getUser(
                        configuration,
                        accessToken
                );

        GithubEmail[] githubEmails =
                githubOAuthClient.getUserEmails(
                        configuration,
                        accessToken
                );

        GithubEmail primaryEmail = findPrimaryVerifiedEmail(
                githubEmails
        );

        return new OAuthUserInfo(
                githubUser.id(),
                primaryEmail.email(),
                githubUser.name() != null
                        ? githubUser.name()
                        : githubUser.login(),
                githubUser.avatarUrl()
        );
    }

    private GithubEmail findPrimaryVerifiedEmail(
            GithubEmail[] emails) {

        return Arrays.stream(emails)
                .filter(GithubEmail::verified)
                .filter(GithubEmail::primary)
                .findFirst()
                .orElseThrow(() ->
                        new IllegalStateException(
                                "No verified primary email found on GitHub"
                        )
                );
    }


    @Transactional
    public String authenticateGithubAndGenerateToken(String code) {

        OAuthUserInfo oauthUserInfo = authenticateGithub(code);
        User user = resolveUser(OAuthProvider.GITHUB, oauthUserInfo);
        return jwtUtil.generateToken(user);
    }

    @Transactional
    public String authenticateGithubAndGenerateSignupToken(String code) {

        OAuthUserInfo oauthUserInfo = authenticateGithub(code);
        User user = registerUser(OAuthProvider.GITHUB, oauthUserInfo);
        return jwtUtil.generateToken(user);
    }

    public String buildGitlabAuthorizationUrl(String state, OAuthMode mode) {
        OAuthConfiguration configuration = getProviderConfiguration(OAuthProvider.GITLAB);
        String redirectUri = serverDomain + "/api/v1/auth/oauth2/gitlab/callback";
        return configuration.serverUrl() + "/oauth/authorize"
                + "?client_id=" + OAuthUtils.urlEncode(configuration.clientId())
                + "&redirect_uri=" + OAuthUtils.urlEncode(redirectUri)
                + "&response_type=code&scope=" + OAuthUtils.urlEncode("read_user")
                + "&state=" + OAuthUtils.urlEncode(state);
    }

    public OAuthUserInfo authenticateGitlab(String code) {
        OAuthConfiguration configuration = getProviderConfiguration(OAuthProvider.GITLAB);
        String redirectUri = serverDomain + "/api/v1/auth/oauth2/gitlab/callback";
        return gitlabOAuthClient.authenticate(configuration, code, redirectUri);
    }

    @Transactional
    public String authenticateGitlabAndGenerateToken(String code) {
        User user = resolveUser(OAuthProvider.GITLAB, authenticateGitlab(code));
        return jwtUtil.generateToken(user);
    }

    @Transactional
    public String authenticateGitlabAndGenerateSignupToken(String code) {
        User user = registerUser(OAuthProvider.GITLAB, authenticateGitlab(code));
        return jwtUtil.generateToken(user);
    }


}
